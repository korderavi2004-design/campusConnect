import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../../src/app.js';

function createTestServer() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-int-'));
  const dbPath = path.join(tmpRoot, 'test.db');
  const storageDir = path.join(tmpRoot, 'docs');

  const { app, db } = createApp({
    nodeEnv: 'test',
    databasePath: dbPath,
    storageDir,
    jwtSecret: 'integration-test-jwt-secret-32-chars',
    docSigningSecret: 'integration-test-doc-secret-32-chars',
    govIdHashSalt: 'integration-test-gov-salt-32-chars',
    otpDevEcho: true,
    seedDemoData: true,
  });

  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  async function api(route, { method = 'GET', token, body, rawHeaders = {} } = {}) {
    const headers = { ...rawHeaders };
    if (token) headers.Authorization = `Bearer ${token}`;
    let payload;
    if (body !== undefined && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    } else if (body instanceof FormData) {
      payload = body;
    }
    const res = await fetch(`${baseUrl}${route}`, { method, headers, body: payload });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
    return { status: res.status, json, headers: res.headers };
  }

  async function loginMobile(mobile, role, name) {
    const reqRes = await api('/auth/otp/request', {
      method: 'POST',
      body: { mobile, role, name },
    });
    assert.equal(reqRes.status, 200);
    const otp = reqRes.json.data.devOtp;
    const verRes = await api('/auth/otp/verify', {
      method: 'POST',
      body: { mobile, otp, role, name },
    });
    assert.equal(verRes.status, 200);
    return verRes.json.data;
  }

  function close() {
    return new Promise((resolve) => {
      server.close(() => {
        db.close();
        fs.rmSync(tmpRoot, { recursive: true, force: true });
        resolve();
      });
    });
  }

  return { api, loginMobile, close };
}

test('Auth OTP lifecycle, session revocation, and trust-level gating', async () => {
  const ctx = createTestServer();
  try {
    const health = await ctx.api('/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.data.db, 'connected');

    // Signup new Level 1 student
    const newStudent = await ctx.loginMobile('9111222333', 'student', 'Priya Deshpande');
    assert.equal(newStudent.user.trustLevel, 1);

    // Level 1 student CAN browse housing and list conversations
    const housingRes = await ctx.api('/housing', { token: newStudent.token });
    assert.equal(housingRes.status, 200);

    // Level 1 student CANNOT access Level 2 roommate matching
    const matchesDenied = await ctx.api('/matches', { token: newStudent.token });
    assert.equal(matchesDenied.status, 403);
    assert.equal(matchesDenied.json.code, 'TRUST_LEVEL_REQUIRED');

    // Logout revokes JWT immediately
    const logoutRes = await ctx.api('/auth/logout', { method: 'POST', token: newStudent.token });
    assert.equal(logoutRes.status, 200);
    const afterLogout = await ctx.api('/auth/me', { token: newStudent.token });
    assert.equal(afterLogout.status, 401);
  } finally {
    await ctx.close();
  }
});

test('Document upload, duplicate Gov ID flagging, Admin review, and Level 3 college OTP', async () => {
  const ctx = createTestServer();
  try {
    const student = await ctx.loginMobile('9222333444', 'student', 'Neha Kulkarni');
    const admin = await ctx.loginMobile('9823000004', 'admin', 'Moderator ADM-04');

    // Upload valid multipart PDF admission proof
    const form = new FormData();
    form.append('kind', 'admission_proof');
    form.append('file', new Blob(['%PDF-1.4\nVIT Offer Letter'], { type: 'application/pdf' }), 'neha_vit.pdf');
    const uploadRes = await ctx.api('/verification/documents', {
      method: 'POST',
      token: student.token,
      body: form,
    });
    assert.equal(uploadRes.status, 201);
    const reviewItemId = uploadRes.json.data.reviewItem.id;

    // Duplicate Gov ID upload triggers duplicate_id review item
    const govForm = new FormData();
    govForm.append('kind', 'gov_id');
    govForm.append('govIdNumber', 'GOV-4410'); // matches seeded Rohan
    govForm.append('file', new Blob(['%PDF-1.4\nID'], { type: 'application/pdf' }), 'gov.pdf');
    const dupRes = await ctx.api('/verification/documents', {
      method: 'POST',
      token: student.token,
      body: govForm,
    });
    assert.equal(dupRes.status, 201);
    assert.equal(dupRes.json.data.reviewItem.kind, 'duplicate_id');

    // Student cannot access admin overview
    const forbiddenAdmin = await ctx.api('/admin/overview', { token: student.token });
    assert.equal(forbiddenAdmin.status, 403);

    // Admin views doc (creates audit log + signed URL) and downloads it
    const viewRes = await ctx.api(`/admin/review-queue/${reviewItemId}/view-doc`, {
      method: 'POST',
      token: admin.token,
    });
    assert.equal(viewRes.status, 200);
    assert.ok(viewRes.json.data.signedUrl);
    const signedPath = viewRes.json.data.signedUrl.replace('/api/v1', '');
    const dlRes = await ctx.api(signedPath);
    assert.equal(dlRes.status, 200);

    // Admin approves Level 2 -> student unlocks /matches
    const approveRes = await ctx.api(`/admin/review-queue/${reviewItemId}/resolve`, {
      method: 'POST',
      token: admin.token,
      body: {
        status: 'approved',
        decision: 'Approve Level 2',
        reason: 'Admission letter verified',
      },
    });
    assert.equal(approveRes.status, 200);

    const matchesAllowed = await ctx.api('/matches', { token: student.token });
    assert.equal(matchesAllowed.status, 200);
    assert.ok(matchesAllowed.json.data.matches.length >= 4);

    // Level 3 college email OTP
    const emailOtpReq = await ctx.api('/verification/college-email/otp', {
      method: 'POST',
      token: student.token,
      body: { collegeEmail: 'neha.k@vit.edu.in' },
    });
    assert.equal(emailOtpReq.status, 200);
    const emailOtpVer = await ctx.api('/verification/college-email/verify', {
      method: 'POST',
      token: student.token,
      body: { collegeEmail: 'neha.k@vit.edu.in', otp: emailOtpReq.json.data.devOtp },
    });
    assert.equal(emailOtpVer.status, 200);
    assert.equal(emailOtpVer.json.data.profile.trustLevel, 3);
  } finally {
    await ctx.close();
  }
});

test('Housing visibility, Owner listing creation + IDOR check, and Admin approval', async () => {
  const ctx = createTestServer();
  try {
    const sunita = await ctx.loginMobile('9823055001', 'owner', 'Sunita Kulkarni');
    const rajesh = await ctx.loginMobile('9823055002', 'owner', 'Rajesh Patil');
    const admin = await ctx.loginMobile('9823000004', 'admin', 'Moderator ADM-04');

    // Sunita creates new listing -> Pending Verification -> hidden from public housing
    const createRes = await ctx.api('/owner/listings', {
      method: 'POST',
      token: sunita.token,
      body: {
        title: 'Sahyadri Scholars PG',
        type: 'PG',
        rentMonthly: 8900,
        deposit: 15000,
        distance: '0.5 km from VIT Pune',
        locality: 'Bibwewadi, Pune',
        roomSummary: 'Twin Sharing',
        bedsAvailable: 4,
        description: 'Quiet study rooms near campus.',
      },
    });
    assert.equal(createRes.status, 201);
    const newListingId = createRes.json.data.listing.id;
    const reviewItemId = createRes.json.data.reviewItem.id;

    const publicBefore = await ctx.api('/housing');
    assert.equal(publicBefore.json.data.listings.some((l) => l.id === newListingId), false);

    // IDOR check: Rajesh cannot edit Sunita's listing
    const idorRes = await ctx.api(`/owner/listings/${newListingId}`, {
      method: 'PATCH',
      token: rajesh.token,
      body: { rentMonthly: 5000 },
    });
    assert.equal(idorRes.status, 403);

    // Admin verifies listing -> appears in public housing search
    const verifyRes = await ctx.api(`/admin/review-queue/${reviewItemId}/resolve`, {
      method: 'POST',
      token: admin.token,
      body: {
        status: 'approved',
        decision: 'Verify Listing',
        reason: 'Property deed verified',
      },
    });
    assert.equal(verifyRes.status, 200);

    const publicAfter = await ctx.api('/housing');
    assert.equal(publicAfter.json.data.listings.some((l) => l.id === newListingId), true);
  } finally {
    await ctx.close();
  }
});

test('Chat bidirectional blocking and 3-reporter auto-suspend revokes JWT sessions', async () => {
  const ctx = createTestServer();
  try {
    const rohan = await ctx.loginMobile('9823044812', 'student', 'Rohan Deshmukh');
    const aarav = await ctx.loginMobile('9823011101', 'student', 'Aarav Kulkarni');
    const ananya = await ctx.loginMobile('9823011102', 'student', 'Ananya Joshi');
    const kabir = await ctx.loginMobile('9823011103', 'student', 'Kabir Sharma');

    // Rohan sends message to Aarav
    const msgOk = await ctx.api('/conversations/convo-rohan-aarav/messages', {
      method: 'POST',
      token: rohan.token,
      body: { text: 'Confirming 4 PM visit!' },
    });
    assert.equal(msgOk.status, 201);

    // Rohan blocks Aarav -> neither can send messages
    const blockRes = await ctx.api('/conversations/convo-rohan-aarav/block', {
      method: 'PATCH',
      token: rohan.token,
      body: { blocked: true },
    });
    assert.equal(blockRes.status, 200);

    const blockedSend = await ctx.api('/conversations/convo-rohan-aarav/messages', {
      method: 'POST',
      token: aarav.token,
      body: { text: 'Hello?' },
    });
    assert.equal(blockedSend.status, 403);
    assert.equal(blockedSend.json.code, 'USER_BLOCKED');

    // 3 distinct reporters report kabir -> auto-suspends kabir & revokes kabir's active JWT
    for (const reporter of [rohan, aarav, ananya]) {
      const repRes = await ctx.api('/reports', {
        method: 'POST',
        token: reporter.token,
        body: {
          targetId: 'kabir',
          targetName: 'Kabir Sharma',
          reason: 'Suspected broker solicitation',
          alsoBlock: false,
        },
      });
      assert.equal(repRes.status, 201);
    }

    const kabirAfter = await ctx.api('/auth/me', { token: kabir.token });
    assert.equal(kabirAfter.status, 403);
    assert.equal(kabirAfter.json.code, 'ACCOUNT_SUSPENDED');
  } finally {
    await ctx.close();
  }
});

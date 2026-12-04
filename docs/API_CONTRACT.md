# API Contract (`/api/v1`)

All responses use JSON. Success envelope: `{ "success": true, "data": ... }` (with pagination metadata when applicable). Error envelope defined in [ERROR_HANDLING.md](file:///D:/Ravi/project/docs/ERROR_HANDLING.md).

## Health
- `GET /api/v1/health` — Public. Returns service & DB status.

## Auth (`/api/v1/auth`)
- `POST /api/v1/auth/otp/request` — Public (rate-limited). Req: `{ mobile, role?: 'student'|'owner', name?: string }`. Res: `{ challengeId, expiresInSec: 300, resendCooldownSec: 30, resendsRemaining, devOtp? }`.
- `POST /api/v1/auth/otp/verify` — Public. Req: `{ mobile, otp, role?: 'student'|'owner', name?: string }`. Res: `{ token, user }`.
- `GET /api/v1/auth/me` — Auth required. Res: `{ user }`.
- `POST /api/v1/auth/logout` — Auth required (rotates/revokes current session version). Res: `{ loggedOut: true }`.

## Profile & Trust Verification (`/api/v1/profile`, `/api/v1/verification`)
- `GET /api/v1/profile` — Auth required. Res: `{ profile }`.
- `PATCH /api/v1/profile` — Auth (`student`). Req: `{ name?, city?, campus?, batch?, budgetMonthly?, sleepSchedule?, dietSmoking?, bio?, hometown?, moveInTarget? }`. Res: `{ profile }`.
- `POST /api/v1/verification/documents` — Auth (`student`). Upload JPG/PNG/PDF <= 5 MB (multipart or JSON base64 payload). Validates MIME + magic bytes + size, checks Gov ID hash collision if `kind === 'gov_id'`, queues admin review. Res: `201` `{ document, reviewItem, profile }`.
- `POST /api/v1/verification/college-email/otp` — Auth (`student`, Level 1+). Req: `{ collegeEmail }`. Res: `{ challengeId, expiresInSec: 300, resendCooldownSec: 30, devOtp? }`.
- `POST /api/v1/verification/college-email/verify` — Auth (`student`, Level 1+). Req: `{ collegeEmail, otp }`. Res: `{ profile, notification }`.

## Roommate Matching & Classmates (`/api/v1/matches`, `/api/v1/classmates`)
- `GET /api/v1/matches` — Auth (`student`, Level 2+). Query: `vit?, branch?, budget?, early?, nonsmoker?, page?, limit?`. Res: `{ matches, sentRequestIds, incomingCount, pagination }`.
- `POST /api/v1/matches/:candidateId/request` — Auth (`student`, Level 2+). Res: `201` `{ request, candidateId }`.
- `GET /api/v1/classmates` — Auth (`student`, Level 1+). Query: `college?, branch?, page?, limit?`. Res: `{ classmates, totalVerifiedCount, pagination }`.

## Housing (`/api/v1/housing`)
- `GET /api/v1/housing` — Public / Auth optional (only `Owner-Verified` listings). Query: `q?, type?, page?, limit?`. Res: `{ listings, savedIds, enquiredIds, pagination }`.
- `GET /api/v1/housing/:id` — Public / Auth optional (`Owner-Verified` only unless owning owner/admin). Res: `{ listing }`.
- `POST /api/v1/housing/:id/save` — Auth (`student`, Level 1+). Toggles bookmark. Res: `{ listingId, saved }`.
- `POST /api/v1/housing/:id/enquire` — Auth (`student`, Level 1+). Req: `{ message? }`. Creates owner enquiry & ensures 1:1 conversation with owner. Res: `201` `{ enquiry, conversationId }`.

## Owner Portal (`/api/v1/owner`)
- `GET /api/v1/owner/dashboard` — Auth (`owner`). Res: `{ listings, enquiries, metrics }`.
- `POST /api/v1/owner/listings` — Auth (`owner`). Req: `{ title, type, rentMonthly, deposit, distance, locality, roomSummary, bedsAvailable, description }`. Creates `Pending Verification` listing + admin review item. Res: `201` `{ listing, reviewItem }`.
- `PATCH /api/v1/owner/listings/:id` — Auth (`owner`, must own listing). Req: `{ rentMonthly?, bedsAvailable?, roomSummary?, description? }`. Res: `{ listing }`.
- `PATCH /api/v1/owner/enquiries/:id/schedule` — Auth (`owner`, must own enquiry's listing). Res: `{ enquiry }`.

## Chat & Blocking (`/api/v1/conversations`)
- `GET /api/v1/conversations` — Auth (Level 1+ `student` or `owner`). Query: `q?`. Res: `{ conversations, blockedIds }`.
- `POST /api/v1/conversations` — Auth (Level 1+ `student` or `owner`). Req: `{ participantId, contextBanner? }`. Res: `200|201` `{ conversation }`.
- `POST /api/v1/conversations/:id/messages` — Auth (participant, not blocked in either direction). Req: `{ text }`. Res: `201` `{ message }`.
- `PATCH /api/v1/conversations/:id/block` — Auth (participant). Req: `{ blocked: boolean }`. Res: `{ conversationId, blocked }`.

## Reports (`/api/v1/reports`)
- `POST /api/v1/reports` — Auth (Level 1+). Req: `{ targetId, targetName, reason, alsoBlock?: boolean }`. Records report, triggers auto-suspend at 3 distinct reporters in 7 days, optionally blocks user. Res: `201` `{ report, autoSuspended, blocked }`.

## Notifications (`/api/v1/notifications`)
- `GET /api/v1/notifications` — Auth. Res: `{ notifications, unreadCount }`.
- `PATCH /api/v1/notifications/:id/read` — Auth (owner of notification). Res: `{ notification }`.
- `PATCH /api/v1/notifications/read-all` — Auth. Res: `{ updatedCount }`.

## Admin Console (`/api/v1/admin`)
- `GET /api/v1/admin/overview` — Auth (`admin`). Query: `q?`. Res: `{ reviewQueue, reports, auditLog }`.
- `POST /api/v1/admin/review-queue/:id/view-doc` — Auth (`admin`). Logs `View Document` in immutable `audit_logs` and returns `{ signedUrl, expiresAt, previewTitle, previewDetails }`.
- `GET /api/v1/admin/documents/:docId/download` — Signed HMAC token required. Streams private file securely (`Content-Disposition: inline`, `X-Content-Type-Options: nosniff`).
- `POST /api/v1/admin/review-queue/:id/resolve` — Auth (`admin`). Req: `{ status: 'approved'|'rejected'|'suspended'|'cleared', decision, reason }`. Updates review item, promotes user to Level 2 or listing to `Owner-Verified` or suspends user, appends `audit_logs`. Res: `{ item, auditEntry }`.
- `POST /api/v1/admin/reports/:id/resolve` — Auth (`admin`). Req: `{ status: 'Banned'|'Reinstated', decision, reason }`. Updates report & user `account_status`, revokes sessions if banned, appends `audit_logs`. Res: `{ report, auditEntry }`.

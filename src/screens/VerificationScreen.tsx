import React, { useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export function VerificationScreen() {
  const {
    user,
    completeLevel3Verification,
    requestCollegeEmailOtp,
    uploadVerificationDocument,
  } = useApp();

  const [collegeEmail, setCollegeEmail] = useState(user.collegeEmail);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('739204');
  const [emailError, setEmailError] = useState('');

  const [uploadStatus, setUploadStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSendOtp = async () => {
    const trimmed = collegeEmail.trim().toLowerCase();
    if (!trimmed.includes('@') || !trimmed.includes('.')) {
      setEmailError('Enter a valid official college email address.');
      return;
    }
    setEmailError('');
    try {
      const res = await requestCollegeEmailOtp(trimmed);
      if (res.devOtp) {
        setOtpInput(res.devOtp);
      }
      setOtpSent(true);
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : 'Unable to send college OTP.');
    }
  };

  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setEmailError('Enter the 6-digit OTP sent to your college inbox.');
      return;
    }
    setEmailError('');
    try {
      await completeLevel3Verification(collegeEmail.trim(), otpInput.trim());
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : 'Invalid college OTP.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
    const extAllowed = /\.(jpe?g|png|pdf)$/i.test(file.name);
    if (!allowed.includes(file.type) && !extAllowed) {
      setUploadStatus({
        type: 'error',
        message: `Rejected "${file.name}": only JPG, PNG, or PDF files are accepted.`,
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadStatus({
        type: 'error',
        message: `Rejected "${file.name}": file exceeds the 5 MB size limit.`,
      });
      return;
    }

    const sizeMb = `${Math.max(0.1, file.size / (1024 * 1024)).toFixed(1)} MB`;
    try {
      await uploadVerificationDocument(file.name, sizeMb, file);
      setUploadStatus({
        type: 'success',
        message: `Uploaded "${file.name}" (${sizeMb}) to encrypted private storage and queued for Admin Review.`,
      });
    } catch (err) {
      setUploadStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Upload failed.',
      });
    }
    e.target.value = '';
  };

  const subBar = (
    <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-body text-label-md text-light-on-surface-variant">
          Current access:
        </span>
        <span className="font-body text-label-lg text-light-secondary">
          {user.trustLevel === 3
            ? 'Full Verified Student Access · All Trust Badges Active'
            : 'Browse, Chat, Roommate Matching & Posting Unlocked'}
        </span>
      </div>
      <span className="font-mono text-mono-sm text-light-on-surface-variant">
        {user.trustLevel === 3
          ? 'Level 3 Complete · College Email Verified'
          : 'Next: College Email OTP for Level 3'}
      </span>
    </div>
  );

  return (
    <AppShell activeNav="verification" subBar={subBar}>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              Verification Center
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Trust levels are enforced by server middleware. Complete Level 3 after receiving
              your college email.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-label-md text-light-on-surface-variant self-start md:self-auto">
            <span
              className="material-symbols-outlined text-[16px] text-light-secondary"
              aria-hidden="true"
            >
              lock
            </span>
            <span>ID &amp; selfie files are private and audit-logged</span>
          </span>
        </div>

        {/* 3-Stage Trust Progression */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Level 1: Completed */}
          <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col justify-between gap-4 h-full">
            <div className="flex flex-col gap-4">
              <header className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  LEVEL 1 · BASIC
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-body text-label-md text-light-on-secondary-container">
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[14px]"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Approved</span>
                </span>
              </header>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Mobile, ID &amp; Live Selfie
              </h2>
              <ul className="flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
                <li className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-[18px] text-light-secondary"
                    aria-hidden="true"
                  >
                    check
                  </span>
                  <span>Mobile OTP verified ({user.mobileMasked})</span>
                </li>
                <li className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-[18px] text-light-secondary"
                    aria-hidden="true"
                  >
                    check
                  </span>
                  <span>Government ID uploaded (private)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-[18px] text-light-secondary"
                    aria-hidden="true"
                  >
                    check
                  </span>
                  <span>Live selfie check matched</span>
                </li>
              </ul>
            </div>
            <p className="pt-3 border-t border-light-outline-variant font-body text-label-md text-light-on-surface-variant">
              Unlocks: Browse listings &amp; 1:1 chat
            </p>
          </article>

          {/* Level 2: Completed */}
          <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col justify-between gap-4 h-full">
            <div className="flex flex-col gap-4">
              <header className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  LEVEL 2 · DOC REVIEWED
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-body text-label-md text-light-on-secondary-container">
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[14px]"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Approved</span>
                </span>
              </header>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Admission Document
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Your VIT Pune MCA admission offer letter was reviewed and approved by moderator{' '}
                <span className="font-mono text-mono-sm">ADM-04</span>.
              </p>
              <div className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-3">
                <p className="font-body text-label-md text-light-on-surface">
                  {user.admissionDocName}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  {user.admissionDocMeta}
                </p>
              </div>
            </div>
            <p className="pt-3 border-t border-light-outline-variant font-body text-label-md text-light-secondary">
              Unlocks: Roommate matching &amp; posting
            </p>
          </article>

          {/* Level 3: Active Step */}
          <article
            className={`rounded border bg-light-surface-container-lowest p-6 flex flex-col justify-between gap-4 h-full ${
              user.trustLevel === 3
                ? 'border-light-secondary'
                : 'border-light-primary'
            }`}
          >
            <div className="flex flex-col gap-4">
              <header className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-mono-sm ${
                    user.trustLevel === 3 ? 'text-light-secondary' : 'text-light-primary'
                  }`}
                >
                  LEVEL 3 · VERIFIED STUDENT
                </span>
                {user.trustLevel === 3 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-body text-label-md text-light-on-secondary-container">
                    <span
                      className="material-symbols-outlined material-symbols-filled text-[14px]"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span>Approved</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-variant px-2.5 py-0.5 font-body text-label-md text-light-primary">
                    Ready
                  </span>
                )}
              </header>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                College Email OTP
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {user.trustLevel === 3
                  ? `Official college email ${user.collegeEmail} verified via 5-minute OTP.`
                  : 'Verify your official `.edu.in` college email to earn the full Verified Student trust badge.'}
              </p>

              {user.trustLevel < 3 && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-light-on-surface">
                    College email address
                  </span>
                  <input
                    type="email"
                    value={collegeEmail}
                    onChange={(e) => setCollegeEmail(e.target.value)}
                    className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                  <span className="font-body text-label-md text-light-on-surface-variant">
                    OTP valid for 5 min · max 5 attempts · 30s resend gap
                  </span>
                </label>
              )}

              {user.trustLevel < 3 && otpSent && (
                <form
                  onSubmit={handleConfirmOtp}
                  className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-body text-label-md text-light-on-surface">
                      Enter 6-digit college OTP
                    </span>
                    <span className="font-mono text-label-sm text-light-secondary tabular-nums">
                      04:58
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      className="flex-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-center font-mono text-title-md tracking-widest text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                    <button
                      type="submit"
                      className="rounded-sm bg-light-secondary px-3.5 py-1.5 font-body text-label-md text-light-on-secondary hover:opacity-90 cursor-pointer"
                    >
                      Verify
                    </button>
                  </div>
                </form>
              )}

              {emailError && (
                <p className="font-body text-label-md text-light-error">{emailError}</p>
              )}
            </div>

            <footer className="pt-3 border-t border-light-outline-variant">
              {user.trustLevel === 3 ? (
                <p className="font-body text-label-md text-light-secondary">
                  Unlocked: Full Verified Student badge across matches &amp; chat
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 font-body text-label-lg transition-colors duration-state-change cursor-pointer ${
                    otpSent
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {otpSent ? 'check_circle' : 'mark_email_read'}
                  </span>
                  <span>
                    {otpSent ? 'OTP sent · Check college inbox' : 'Send 5-minute OTP'}
                  </span>
                </button>
              )}
            </footer>
          </article>
        </div>

        {/* Document Upload Policy & Privacy Notice */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded border border-light-outline-variant bg-light-surface-container-low p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Update or re-upload verification document
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Accepted formats:{' '}
              <span className="font-mono text-mono-sm text-light-on-surface">
                JPG, PNG, PDF
              </span>{' '}
              up to <span className="font-mono text-mono-sm text-light-on-surface">5 MB</span>.
              Unsupported formats or oversized files are rejected before upload.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="rounded border border-dashed border-light-outline bg-light-surface-container-lowest p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className="material-symbols-outlined text-[28px] text-light-primary"
                  aria-hidden="true"
                >
                  cloud_upload
                </span>
                <div>
                  <p className="font-body text-label-lg text-light-on-surface">
                    Drop admission letter or fee receipt
                  </p>
                  <p className="font-body text-label-md text-light-on-surface-variant">
                    Stored encrypted in private object storage
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low cursor-pointer"
              >
                Choose file
              </button>
            </div>

            {uploadStatus.type !== 'idle' && (
              <p
                className={`rounded-sm px-3.5 py-2.5 font-body text-label-md ${
                  uploadStatus.type === 'error'
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-light-secondary-container text-light-on-secondary-container'
                }`}
              >
                {uploadStatus.message}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Privacy &amp; audit guarantees
            </h2>
            <ul className="flex flex-col gap-2.5 font-body text-body-md text-light-on-surface-variant">
              <li className="flex items-start gap-2">
                <span
                  className="material-symbols-outlined text-[18px] text-light-secondary mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  visibility_off
                </span>
                <span>
                  Government IDs, selfies, and admission letters are never exposed to other
                  students or property owners.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className="material-symbols-outlined text-[18px] text-light-secondary mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  history
                </span>
                <span>
                  Every moderator view, approval, or rejection is recorded in the immutable
                  audit log with timestamp and reason.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className="material-symbols-outlined text-[18px] text-light-secondary mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  gavel
                </span>
                <span>
                  One account per mobile number; duplicate IDs are automatically flagged for
                  admin review.
                </span>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

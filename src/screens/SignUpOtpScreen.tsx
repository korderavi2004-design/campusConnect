import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

export function SignUpOtpScreen() {
  const { navigate, user, updateUserProfile, requestMobileOtp, verifyMobileOtp } = useApp();

  const [role, setRole] = useState<'student' | 'owner'>('student');
  const [fullName, setFullName] = useState(user.name);
  const [mobile, setMobile] = useState('9823044812');
  const [otp, setOtp] = useState('482910');
  const [expiresSec, setExpiresSec] = useState(282); // 04:42
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendsRemaining, setResendsRemaining] = useState(5);
  const [error, setError] = useState('');
  const [otpInfo, setOtpInfo] = useState('');
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setExpiresSec((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mm = String(Math.floor(expiresSec / 60)).padStart(2, '0');
  const ss = String(expiresSec % 60).padStart(2, '0');

  const handleResend = async () => {
    if (resendCooldown > 0 || resendsRemaining <= 0) return;
    if (!/^\d{10}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    try {
      const res = await requestMobileOtp({
        mobile: mobile.trim(),
        role,
        name: fullName.trim() || undefined,
      });
      setExpiresSec(300);
      setResendCooldown(res.resendCooldownSec || 30);
      setResendsRemaining(res.resendsRemaining);
      if (res.devOtp) {
        setOtp(res.devOtp);
        setOtpInfo(`OTP sent (dev preview: ${res.devOtp})`);
      } else {
        setOtpInfo('6-digit OTP sent to your mobile.');
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('Failed to fetch')) {
        setExpiresSec(300);
        setResendCooldown(30);
        setResendsRemaining((prev) => Math.max(0, prev - 1));
      } else {
        setError(err instanceof Error ? err.message : 'Unable to send OTP.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^\d{10}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setError('');
    try {
      await verifyMobileOtp({
        mobile: mobile.trim(),
        otp: otp.trim(),
        role,
        name: fullName.trim(),
      });
      setVerified(true);
      window.setTimeout(() => {
        navigate(role === 'owner' ? 'owner' : 'verification');
      }, 600);
    } catch (err) {
      if (err instanceof TypeError) {
        // Offline / frontend-only preview fallback
        setVerified(true);
        if (role === 'student') {
          updateUserProfile({
            name: fullName.trim(),
            mobileMasked: `+91 ••••••${mobile.trim().slice(-4)}`,
          });
        }
        window.setTimeout(() => {
          navigate(role === 'owner' ? 'owner' : 'verification');
        }, 750);
      } else {
        setError(err instanceof Error ? err.message : 'Invalid OTP.');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-6 py-8 bg-light-surface text-light-on-surface">
      {/* Minimal Auth Brand Header */}
      <header className="mx-auto w-full max-w-[1280px] flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-light-primary text-light-on-primary">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              hub
            </span>
          </span>
          <span className="font-headline text-headline-sm text-light-on-surface">
            Campus Connect
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary cursor-pointer"
        >
          ← Back to home
        </button>
      </header>

      {/* Centered Auth Card */}
      <main className="mx-auto w-full max-w-md my-auto py-8">
        <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-8 flex flex-col gap-6">
          <header className="flex flex-col gap-2">
            <span className="font-mono text-mono-sm text-light-secondary">
              ONE ACCOUNT PER MOBILE NUMBER
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Create your verified account
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Start with mobile OTP to unlock Level 1 access.
            </p>
          </header>

          {/* Role Selector */}
          <div
            className="grid grid-cols-2 gap-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low p-1"
            role="tablist"
            aria-label="Account role"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              onClick={() => setRole('student')}
              className={`rounded-sm py-2 font-body text-label-lg transition-colors cursor-pointer ${
                role === 'student'
                  ? 'bg-light-surface-container-lowest border border-light-outline-variant text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'owner'}
              onClick={() => setRole('owner')}
              className={`rounded-sm py-2 font-body text-label-lg transition-colors cursor-pointer ${
                role === 'owner'
                  ? 'bg-light-surface-container-lowest border border-light-outline-variant text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Property Owner
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Full name
              </span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Mobile number
              </span>
              <div className="flex gap-2">
                <span className="inline-flex items-center rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3 font-mono text-body-md text-light-on-surface-variant">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </label>

            {/* OTP Verification Block */}
            <div className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-light-on-surface">
                  Enter 6-digit OTP
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  Expires in {mm}:{ss}
                </span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                aria-label="6-digit OTP"
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-center font-mono text-mono-lg tracking-widest text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-light-on-surface-variant">
                  5 attempts max · {resendsRemaining} resends/hr
                </span>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || resendsRemaining <= 0}
                  onClick={handleResend}
                  className={`font-body text-label-md ${
                    resendCooldown > 0
                      ? 'text-light-outline cursor-not-allowed'
                      : 'text-light-primary hover:underline cursor-pointer'
                  }`}
                >
                  {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : 'Resend OTP'}
                </button>
              </div>
            </div>

            {otpInfo && (
              <p className="rounded-sm bg-light-secondary-container px-3 py-2 font-body text-label-md text-light-on-secondary-container">
                {otpInfo}
              </p>
            )}

            {error && (
              <p className="rounded-sm bg-light-error-container px-3 py-2 font-body text-label-md text-light-on-error-container">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={verified}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 font-body text-label-lg transition-colors duration-state-change cursor-pointer ${
                verified
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {verified
                ? role === 'owner'
                  ? 'Verified · Redirecting to Owner Portal...'
                  : 'Verified · Redirecting to Level 1...'
                : 'Verify OTP & continue'}
            </button>
          </form>

          <p className="text-center font-body text-label-md text-light-on-surface-variant border-t border-light-outline-variant pt-4">
            {role === 'owner'
              ? 'Next step: Verify property ownership documents in Owner Portal.'
              : 'Next step: Upload Government ID & live selfie in Verification Center.'}
          </p>
        </article>
      </main>

      <footer className="mx-auto w-full max-w-[1280px] text-center">
        <p className="font-body text-label-md text-light-on-surface-variant">
          Campus Connect · JWT-secured session · Rate-limited OTP
        </p>
      </footer>
    </div>
  );
}

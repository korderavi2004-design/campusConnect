import React, { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { StudentProfile } from '../types';

export function ProfileScreen() {
  const { user, updateUserProfile } = useApp();

  const [city, setCity] = useState(user.city);
  const [campus, setCampus] = useState(user.campus);
  const [batch, setBatch] = useState(user.batch);
  const [budgetText, setBudgetText] = useState(
    `₹${user.budgetMonthly.toLocaleString('en-IN')} / month`
  );
  const [sleepSchedule, setSleepSchedule] = useState<StudentProfile['sleepSchedule']>(
    user.sleepSchedule
  );
  const [dietSmoking, setDietSmoking] = useState<StudentProfile['dietSmoking']>(
    user.dietSmoking
  );
  const [bio, setBio] = useState(user.bio);
  const [statusMessage, setStatusMessage] = useState(
    'All changes sync to your deterministic match score'
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedDigits = Number(budgetText.replace(/[^\d]/g, ''));
    const nextBudget = parsedDigits >= 3000 ? parsedDigits : user.budgetMonthly;

    updateUserProfile({
      city: city.trim() || user.city,
      campus: campus.trim() || user.campus,
      batch: batch.trim() || user.batch,
      budgetMonthly: nextBudget,
      sleepSchedule,
      dietSmoking,
      bio: bio.trim() || user.bio,
    });
    setBudgetText(`₹${nextBudget.toLocaleString('en-IN')} / month`);
    setStatusMessage('Preferences saved · Match scores updated');
  };

  const subBar = (
    <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3">
      <span className="font-body text-label-lg text-light-on-surface">
        Student Profile &amp; Roommate Preferences
      </span>
      <span className="font-body text-label-md text-light-on-surface-variant">
        Unfilled preferences are excluded from scoring, never penalised
      </span>
    </div>
  );

  const trustLabel =
    user.trustLevel === 3
      ? 'Level 3 · Verified Student'
      : user.trustLevel === 2
        ? 'Level 2 · Doc Reviewed'
        : 'Level 1 · Basic';

  return (
    <AppShell activeNav="profile" subBar={subBar}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 4 cols: Identity Summary */}
        <aside className="lg:col-span-4 rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <SafeImage
              src={user.avatar}
              alt={user.name}
              className="h-16 w-16 rounded-full object-cover border border-light-outline-variant shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-headline text-headline-sm text-light-on-surface truncate">
                {user.name}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {user.college} · {user.branch} 2026
              </p>
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-body text-label-sm ${
                  user.trustLevel === 3
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant'
                }`}
              >
                {trustLabel}
              </span>
            </div>
          </div>

          <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="font-body text-label-md text-light-on-surface-variant">
                Mobile (verified)
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {user.mobileMasked}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-label-md text-light-on-surface-variant">
                Hometown
              </span>
              <span className="font-body text-label-md text-light-on-surface">
                {user.hometown}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-label-md text-light-on-surface-variant">
                Move-in target
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface">
                {user.moveInTarget}
              </span>
            </div>
          </div>

          <label className="flex flex-col gap-1.5 border-t border-light-outline-variant pt-4">
            <span className="font-body text-label-md text-light-on-surface">
              Short roommate intro
            </span>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </aside>

        {/* Right 8 cols: Matching Preferences */}
        <section className="lg:col-span-8 rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-6">
          <div className="border-b border-light-outline-variant pb-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Matching preferences
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              These inputs determine your 0–100 compatibility score with other Level 2+
              students.
            </p>
          </div>

          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Target city
              </span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                College / Campus
              </span>
              <input
                type="text"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Branch &amp; Batch
              </span>
              <input
                type="text"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Monthly budget ceiling (₹)
              </span>
              <input
                type="text"
                value={budgetText}
                onChange={(e) => setBudgetText(e.target.value)}
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Sleep schedule
              </span>
              <select
                value={sleepSchedule}
                onChange={(e) =>
                  setSleepSchedule(e.target.value as StudentProfile['sleepSchedule'])
                }
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              >
                <option value="Early riser (6 AM – 10:30 PM)">
                  Early riser (6 AM – 10:30 PM)
                </option>
                <option value="Flexible">Flexible</option>
                <option value="Night owl (After midnight)">
                  Night owl (After midnight)
                </option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Dietary &amp; smoking preference
              </span>
              <select
                value={dietSmoking}
                onChange={(e) =>
                  setDietSmoking(e.target.value as StudentProfile['dietSmoking'])
                }
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              >
                <option value="Vegetarian · Non-smoker">Vegetarian · Non-smoker</option>
                <option value="Any diet · Non-smoker">Any diet · Non-smoker</option>
                <option value="No preference">No preference</option>
              </select>
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-light-outline-variant">
              <span className="font-body text-label-md text-light-secondary">
                {statusMessage}
              </span>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-light-primary px-5 py-2.5 text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
              >
                Save preferences
              </button>
            </div>
          </form>
        </section>
      </div>
    </AppShell>
  );
}

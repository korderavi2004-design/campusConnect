import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';

export function LandingScreen() {
  const { navigate, listings, setSelectedListingId } = useApp();

  const [factors, setFactors] = useState({
    cityCampus: true,
    branchBatch: true,
    budget: true,
    lifestyle: true,
  });

  const cityPoints = factors.cityCampus ? 30 : 0;
  const branchPoints = factors.branchBatch ? 20 : 0;
  const budgetPoints = factors.budget ? 25 : 0;
  const lifestylePoints = factors.lifestyle ? 25 : 0;
  const liveScore = cityPoints + branchPoints + budgetPoints + lifestylePoints;

  const verifiedListings = listings
    .filter((l) => l.status === 'Owner-Verified')
    .slice(0, 3);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Marketing Navigation */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-6 py-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                hub
              </span>
            </span>
            <span className="font-headline text-headline-sm text-light-on-surface whitespace-nowrap">
              Campus Connect
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
            <button
              type="button"
              onClick={() => scrollToSection('trust-levels')}
              className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              Trust levels
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('score-explainer')}
              className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              Roommate score
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('verified-housing')}
              className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              Verified housing
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('signup')}
              className="inline-flex items-center justify-center gap-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
            >
              <span className="font-body text-label-lg">Sign in</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('verification')}
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-light-primary px-4 py-2.5 text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
            >
              <span className="font-body text-label-lg">Get verified</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Split Hero Section */}
        <section className="border-b border-light-outline-variant bg-light-surface">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 lg:grid-cols-12 gap-8 px-6 py-12 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div>
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container px-3 py-1 text-light-on-secondary-container"
                >
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[15px]"
                    aria-hidden="true"
                  >
                    verified
                  </span>
                  <span className="font-body text-label-md">
                    Verified student &amp; owner network
                  </span>
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
                Connect before you arrive.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Skip unverified WhatsApp groups and broker guesswork. Find document-reviewed
                roommates, meet future classmates, and book owner-verified hostels, PGs, and
                flats before semester one begins.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('matches')}
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-light-primary px-4 py-2.5 text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    group_add
                  </span>
                  <span className="font-body text-label-lg">Explore roommate matches</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('housing')}
                  className="inline-flex items-center justify-center gap-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low cursor-pointer"
                >
                  <span className="font-body text-label-lg">Browse verified housing</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant">
                <div>
                  <p className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                    3 Levels
                  </p>
                  <p className="font-body text-label-md text-light-on-surface-variant">
                    Server-enforced trust
                  </p>
                </div>
                <div>
                  <p className="font-mono text-mono-lg text-light-secondary tabular-nums">
                    0–100
                  </p>
                  <p className="font-body text-label-md text-light-on-surface-variant">
                    Deterministic match score
                  </p>
                </div>
                <div>
                  <p className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                    100%
                  </p>
                  <p className="font-body text-label-md text-light-on-surface-variant">
                    Owner-verified listings
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-3">
                <SafeImage
                  src={STITCH_IMAGES.heroCampusStudents}
                  alt="Incoming college students reviewing roommate matches and housing options together on campus"
                  className="w-full aspect-video object-cover rounded-sm"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 px-1">
                  <span className="font-body text-label-md text-light-on-surface-variant">
                    Pune · Bengaluru · Delhi NCR · Mumbai
                  </span>
                  <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                    Batch 2026 Admissions Open
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Narrative Flow: Interactive 0-100 Score Explainer */}
        <section
          id="score-explainer"
          className="border-b border-light-outline-variant bg-light-surface-container-low"
        >
          <div className="mx-auto max-w-[1280px] px-6 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface text-balance">
                  Transparent 0–100 compatibility, zero black-box guessing.
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Every roommate score is deterministic: identical inputs always produce the
                  same result, and missing preferences are excluded rather than penalised.
                  Toggle preferences below to see how your score updates.
                </p>
                <div className="flex flex-col gap-2 pt-2">
                  <label className="flex items-center justify-between rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 cursor-pointer">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Same city &amp; campus (Bibwewadi, Pune)
                    </span>
                    <input
                      type="checkbox"
                      checked={factors.cityCampus}
                      onChange={(e) =>
                        setFactors((prev) => ({ ...prev, cityCampus: e.target.checked }))
                      }
                      className="h-4 w-4 rounded-sm border-light-outline accent-light-primary"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 cursor-pointer">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Same branch &amp; admission batch (MCA 2026)
                    </span>
                    <input
                      type="checkbox"
                      checked={factors.branchBatch}
                      onChange={(e) =>
                        setFactors((prev) => ({ ...prev, branchBatch: e.target.checked }))
                      }
                      className="h-4 w-4 rounded-sm border-light-outline accent-light-primary"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 cursor-pointer">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Overlapping monthly budget (₹8,000–₹10,000)
                    </span>
                    <input
                      type="checkbox"
                      checked={factors.budget}
                      onChange={(e) =>
                        setFactors((prev) => ({ ...prev, budget: e.target.checked }))
                      }
                      className="h-4 w-4 rounded-sm border-light-outline accent-light-primary"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 cursor-pointer">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Aligned sleep &amp; study schedule (Early riser)
                    </span>
                    <input
                      type="checkbox"
                      checked={factors.lifestyle}
                      onChange={(e) =>
                        setFactors((prev) => ({ ...prev, lifestyle: e.target.checked }))
                      }
                      className="h-4 w-4 rounded-sm border-light-outline accent-light-primary"
                    />
                  </label>
                </div>
              </div>

              <div className="lg:col-span-7">
                <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-5">
                  <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
                    <div className="flex items-center gap-3.5">
                      <SafeImage
                        src={STITCH_IMAGES.avatarStudent1}
                        alt="Aarav Kulkarni"
                        className="h-14 w-14 rounded-full object-cover border border-light-outline-variant"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-body text-title-md text-light-on-surface">
                            Aarav Kulkarni
                          </h3>
                          <span className="inline-flex items-center gap-1 rounded-full bg-light-secondary-container px-2.5 py-0.5 text-light-on-secondary-container font-body text-label-sm">
                            Level 3 · Verified
                          </span>
                        </div>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          VIT Pune · MCA 2026 · Budget ₹9,000/mo
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-headline-lg text-light-secondary tabular-nums">
                        {liveScore}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {' '}
                        / 100
                      </span>
                    </div>
                  </header>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-3">
                      <p className="font-body text-label-md text-light-on-surface-variant">
                        City &amp; Campus
                      </p>
                      <p className="font-mono text-title-md text-light-on-surface tabular-nums">
                        {cityPoints} pts
                      </p>
                    </div>
                    <div className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-3">
                      <p className="font-body text-label-md text-light-on-surface-variant">
                        Branch &amp; Batch
                      </p>
                      <p className="font-mono text-title-md text-light-on-surface tabular-nums">
                        {branchPoints} pts
                      </p>
                    </div>
                    <div className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-3">
                      <p className="font-body text-label-md text-light-on-surface-variant">
                        Budget Fit
                      </p>
                      <p className="font-mono text-title-md text-light-on-surface tabular-nums">
                        {budgetPoints} pts
                      </p>
                    </div>
                    <div className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-3">
                      <p className="font-body text-label-md text-light-on-surface-variant">
                        Lifestyle
                      </p>
                      <p className="font-mono text-title-md text-light-on-surface tabular-nums">
                        {lifestylePoints} pts
                      </p>
                    </div>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface-variant">
                    &ldquo;Looking for a quiet, tidy 2BHK or twin-sharing PG within 1 km of
                    Bibwewadi campus. Early riser, non-smoker, vegetarian mess preferred.&rdquo;
                  </p>

                  <footer className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-light-outline-variant">
                    <span className="font-body text-label-md text-light-on-surface-variant">
                      Requires Level 2 Document Review to send request
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('matches')}
                      className="inline-flex items-center justify-center gap-2 rounded-sm bg-light-primary px-4 py-2 text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
                    >
                      See all matches
                    </button>
                  </footer>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Level Trust Architecture Strip */}
        <section id="trust-levels" className="border-b border-light-outline-variant bg-light-surface">
          <div className="mx-auto max-w-[1280px] px-6 py-12 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                  Three trust levels, enforced on the server
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  IDs and selfies are stored privately and never visible to other students.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('verification')}
                className="font-body text-label-lg text-light-primary hover:underline text-left cursor-pointer"
              >
                Open Verification Center →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col justify-between gap-4 h-full">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      LEVEL 1
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-2.5 py-0.5 font-body text-label-md text-light-on-surface-variant">
                      Basic
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Identity &amp; Mobile Check
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Mobile OTP, government ID upload, and live selfie verification. Prevents
                    duplicate accounts.
                  </p>
                </div>
                <p className="pt-3 border-t border-light-outline-variant font-body text-label-md text-light-on-surface">
                  Unlocks: Browse listings &amp; 1:1 chat
                </p>
              </article>

              <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col justify-between gap-4 h-full">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-primary">LEVEL 2</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-variant px-2.5 py-0.5 font-body text-label-md text-light-primary">
                      Document-reviewed
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Admission Proof Approved
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Admission offer letter or fee receipt reviewed by a platform moderator with
                    audit logging.
                  </p>
                </div>
                <p className="pt-3 border-t border-light-outline-variant font-body text-label-md text-light-on-surface">
                  Unlocks: Roommate matching &amp; posting
                </p>
              </article>

              <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col justify-between gap-4 h-full">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-secondary">LEVEL 3</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-body text-label-md text-light-on-secondary-container">
                      Verified Student
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    College Email OTP
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    5-minute OTP sent to your official `.edu.in` or college domain email after
                    joining.
                  </p>
                </div>
                <p className="pt-3 border-t border-light-outline-variant font-body text-label-md text-light-secondary">
                  Unlocks: Full Verified Student badge
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Owner-Verified Housing Preview Row */}
        <section id="verified-housing" className="bg-light-surface">
          <div className="mx-auto max-w-[1280px] px-6 py-12 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                  Owner-verified hostels, PGs &amp; flats
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Direct owner contact, transparent monthly rent, and student reviews—zero
                  brokerage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('housing')}
                className="font-body text-label-lg text-light-primary hover:underline text-left cursor-pointer"
              >
                Search all housing →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {verifiedListings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedListingId(item.id);
                    navigate('housing');
                  }}
                  className="text-left rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col h-full transition-colors duration-state-change hover:border-light-primary cursor-pointer"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-48 object-cover border-b border-light-outline-variant"
                  />
                  <div className="p-5 flex flex-col gap-2 flex-1 justify-between w-full">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-body text-label-md text-light-secondary">
                          Owner-Verified {item.type}
                        </span>
                        <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                          ₹{item.rentMonthly.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <h3 className="font-body text-title-md text-light-on-surface mt-1">
                        {item.title}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                        {item.distance} · {item.roomSummary},{' '}
                        {item.amenities
                          .slice(0, 2)
                          .map((a) => a.label.toLowerCase())
                          .join(', ')}
                        .
                      </p>
                    </div>
                    <span className="font-body text-label-md text-light-primary pt-2">
                      Inspect property →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
        <div className="mx-auto flex max-w-[1280px] flex-col md:flex-row items-center justify-between gap-4 px-6 py-6">
          <p className="font-body text-label-md text-light-on-surface-variant">
            Campus Connect · Verified student roommate &amp; housing platform
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('verification')}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Trust &amp; Safety
            </button>
            <button
              type="button"
              onClick={() => navigate('matches')}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Roommate Matching
            </button>
            <button
              type="button"
              onClick={() => navigate('housing')}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Housing Directory
            </button>
            <button
              type="button"
              onClick={() => navigate('classmates')}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Classmates
            </button>
            <button
              type="button"
              onClick={() => navigate('owner')}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Owner Portal
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

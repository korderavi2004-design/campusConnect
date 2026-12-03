import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { ReportModal } from '../components/ReportModal';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

type MatchFilterKey = 'vit' | 'branch' | 'budget' | 'early' | 'nonsmoker';

export function MatchesScreen() {
  const {
    matches,
    selectedMatchId,
    setSelectedMatchId,
    sentRequests,
    sendRoommateRequest,
    openChatWithPerson,
    submitUserReport,
    toggleBlockUser,
  } = useApp();

  const [activeFilters, setActiveFilters] = useState<Record<MatchFilterKey, boolean>>({
    vit: true,
    branch: false,
    budget: false,
    early: false,
    nonsmoker: false,
  });
  const [reportOpen, setReportOpen] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState('');

  const toggleFilter = (key: MatchFilterKey) => {
    setActiveFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredMatches = useMemo(() => {
    const anySpecific =
      activeFilters.branch ||
      activeFilters.budget ||
      activeFilters.early ||
      activeFilters.nonsmoker;

    // Keep all 4 visible on default initial state ("Pune · VIT Campus" active matches Stitch initial state of 4 ranked)
    if (activeFilters.vit && !anySpecific) {
      return matches;
    }

    return matches.filter((m) => {
      if (activeFilters.vit && !m.city.toLowerCase().includes('pune')) return false;
      if (
        activeFilters.branch &&
        !m.branch.toLowerCase().includes('mca') &&
        !m.branch.toLowerCase().includes('b.tech')
      ) {
        return false;
      }
      if (activeFilters.budget && (m.budgetMonthly < 7000 || m.budgetMonthly > 11000)) {
        return false;
      }
      if (activeFilters.early && m.sleepType !== 'early') return false;
      if (activeFilters.nonsmoker && !m.isNonSmoker) return false;
      return true;
    });
  }, [matches, activeFilters]);

  const activeCandidate =
    filteredMatches.find((m) => m.id === selectedMatchId) ||
    filteredMatches[0] ||
    matches[0];

  const filterButtons: { key: MatchFilterKey; label: string }[] = [
    { key: 'vit', label: 'Pune · VIT Campus' },
    { key: 'branch', label: 'MCA / B.Tech' },
    { key: 'budget', label: 'Budget ₹7k–₹11k' },
    { key: 'early', label: 'Early Riser' },
    { key: 'nonsmoker', label: 'Non-Smoker' },
  ];

  const subBar = (
    <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-body text-label-md text-light-on-surface-variant mr-1">
          Filters:
        </span>
        {filterButtons.map((btn) => {
          const active = activeFilters[btn.key];
          return (
            <button
              key={btn.key}
              type="button"
              onClick={() => toggleFilter(btn.key)}
              className={`rounded-full px-3 py-1 font-body text-label-md transition-colors duration-state-change cursor-pointer ${
                active
                  ? 'border border-light-primary bg-light-surface-variant text-light-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>
      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
        {filteredMatches.length} verified {filteredMatches.length === 1 ? 'match' : 'matches'} ranked
      </span>
    </div>
  );

  return (
    <AppShell activeNav="matches" subBar={subBar}>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
            Roommate matches
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Ranked deterministically by city, branch, budget, and lifestyle preferences.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-body text-label-md text-light-on-surface-variant">
            Pending requests:
          </span>
          <span className="inline-flex items-center rounded-full bg-light-secondary-container px-2.5 py-0.5 font-mono text-label-md text-light-on-secondary-container tabular-nums">
            1 incoming
          </span>
        </div>
      </div>

      {statusFeedback && (
        <div className="mb-6 flex items-center justify-between rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-3">
          <span className="font-body text-label-md text-light-on-surface">
            {statusFeedback}
          </span>
          <button
            type="button"
            onClick={() => setStatusFeedback('')}
            className="font-body text-label-md text-light-primary hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Match Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          {filteredMatches.length === 0 ? (
            <div className="sm:col-span-2 rounded border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center flex flex-col items-center gap-3">
              <p className="font-headline text-headline-sm text-light-on-surface">
                No matches for the selected filters
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Clear one or more filters to view ranked Level 2+ students near your campus.
              </p>
              <button
                type="button"
                onClick={() =>
                  setActiveFilters({
                    vit: true,
                    branch: false,
                    budget: false,
                    early: false,
                    nonsmoker: false,
                  })
                }
                className="rounded-sm bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary hover:bg-light-primary-container cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredMatches.map((candidate) => {
              const isSelected = activeCandidate?.id === candidate.id;
              const isSent = !!sentRequests[candidate.id];

              return (
                <article
                  key={candidate.id}
                  onClick={() => setSelectedMatchId(candidate.id)}
                  className={`rounded border bg-light-surface-container-lowest p-5 flex flex-col justify-between gap-4 h-full cursor-pointer transition-colors duration-state-change ${
                    isSelected
                      ? 'border-light-primary'
                      : 'border-light-outline-variant hover:border-light-outline'
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <header className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <SafeImage
                          src={candidate.avatar}
                          alt={candidate.name}
                          className="h-12 w-12 rounded-full object-cover border border-light-outline-variant shrink-0"
                        />
                        <div className="min-w-0">
                          <h2 className="font-body text-title-md text-light-on-surface truncate">
                            {candidate.name}
                          </h2>
                          <p className="font-body text-label-md text-light-on-surface-variant truncate">
                            {candidate.branch === 'MCA'
                              ? 'MCA 2026'
                              : candidate.branch}{' '}
                            · {candidate.college}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-mono-lg text-light-secondary tabular-nums shrink-0">
                        {candidate.score}/100
                      </span>
                    </header>

                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-body text-label-sm ${
                          candidate.trustLevel === 3
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                        }`}
                      >
                        Level {candidate.trustLevel}
                      </span>
                      <span className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-2.5 py-0.5 font-body text-label-sm text-light-on-surface-variant tabular-nums">
                        ₹{candidate.budgetMonthly.toLocaleString('en-IN')}/mo
                      </span>
                      <span className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-2.5 py-0.5 font-body text-label-sm text-light-on-surface-variant">
                        {candidate.tags[0]}
                      </span>
                    </div>

                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {candidate.shortBio}
                    </p>
                  </div>

                  <footer className="flex items-center gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      disabled={isSent}
                      onClick={(e) => {
                        e.stopPropagation();
                        sendRoommateRequest(candidate.id);
                      }}
                      className={`flex-1 inline-flex items-center justify-center rounded-sm px-3 py-2 font-body text-label-lg transition-colors duration-state-change cursor-pointer ${
                        isSent
                          ? 'bg-light-secondary text-light-on-secondary cursor-default'
                          : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                      }`}
                    >
                      {isSent ? 'Request sent' : 'Send request'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMatchId(candidate.id);
                      }}
                      className="inline-flex items-center justify-center rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low cursor-pointer"
                    >
                      Inspect
                    </button>
                  </footer>
                </article>
              );
            })
          )}
        </div>

        {/* Right 5 cols: Sticky Match Detail Inspector */}
        {activeCandidate && (
          <aside className="lg:col-span-5 lg:sticky lg:top-32 rounded border border-light-outline-variant bg-light-surface-container-low p-6 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <SafeImage
                  src={activeCandidate.avatar}
                  alt={activeCandidate.name}
                  className="h-14 w-14 rounded-full object-cover border border-light-outline-variant shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-headline text-headline-sm text-light-on-surface truncate">
                    {activeCandidate.name}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {activeCandidate.college} · {activeCandidate.batch}
                  </p>
                  <span
                    className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-body text-label-sm ${
                      activeCandidate.trustLevel === 3
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                    }`}
                  >
                    {activeCandidate.trustLevel === 3
                      ? 'Level 3 · Verified Student'
                      : 'Level 2 · Doc Reviewed'}
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-headline-md text-light-secondary tabular-nums">
                  {activeCandidate.score}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  /100
                </span>
              </div>
            </div>

            <div>
              <h3 className="font-body text-label-lg text-light-on-surface mb-2">
                Compatibility breakdown
              </h3>
              <div className="flex flex-col gap-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest p-4">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    City &amp; Campus proximity
                  </span>
                  <span className="font-mono text-label-lg text-light-secondary tabular-nums">
                    {activeCandidate.breakdown.cityCampus} / 30
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Branch &amp; Batch alignment
                  </span>
                  <span className="font-mono text-label-lg text-light-secondary tabular-nums">
                    {activeCandidate.breakdown.branchBatch} / 20
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Monthly budget overlap
                  </span>
                  <span className="font-mono text-label-lg text-light-on-surface tabular-nums">
                    ₹{activeCandidate.budgetMonthly.toLocaleString('en-IN')}/mo ·{' '}
                    {activeCandidate.breakdown.budgetFit}/25
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Lifestyle &amp; study habits
                  </span>
                  <span className="font-mono text-label-lg text-light-on-surface tabular-nums">
                    {activeCandidate.breakdown.lifestyle} / 25
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-body text-label-lg text-light-on-surface mb-1.5">
                Roommate note
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {activeCandidate.fullBio}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                disabled={!!sentRequests[activeCandidate.id]}
                onClick={() => sendRoommateRequest(activeCandidate.id)}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 font-body text-label-lg transition-colors duration-state-change cursor-pointer ${
                  sentRequests[activeCandidate.id]
                    ? 'bg-light-secondary text-light-on-secondary cursor-default'
                    : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {sentRequests[activeCandidate.id] ? 'check_circle' : 'person_add'}
                </span>
                <span>
                  {sentRequests[activeCandidate.id]
                    ? 'Roommate request sent'
                    : 'Send roommate request'}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    openChatWithPerson({
                      id: activeCandidate.id,
                      name: activeCandidate.name,
                      meta: `${activeCandidate.college} · ${activeCandidate.batch}`,
                      trustBadge: `Level ${activeCandidate.trustLevel}`,
                      avatar: activeCandidate.avatar,
                      contextBanner: `Today · Roommate Match ${activeCandidate.score}/100`,
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-light-on-surface font-body text-label-lg hover:bg-light-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    chat
                  </span>
                  <span>Open 1:1 chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-light-on-surface-variant font-body text-label-lg hover:bg-light-error-container hover:text-light-on-error-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    flag
                  </span>
                  <span>Report / Block</span>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {activeCandidate && (
        <ReportModal
          isOpen={reportOpen}
          targetName={activeCandidate.name}
          targetId={activeCandidate.id}
          onClose={() => setReportOpen(false)}
          onSubmit={(reason, alsoBlock) => {
            submitUserReport(activeCandidate.name, `USR-${activeCandidate.id.slice(0, 4)}`, reason);
            if (alsoBlock) {
              toggleBlockUser(activeCandidate.id, true);
            }
            setStatusFeedback(
              `Report submitted for ${activeCandidate.name} and logged in Admin Moderation.${
                alsoBlock ? ' Messaging blocked immediately.' : ''
              }`
            );
          }}
        />
      )}
    </AppShell>
  );
}

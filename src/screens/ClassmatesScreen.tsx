import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

type CohortFilter = 'all' | 'MCA' | 'B.Tech CSE';

export function ClassmatesScreen() {
  const { matches, navigate, setSelectedMatchId, openChatWithPerson } = useApp();
  const [cohortFilter, setCohortFilter] = useState<CohortFilter>('all');

  const vitStudents = useMemo(
    () => matches.filter((m) => m.college === 'VIT Pune'),
    [matches]
  );

  const visibleClassmates = useMemo(() => {
    if (cohortFilter === 'all') return vitStudents;
    return vitStudents.filter((s) => s.branch === cohortFilter);
  }, [vitStudents, cohortFilter]);

  const filterButtons: { id: CohortFilter; label: string }[] = [
    { id: 'all', label: 'VIT Pune · Batch 2026' },
    { id: 'MCA', label: 'MCA' },
    { id: 'B.Tech CSE', label: 'B.Tech CSE' },
  ];

  const subBar = (
    <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-body text-label-md text-light-on-surface-variant mr-1">
          Cohort:
        </span>
        {filterButtons.map((btn) => {
          const active = cohortFilter === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setCohortFilter(btn.id)}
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
      <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
        142 verified incoming students
      </span>
    </div>
  );

  return (
    <AppShell activeNav="classmates" subBar={subBar}>
      <div className="mb-6">
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
          Future classmates
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
          Meet incoming students from your branch and hometown before orientation week.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {visibleClassmates.map((student) => (
          <article
            key={student.id}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col justify-between gap-4 h-full"
          >
            <div className="flex flex-col gap-3">
              <header className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <SafeImage
                    src={student.avatar}
                    alt={student.name}
                    className="h-12 w-12 rounded-full object-cover border border-light-outline-variant shrink-0"
                  />
                  <div className="min-w-0">
                    <h2 className="font-body text-title-md text-light-on-surface truncate">
                      {student.name}
                    </h2>
                    <p className="font-body text-label-md text-light-on-surface-variant truncate">
                      {student.branch === 'MCA' ? 'MCA 2026' : student.branch} · From{' '}
                      {student.hometown}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-body text-label-sm shrink-0 ${
                    student.trustLevel === 3
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                  }`}
                >
                  Level {student.trustLevel}
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {student.classmateBio}
              </p>
            </div>

            <footer className="flex items-center gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() =>
                  openChatWithPerson({
                    id: student.id,
                    name: student.name,
                    meta: `${student.college} · ${student.batch}`,
                    trustBadge: `Level ${student.trustLevel}`,
                    avatar: student.avatar,
                    contextBanner: `Today · Cohort VIT Pune Batch 2026`,
                  })
                }
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-light-primary px-3 py-2 text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Message
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedMatchId(student.id);
                  navigate('matches');
                }}
                className="inline-flex items-center justify-center rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                Match score
              </button>
            </footer>
          </article>
        ))}
      </div>
    </AppShell>
  );
}

import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ReviewQueueItem } from '../types';

export function AdminConsoleScreen() {
  const {
    navigate,
    reviewQueue,
    reports,
    auditLog,
    logAdminDocView,
    resolveReviewItem,
    resolveReport,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'doc-queue' | 'reports' | 'audit-log'>(
    'doc-queue'
  );
  const [search, setSearch] = useState('');
  const [previewItem, setPreviewItem] = useState<ReviewQueueItem | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const q = search.trim().toLowerCase();

  const filteredQueue = useMemo(() => {
    if (!q) return reviewQueue;
    return reviewQueue.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.subtitle.toLowerCase().includes(q) ||
        i.badgeText.toLowerCase().includes(q) ||
        i.targetId.toLowerCase().includes(q)
    );
  }, [reviewQueue, q]);

  const filteredReports = useMemo(() => {
    if (!q) return reports;
    return reports.filter(
      (r) =>
        r.accountId.toLowerCase().includes(q) ||
        r.accountLabel.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q)
    );
  }, [reports, q]);

  const filteredAudit = useMemo(() => {
    if (!q) return auditLog;
    return auditLog.filter(
      (a) =>
        a.target.toLowerCase().includes(q) ||
        a.adminId.toLowerCase().includes(q) ||
        a.decision.toLowerCase().includes(q) ||
        a.reason.toLowerCase().includes(q)
    );
  }, [auditLog, q]);

  const pendingCount = reviewQueue.filter((i) => i.status === 'pending').length;

  const scrollTo = (id: 'doc-queue' | 'reports' | 'audit-log') => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenPreview = (item: ReviewQueueItem) => {
    logAdminDocView(item);
    setPreviewItem(item);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Admin Shell Header */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-light-primary text-light-on-primary">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  admin_panel_settings
                </span>
              </span>
              <span className="font-headline text-headline-sm text-light-on-surface whitespace-nowrap">
                Campus Connect Admin
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-1" aria-label="Admin navigation">
              <button
                type="button"
                onClick={() => scrollTo('doc-queue')}
                className={`rounded-sm px-3 py-1.5 font-body text-label-lg cursor-pointer ${
                  activeTab === 'doc-queue'
                    ? 'bg-light-surface-container text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                Review Queue
              </button>
              <button
                type="button"
                onClick={() => scrollTo('reports')}
                className={`rounded-sm px-3 py-1.5 font-body text-label-lg cursor-pointer ${
                  activeTab === 'reports'
                    ? 'bg-light-surface-container text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                Reports (Auto-Suspend)
              </button>
              <button
                type="button"
                onClick={() => scrollTo('audit-log')}
                className={`rounded-sm px-3 py-1.5 font-body text-label-lg cursor-pointer ${
                  activeTab === 'audit-log'
                    ? 'bg-light-surface-container text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                Audit Log
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 font-mono text-mono-sm text-light-on-surface">
              Moderator: ADM-04
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-6 py-8 flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              Moderation &amp; Review Console
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Every document view and moderation decision is recorded in the immutable audit
              log.
            </p>
          </div>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined pointer-events-none absolute left-3 text-[18px] text-light-outline"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user ID, mobile, or listing"
              aria-label="Search users"
              className="w-full sm:w-72 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </div>

        {/* Queue + Auto-Suspend Moderation Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Document Review Queue */}
          <section
            id="doc-queue"
            className="lg:col-span-7 rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
          >
            <div className="border-b border-light-outline-variant px-5 py-4 flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Document review queue
              </h2>
              <span className="inline-flex items-center rounded-full bg-light-surface-variant px-2.5 py-0.5 font-mono text-label-md text-light-primary tabular-nums">
                {pendingCount} pending
              </span>
            </div>

            <div className="divide-y divide-light-outline-variant">
              {filteredQueue.map((item) => {
                const isPending = item.status === 'pending';
                const isRejecting = rejectingId === item.id;

                return (
                  <div key={item.id} className="p-5 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-body text-title-md text-light-on-surface">
                            {item.title}
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-label-sm ${
                              item.badgeVariant === 'error'
                                ? 'bg-light-error-container font-body text-light-on-error-container'
                                : item.badgeVariant === 'primary'
                                  ? 'bg-light-surface-variant font-mono text-light-primary'
                                  : 'bg-light-surface-container-low border border-light-outline-variant font-mono text-light-on-surface-variant'
                            }`}
                          >
                            {item.badgeText}
                          </span>
                        </div>
                        <p className="font-body text-label-md text-light-on-surface-variant mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(item)}
                        className="rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 font-body text-label-md text-light-on-surface hover:bg-light-surface-container shrink-0 cursor-pointer"
                      >
                        {item.kind === 'duplicate_id' ? 'Inspect' : 'View doc'}
                      </button>
                    </div>

                    {isPending ? (
                      <>
                        {item.kind === 'duplicate_id' ? (
                          <div className="flex flex-wrap items-center gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                resolveReviewItem(
                                  item.id,
                                  'suspended',
                                  'Suspend Account',
                                  'Confirmed duplicate government ID hash',
                                  'error'
                                )
                              }
                              className="rounded-sm bg-light-error px-3.5 py-1.5 font-body text-label-md text-light-on-error hover:opacity-90 cursor-pointer"
                            >
                              Suspend account
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                resolveReviewItem(
                                  item.id,
                                  'cleared',
                                  'Clear Flag',
                                  'Manual review confirmed distinct student identity',
                                  'secondary'
                                )
                              }
                              className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-1.5 font-body text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                            >
                              Clear flag
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2.5 pt-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  resolveReviewItem(
                                    item.id,
                                    'approved',
                                    item.kind === 'listing'
                                      ? 'Verify Listing'
                                      : 'Approve Level 2',
                                    item.kind === 'listing'
                                      ? 'Owner property deed & utility bill verified'
                                      : 'Admission offer letter verified',
                                    'secondary'
                                  )
                                }
                                className="rounded-sm bg-light-secondary px-3.5 py-1.5 font-body text-label-md text-light-on-secondary hover:opacity-90 cursor-pointer"
                              >
                                {item.kind === 'listing'
                                  ? 'Approve & verify listing'
                                  : 'Approve Level 2'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingId(isRejecting ? null : item.id);
                                  setRejectReason('');
                                }}
                                className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-1.5 font-body text-label-md text-light-error hover:bg-light-error-container cursor-pointer"
                              >
                                Reject with reason
                              </button>
                            </div>

                            {isRejecting && (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  resolveReviewItem(
                                    item.id,
                                    'rejected',
                                    item.kind === 'listing'
                                      ? 'Reject Listing'
                                      : 'Reject Level 2',
                                    rejectReason.trim() ||
                                      'Document illegible or institution seal missing',
                                    'error'
                                  );
                                  setRejectingId(null);
                                  setRejectReason('');
                                }}
                                className="flex gap-2"
                              >
                                <input
                                  type="text"
                                  value={rejectReason}
                                  onChange={(e) => setRejectReason(e.target.value)}
                                  placeholder="Enter rejection reason for audit log..."
                                  className="flex-1 rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                                />
                                <button
                                  type="submit"
                                  className="rounded-sm bg-light-error px-3 py-1.5 font-body text-label-md text-light-on-error cursor-pointer"
                                >
                                  Confirm reject
                                </button>
                              </form>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="pt-1">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-body text-label-md ${
                            item.status === 'approved' || item.status === 'cleared'
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {item.status === 'approved'
                            ? 'Approved · Logged'
                            : item.status === 'cleared'
                              ? 'Flag Cleared · Logged'
                              : item.status === 'suspended'
                                ? 'Suspended · Logged'
                                : 'Rejected · Logged'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Report Moderation (Auto-Suspend) */}
          <section
            id="reports"
            className="lg:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Report moderation
              </h2>
              <span className="font-mono text-mono-sm text-light-error">
                Threshold: 3 / 7d
              </span>
            </div>

            {filteredReports.map((rep) => (
              <div
                key={rep.id}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-title-md text-light-on-surface">
                    {rep.accountLabel}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-body text-label-sm shrink-0 ${
                      rep.status === 'Reinstated'
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {rep.status}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {rep.summary}
                </p>
                <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
                  <button
                    type="button"
                    disabled={rep.status === 'Banned'}
                    onClick={() =>
                      resolveReport(
                        rep.id,
                        'Banned',
                        'Confirm Ban',
                        'Multiple corroborated reports of broker fraud'
                      )
                    }
                    className="flex-1 rounded-sm bg-light-error px-3 py-2 font-body text-label-md text-light-on-error hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    {rep.status === 'Banned' ? 'Ban confirmed' : 'Confirm ban'}
                  </button>
                  <button
                    type="button"
                    disabled={rep.status === 'Reinstated'}
                    onClick={() =>
                      resolveReport(
                        rep.id,
                        'Reinstated',
                        'Reinstate Account',
                        'Appeal verified by moderator ADM-04'
                      )
                    }
                    className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-label-md text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50 cursor-pointer"
                  >
                    {rep.status === 'Reinstated' ? 'Reinstated' : 'Reinstate'}
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>

        {/* Immutable Audit Log */}
        <section
          id="audit-log"
          className="rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
        >
          <div className="border-b border-light-outline-variant px-5 py-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Audit log
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              Append-only · Admin ID, Target, Action, Reason
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-body text-label-md text-light-on-surface-variant">
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Admin ID</th>
                  <th className="px-5 py-3">Target</th>
                  <th className="px-5 py-3">Decision</th>
                  <th className="px-5 py-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md text-light-on-surface">
                {filteredAudit.map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-3 font-mono text-mono-sm tabular-nums whitespace-nowrap">
                      {row.timestamp}
                    </td>
                    <td className="px-5 py-3 font-mono text-mono-sm whitespace-nowrap">
                      {row.adminId}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">{row.target}</td>
                    <td
                      className={`px-5 py-3 font-semibold whitespace-nowrap ${
                        row.decisionTone === 'secondary'
                          ? 'text-light-secondary'
                          : row.decisionTone === 'error'
                            ? 'text-light-error'
                            : 'text-light-on-surface'
                      }`}
                    >
                      {row.decision}
                    </td>
                    <td className="px-5 py-3 text-light-on-surface-variant">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
        <div className="mx-auto flex max-w-[1280px] flex-col sm:flex-row items-center justify-between gap-4 px-6 py-5">
          <p className="font-body text-label-md text-light-on-surface-variant">
            Campus Connect · Admin &amp; Audit Console
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-body text-label-md text-light-on-surface-variant">
              All document views are logged
            </span>
            <button
              type="button"
              onClick={() => navigate('matches')}
              className="font-body text-label-md text-light-primary hover:underline cursor-pointer"
            >
              Student App
            </button>
            <button
              type="button"
              onClick={() => navigate('owner')}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Owner Portal
            </button>
          </div>
        </div>
      </footer>

      {/* Private Signed Document Inspector Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 px-4 py-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-3">
              <div>
                <span className="font-mono text-mono-sm text-light-secondary">
                  SIGNED URL ACCESS LOGGED · ADM-04
                </span>
                <h2 className="font-headline text-headline-sm text-light-on-surface mt-1">
                  {previewItem.docPreviewTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-light-on-surface">
                  {previewItem.badgeText}
                </span>
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  Target: {previewItem.targetId}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {previewItem.docPreviewDetails}
              </p>
            </div>

            <div className="flex justify-end pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-sm bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary hover:bg-light-primary-container cursor-pointer"
              >
                Close viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

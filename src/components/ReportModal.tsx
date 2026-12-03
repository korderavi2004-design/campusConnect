import React, { useState } from 'react';

interface ReportModalProps {
  isOpen: boolean;
  targetName: string;
  targetId: string;
  allowBlockOption?: boolean;
  onClose: () => void;
  onSubmit: (reason: string, alsoBlock: boolean) => void;
}

const REPORT_REASONS = [
  'Suspected broker or unverified intermediary',
  'Harassment, spam, or off-platform solicitation',
  'Mismatched college or identity details',
  'Misleading rent or housing information',
];

export function ReportModal({
  isOpen,
  targetName,
  targetId,
  allowBlockOption = true,
  onClose,
  onSubmit,
}: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [notes, setNotes] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const combined = notes.trim() ? `${selectedReason} — ${notes.trim()}` : selectedReason;
    onSubmit(combined, allowBlockOption && alsoBlock);
    setNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="w-full max-w-md rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-3">
          <div>
            <span className="font-mono text-mono-sm text-light-error">
              TRUST &amp; SAFETY REPORT · #{targetId.toUpperCase()}
            </span>
            <h2
              id="report-modal-title"
              className="font-headline text-headline-sm text-light-on-surface mt-1"
            >
              Report {targetName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="font-body text-label-md text-light-on-surface">
              Reason for report
            </span>
            {REPORT_REASONS.map((reason) => (
              <label
                key={reason}
                className="flex items-center gap-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3 py-2 cursor-pointer"
              >
                <input
                  type="radio"
                  name="report-reason"
                  checked={selectedReason === reason}
                  onChange={() => setSelectedReason(reason)}
                  className="h-4 w-4 border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  {reason}
                </span>
              </label>
            ))}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-body text-label-md text-light-on-surface">
              Additional context (optional)
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Include relevant details for Campus Connect moderators..."
              className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </label>

          {allowBlockOption && (
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={alsoBlock}
                onChange={(e) => setAlsoBlock(e.target.checked)}
                className="h-4 w-4 rounded-sm border-light-outline text-light-error focus:ring-light-error"
              />
              <span className="font-body text-label-md text-light-on-surface-variant">
                Also block this user from messaging me immediately
              </span>
            </label>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-sm bg-light-error px-4 py-2 font-body text-label-lg text-light-on-error hover:opacity-90"
            >
              Submit report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

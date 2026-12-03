import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { ReportModal } from '../components/ReportModal';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

export function ChatScreen() {
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    sendChatMessage,
    blockedIds,
    toggleBlockUser,
    submitUserReport,
  } = useApp();

  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportNotice, setReportNotice] = useState('');

  const filteredConvos = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.displayName.toLowerCase().includes(q) ||
        c.meta.toLowerCase().includes(q) ||
        c.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  }, [conversations, search]);

  const activeConvo =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  const isBlocked = activeConvo ? !!blockedIds[activeConvo.id] : false;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvo || !draft.trim() || isBlocked) return;
    sendChatMessage(activeConvo.id, draft);
    setDraft('');
  };

  const subBar = (
    <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3">
      <div className="flex items-center gap-2">
        <span
          className="material-symbols-outlined text-[18px] text-light-secondary"
          aria-hidden="true"
        >
          bolt
        </span>
        <span className="font-body text-label-lg text-light-on-surface">
          1:1 Real-time Chat
        </span>
        <span className="font-body text-label-md text-light-on-surface-variant">
          · Persisted history
        </span>
      </div>
      <span className="font-body text-label-md text-light-on-surface-variant">
        Blocking stops messages in both directions immediately
      </span>
    </div>
  );

  return (
    <AppShell activeNav="chat" subBar={subBar}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 4 cols: Conversations */}
        <aside className="lg:col-span-4 rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col">
          <div className="border-b border-light-outline-variant p-4">
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              Conversations
            </h1>
            <div className="relative flex items-center mt-3">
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
                placeholder="Search people or properties"
                aria-label="Search conversations"
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {filteredConvos.map((convo) => {
              const isSelected = activeConvo?.id === convo.id;
              const lastMsg =
                convo.messages[convo.messages.length - 1]?.text ||
                'Start a verified 1:1 conversation.';

              return (
                <button
                  key={convo.id}
                  type="button"
                  onClick={() => {
                    setActiveConversationId(convo.id);
                    setReportNotice('');
                  }}
                  className={`flex items-start gap-3 p-4 text-left transition-colors duration-state-change cursor-pointer ${
                    isSelected
                      ? 'bg-light-surface-container-low border-l-2 border-light-primary'
                      : 'hover:bg-light-surface-container-low'
                  }`}
                >
                  <SafeImage
                    src={convo.avatar}
                    alt={convo.displayName}
                    className="h-11 w-11 rounded-full object-cover border border-light-outline-variant shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-title-md text-light-on-surface truncate">
                        {convo.displayName}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                        {convo.lastTime}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant truncate">
                      {blockedIds[convo.id] ? 'User blocked' : lastMsg}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right 8 cols: Active Thread */}
        {activeConvo && (
          <section className="lg:col-span-8 rounded border border-light-outline-variant bg-light-surface-container-lowest flex flex-col overflow-hidden">
            {/* Thread Header */}
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant p-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={activeConvo.avatar}
                  alt={activeConvo.displayName}
                  className="h-11 w-11 rounded-full object-cover border border-light-outline-variant"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-body text-title-md text-light-on-surface">
                      {activeConvo.displayName}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-light-secondary-container px-2 py-0.5 font-body text-label-sm text-light-on-secondary-container">
                      {activeConvo.trustBadge}
                    </span>
                  </div>
                  <p className="font-body text-label-md text-light-on-surface-variant">
                    {activeConvo.headerMeta}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    flag
                  </span>
                  <span>Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleBlockUser(activeConvo.id, !isBlocked)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-label-md text-light-error hover:bg-light-error-container hover:text-light-on-error-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    block
                  </span>
                  <span>{isBlocked ? 'Unblock user' : 'Block user'}</span>
                </button>
              </div>
            </header>

            {/* Blocked Notice */}
            {isBlocked && (
              <div className="border-b border-light-outline-variant bg-light-error-container px-4 py-3 text-light-on-error-container flex items-center justify-between gap-4">
                <span className="font-body text-label-md">
                  You blocked this user. Messages are stopped in both directions.
                </span>
                <button
                  type="button"
                  onClick={() => toggleBlockUser(activeConvo.id, false)}
                  className="font-body text-label-md underline shrink-0 cursor-pointer"
                >
                  Unblock
                </button>
              </div>
            )}

            {reportNotice && (
              <div className="border-b border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 flex items-center justify-between">
                <span className="font-body text-label-md text-light-on-surface">
                  {reportNotice}
                </span>
                <button
                  type="button"
                  onClick={() => setReportNotice('')}
                  className="font-body text-label-md text-light-primary hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Message History */}
            <div className="p-6 flex flex-col gap-4 bg-light-surface min-h-[380px] max-h-[500px] overflow-y-auto">
              <div className="self-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1">
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  {activeConvo.contextBanner}
                </span>
              </div>

              {activeConvo.messages.length === 0 ? (
                <div className="my-auto text-center py-10">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No messages yet with {activeConvo.displayName}. Say hello below.
                  </p>
                </div>
              ) : (
                activeConvo.messages.map((msg) =>
                  msg.sender === 'me' ? (
                    <div
                      key={msg.id}
                      className="flex flex-col items-end gap-1 self-end max-w-lg"
                    >
                      <div className="rounded bg-light-primary px-4 py-3 text-light-on-primary">
                        <p className="font-body text-body-md">{msg.text}</p>
                      </div>
                      <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                        {msg.timestamp}
                        {msg.status ? ` · ${msg.status}` : ''}
                      </span>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex flex-col items-start gap-1 max-w-lg">
                      <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3">
                        <p className="font-body text-body-md text-light-on-surface">
                          {msg.text}
                        </p>
                      </div>
                      <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                        {msg.timestamp}
                      </span>
                    </div>
                  )
                )
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="border-t border-light-outline-variant p-4 bg-light-surface-container-lowest flex items-center gap-3"
            >
              <input
                type="text"
                value={draft}
                disabled={isBlocked}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  isBlocked
                    ? 'Messaging disabled (user blocked)'
                    : `Write a message to ${activeConvo.displayName}...`
                }
                aria-label="Message input"
                className="flex-1 rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isBlocked || !draft.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-light-primary px-4 py-2.5 text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  send
                </span>
                <span>Send</span>
              </button>
            </form>
          </section>
        )}
      </div>

      {activeConvo && (
        <ReportModal
          isOpen={reportOpen}
          targetName={activeConvo.displayName}
          targetId={activeConvo.id}
          onClose={() => setReportOpen(false)}
          onSubmit={(reason, alsoBlock) => {
            submitUserReport(
              activeConvo.displayName,
              `USR-${activeConvo.id.slice(0, 4)}`,
              reason
            );
            if (alsoBlock) {
              toggleBlockUser(activeConvo.id, true);
            }
            setReportNotice(
              `Report filed against ${activeConvo.displayName} and logged for moderation.`
            );
          }}
        />
      )}
    </AppShell>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ScreenId } from '../types';
import { SafeImage } from './SafeImage';

interface AppShellProps {
  activeNav?: 'matches' | 'housing' | 'verification' | 'classmates' | 'chat' | 'profile';
  subBar?: React.ReactNode;
  footerRightText?: string;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ScreenId; label: string }[] = [
  { id: 'matches', label: 'Matches' },
  { id: 'housing', label: 'Housing' },
  { id: 'classmates', label: 'Classmates' },
  { id: 'chat', label: 'Chat' },
  { id: 'verification', label: 'Verification' },
];

export function AppShell({
  activeNav,
  subBar,
  footerRightText = 'Need help? Report suspicious profiles immediately.',
  children,
}: AppShellProps) {
  const {
    navigate,
    user,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    markNotificationRead,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trustBadgeText =
    user.trustLevel === 3
      ? 'Level 3 · Verified Student'
      : user.trustLevel === 2
        ? 'Level 2 · Doc Reviewed'
        : 'Level 1 · Basic';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Shared App Shell Header */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-6 lg:gap-8 min-w-0">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="flex items-center gap-2.5 shrink-0 text-left cursor-pointer"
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

            <nav className="hidden md:flex items-center gap-1" aria-label="App navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => navigate(item.id)}
                    className={`rounded-sm px-3 py-1.5 font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                      isActive
                        ? 'bg-light-surface-container text-light-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('verification')}
              role="status"
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors duration-state-change cursor-pointer ${
                user.trustLevel === 3
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[15px] ${
                  user.trustLevel === 3
                    ? 'material-symbols-filled text-light-on-secondary-container'
                    : 'text-light-secondary'
                }`}
                aria-hidden="true"
              >
                {user.trustLevel === 3 ? 'verified' : 'shield'}
              </span>
              <span className="font-body text-label-md whitespace-nowrap">
                {trustBadgeText}
              </span>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  notifications
                </span>
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-light-primary px-1 text-light-on-primary"
                  >
                    <span className="font-mono text-label-sm tabular-nums">
                      {unreadCount}
                    </span>
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded border border-light-outline-variant bg-light-surface-container-lowest shadow-sm z-40 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-light-outline-variant bg-light-surface-container-low px-4 py-3">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="font-body text-label-md text-light-primary hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-light-outline-variant max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate(n.targetScreen);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-light-surface-container-low transition-colors cursor-pointer ${
                          n.read ? 'bg-light-surface-container-lowest' : 'bg-light-surface'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-body text-label-lg text-light-on-surface">
                            {n.title}
                          </span>
                          <span className="font-mono text-label-sm text-light-on-surface-variant whitespace-nowrap">
                            {n.time}
                          </span>
                        </div>
                        <p className="font-body text-label-md text-light-on-surface-variant mt-0.5">
                          {n.subtitle}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Trigger */}
            <button
              type="button"
              onClick={() => navigate('profile')}
              aria-current={activeNav === 'profile' ? 'page' : undefined}
              className={`flex items-center gap-2 pl-2 border-l border-light-outline-variant rounded-sm py-0.5 pr-1.5 transition-colors cursor-pointer ${
                activeNav === 'profile'
                  ? 'text-light-primary'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              <SafeImage
                src={user.avatar}
                alt={user.name}
                className="h-8 w-8 rounded-full object-cover border border-light-outline-variant"
              />
              <span className="hidden sm:inline font-body text-label-md whitespace-nowrap">
                {user.shortName}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Nav */}
        <nav
          className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-light-outline-variant px-4 py-2 bg-light-surface"
          aria-label="Mobile app navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`rounded-sm px-3 py-1.5 font-body text-label-md whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-light-surface-container text-light-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => navigate('profile')}
            className={`rounded-sm px-3 py-1.5 font-body text-label-md whitespace-nowrap shrink-0 ${
              activeNav === 'profile'
                ? 'bg-light-surface-container text-light-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Profile
          </button>
        </nav>

        {/* Sticky Contextual Sub-bar */}
        {subBar && (
          <div className="border-t border-light-outline-variant bg-light-surface-container-low">
            {subBar}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-[1280px] px-6 py-8">
        {children}
      </main>

      {/* Shared App Shell Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
        <div className="mx-auto flex max-w-[1280px] flex-col md:flex-row items-center justify-between gap-4 px-6 py-5">
          <p className="font-body text-label-md text-light-on-surface-variant">
            Campus Connect · Server-enforced trust levels &amp; deterministic matching
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-body text-label-md text-light-on-surface-variant">
              {footerRightText}
            </span>
            <span className="hidden sm:inline text-light-outline-variant" aria-hidden="true">
              |
            </span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Preferences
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
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Sign up / OTP
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { HousingType } from '../types';

export function HousingScreen() {
  const {
    listings,
    selectedListingId,
    setSelectedListingId,
    savedListingIds,
    toggleSaveListing,
    enquiredListingIds,
    sendHousingEnquiry,
  } = useApp();

  const [query, setQuery] = useState('Bibwewadi, Pune');
  const [typeFilter, setTypeFilter] = useState<'all' | HousingType>('all');

  const verifiedListings = useMemo(
    () => listings.filter((l) => l.status === 'Owner-Verified'),
    [listings]
  );

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return verifiedListings.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (!q || q === 'bibwewadi, pune') return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.locality.toLowerCase().includes(q) ||
        item.distance.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      );
    });
  }, [verifiedListings, query, typeFilter]);

  const activeListing =
    filteredListings.find((l) => l.id === selectedListingId) ||
    filteredListings[0] ||
    verifiedListings[0];

  const isEnquired = activeListing ? !!enquiredListingIds[activeListing.id] : false;
  const isSaved = activeListing ? !!savedListingIds[activeListing.id] : false;

  const filterTypes: { id: 'all' | HousingType; label: string }[] = [
    { id: 'all', label: 'All types' },
    { id: 'PG', label: 'PG' },
    { id: 'Hostel', label: 'Hostel' },
    { id: 'Flat', label: 'Flat' },
  ];

  const subBar = (
    <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex items-center">
          <span
            className="material-symbols-outlined pointer-events-none absolute left-2.5 text-[17px] text-light-outline"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search locality or listing"
            aria-label="Search locality"
            className="w-56 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest pl-8 pr-3 py-1 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
          />
        </div>
        {filterTypes.map((ft) => {
          const active = typeFilter === ft.id;
          return (
            <button
              key={ft.id}
              type="button"
              onClick={() => setTypeFilter(ft.id)}
              className={`rounded-full px-3 py-1 font-body text-label-md transition-colors duration-state-change cursor-pointer ${
                active
                  ? 'border border-light-primary bg-light-surface-variant text-light-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
              }`}
            >
              {ft.label}
            </button>
          );
        })}
      </div>
      <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
        {filteredListings.length} owner-verified{' '}
        {filteredListings.length === 1 ? 'property' : 'properties'}
      </span>
    </div>
  );

  return (
    <AppShell
      activeNav="housing"
      subBar={subBar}
      footerRightText="Need help? Report suspicious listings immediately."
    >
      <div className="mb-6">
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
          Owner-verified housing
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-1">
          Every property owner is document-verified by Campus Connect admins before listing.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 6 cols: Listing Feed */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {filteredListings.length === 0 ? (
            <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center flex flex-col items-center gap-3">
              <p className="font-headline text-headline-sm text-light-on-surface">
                No verified properties match &ldquo;{query}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('Bibwewadi, Pune');
                  setTypeFilter('all');
                }}
                className="rounded-sm bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary hover:bg-light-primary-container cursor-pointer"
              >
                Show all Bibwewadi listings
              </button>
            </div>
          ) : (
            filteredListings.map((item) => {
              const isSelected = activeListing?.id === item.id;
              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedListingId(item.id)}
                  className={`rounded border bg-light-surface-container-lowest p-4 flex flex-col sm:flex-row gap-4 cursor-pointer transition-colors duration-state-change ${
                    isSelected
                      ? 'border-light-primary'
                      : 'border-light-outline-variant hover:border-light-outline'
                  }`}
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="w-full sm:w-44 h-36 rounded-sm object-cover border border-light-outline-variant shrink-0"
                  />
                  <div className="flex flex-col justify-between flex-1 gap-2">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-body text-label-sm text-light-on-secondary-container">
                          Owner-Verified {item.type}
                        </span>
                        <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                          ₹{item.rentMonthly.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <h2 className="font-body text-title-md text-light-on-surface mt-1.5">
                        {item.title}
                      </h2>
                      <p className="font-body text-label-md text-light-on-surface-variant">
                        {item.distance} · {item.roomSummary}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                      <span className="font-body text-label-md text-light-on-surface-variant tabular-nums">
                        ★ {item.rating.toFixed(1)} ({item.reviewCount} student reviews)
                      </span>
                      <span className="font-body text-label-md text-light-primary">
                        Inspect →
                      </span>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Right 6 cols: Sticky Property Detail Inspector */}
        {activeListing && (
          <aside className="lg:col-span-6 lg:sticky lg:top-32 rounded border border-light-outline-variant bg-light-surface-container-low overflow-hidden flex flex-col">
            <SafeImage
              src={activeListing.image}
              alt={activeListing.title}
              className="w-full h-56 object-cover border-b border-light-outline-variant"
            />

            <div className="p-6 flex flex-col gap-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-body text-label-sm text-light-on-secondary-container">
                    {activeListing.ownerName} · Owner Verified
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface mt-2">
                    {activeListing.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {activeListing.distance} · {activeListing.locality.split(',')[0]}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-headline-sm text-light-on-surface tabular-nums">
                    ₹{activeListing.rentMonthly.toLocaleString('en-IN')}/mo
                  </p>
                  <p className="font-body text-label-md text-light-on-surface-variant tabular-nums">
                    Deposit: ₹{activeListing.deposit.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {activeListing.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {activeListing.amenities.map((amenity) => (
                  <div
                    key={amenity.label}
                    className="flex items-center gap-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2"
                  >
                    <span
                      className="material-symbols-outlined text-[18px] text-light-secondary"
                      aria-hidden="true"
                    >
                      {amenity.icon}
                    </span>
                    <span className="font-body text-label-md text-light-on-surface">
                      {amenity.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Verified Student Review Snippet */}
              <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-body text-label-lg text-light-on-surface">
                    Verified resident review
                  </span>
                  <span className="font-mono text-label-md text-light-secondary tabular-nums">
                    {activeListing.featuredReview.rating}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  &ldquo;{activeListing.featuredReview.quote}&rdquo; —{' '}
                  {activeListing.featuredReview.author}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => sendHousingEnquiry(activeListing.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 font-body text-label-lg transition-colors duration-state-change cursor-pointer ${
                    isEnquired
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {isEnquired ? 'check_circle' : 'mail'}
                  </span>
                  <span>
                    {isEnquired ? 'Enquiry sent to owner' : 'Send enquiry to owner'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaveListing(activeListing.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-4 py-2.5 font-body text-label-lg transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-light-primary bg-light-surface-variant text-light-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      isSaved ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    bookmark
                  </span>
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </AppShell>
  );
}

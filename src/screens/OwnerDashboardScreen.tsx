import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/initialData';
import { HousingListing, HousingType } from '../types';

export function OwnerDashboardScreen() {
  const {
    navigate,
    listings,
    ownerEnquiries,
    toggleEnquiryScheduled,
    addOwnerListing,
    updateOwnerListing,
    setActiveConversationId,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'listings' | 'enquiries'>('listings');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<HousingListing | null>(null);

  // Add listing form state
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<HousingType>('PG');
  const [newRent, setNewRent] = useState('8800');
  const [newDeposit, setNewDeposit] = useState('15000');
  const [newRoomSummary, setNewRoomSummary] = useState('Twin Sharing');
  const [newBeds, setNewBeds] = useState('4');
  const [newDistance, setNewDistance] = useState('0.7 km from VIT Pune');
  const [newLocality, setNewLocality] = useState('Bibwewadi, Pune');
  const [newDescription, setNewDescription] = useState(
    'Quiet student-focused accommodation with study desks, fiber Wi-Fi, and 24/7 water supply.'
  );

  // Edit listing form state
  const [editRent, setEditRent] = useState('');
  const [editBeds, setEditBeds] = useState('');
  const [editSummary, setEditSummary] = useState('');

  const ownerListings = useMemo(
    () => listings.filter((l) => l.isOwnedByCurrentOwner),
    [listings]
  );

  const verifiedCount = ownerListings.filter((l) => l.status === 'Owner-Verified').length;
  const pendingCount = ownerListings.filter(
    (l) => l.status === 'Pending Verification'
  ).length;

  const openEditModal = (listing: HousingListing) => {
    setEditingListing(listing);
    setEditRent(String(listing.rentMonthly));
    setEditBeds(String(listing.bedsAvailable));
    setEditSummary(listing.roomSummary);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addOwnerListing({
      title: newTitle.trim(),
      type: newType,
      rentMonthly: Math.max(2000, Number(newRent) || 8500),
      deposit: Math.max(0, Number(newDeposit) || 15000),
      distance: newDistance.trim() || '0.8 km from VIT Pune',
      locality: newLocality.trim() || 'Bibwewadi, Pune',
      roomSummary: newRoomSummary.trim() || 'Twin Sharing',
      bedsAvailable: Math.max(1, Number(newBeds) || 2),
      description: newDescription.trim(),
    });
    setNewTitle('');
    setAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing) return;
    updateOwnerListing(editingListing.id, {
      rentMonthly: Math.max(2000, Number(editRent) || editingListing.rentMonthly),
      bedsAvailable: Math.max(0, Number(editBeds) || editingListing.bedsAvailable),
      roomSummary: editSummary.trim() || editingListing.roomSummary,
    });
    setEditingListing(null);
  };

  const scrollTo = (id: 'listings' | 'enquiries') => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Owner App Shell Header */}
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
                  hub
                </span>
              </span>
              <span className="font-headline text-headline-sm text-light-on-surface whitespace-nowrap">
                Campus Connect
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-1" aria-label="Owner navigation">
              <button
                type="button"
                onClick={() => scrollTo('listings')}
                className={`rounded-sm px-3 py-1.5 font-body text-label-lg cursor-pointer ${
                  activeTab === 'listings'
                    ? 'bg-light-surface-container text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                Listings
              </button>
              <button
                type="button"
                onClick={() => scrollTo('enquiries')}
                className={`rounded-sm px-3 py-1.5 font-body text-label-lg cursor-pointer ${
                  activeTab === 'enquiries'
                    ? 'bg-light-surface-container text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                Enquiries
              </button>
              <button
                type="button"
                onClick={() => navigate('housing')}
                className="rounded-sm px-3 py-1.5 font-body text-label-lg text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                Public View
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3">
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
              <span className="font-body text-label-md">Verified Owner</span>
            </span>

            <div className="flex items-center gap-2 pl-2 border-l border-light-outline-variant">
              <SafeImage
                src={STITCH_IMAGES.avatarStudent4}
                alt="Sunita Kulkarni"
                className="h-8 w-8 rounded-full object-cover border border-light-outline-variant"
              />
              <span className="hidden sm:inline font-body text-label-md text-light-on-surface">
                Sunita K.
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-6 py-8 flex flex-col gap-8">
        {/* Page Header & Primary CTA */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              Owner Dashboard
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Manage verified hostel, PG, and flat listings and respond to student enquiries.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-light-primary px-4 py-2.5 text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_home
            </span>
            <span>Add new listing</span>
          </button>
        </div>

        {/* Glanceable Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Active verified listings
            </span>
            <span className="font-mono text-headline-lg text-light-on-surface tabular-nums">
              {verifiedCount + 1}
            </span>
            <span className="font-body text-label-md text-light-secondary">
              {pendingCount} pending admin check
            </span>
          </article>
          <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Open student enquiries
            </span>
            <span className="font-mono text-headline-lg text-light-primary tabular-nums">
              {ownerEnquiries.length + 3}
            </span>
            <span className="font-body text-label-md text-light-on-surface-variant">
              All from Level 1+ students
            </span>
          </article>
          <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Average resident rating
            </span>
            <span className="font-mono text-headline-lg text-light-secondary tabular-nums">
              4.7 / 5
            </span>
            <span className="font-body text-label-md text-light-on-surface-variant">
              Across 27 verified reviews
            </span>
          </article>
        </div>

        {/* Listings & Enquiries Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section
            id="listings"
            className="lg:col-span-7 rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
          >
            <div className="border-b border-light-outline-variant px-5 py-4 flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Your properties
              </h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {ownerListings.length + 1} total
              </span>
            </div>

            <div className="divide-y divide-light-outline-variant">
              {ownerListings.map((item) => (
                <div
                  key={item.id}
                  className="p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="h-16 w-20 rounded-sm object-cover border border-light-outline-variant shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-body text-title-md text-light-on-surface truncate">
                        {item.title}
                      </h3>
                      <p className="font-body text-label-md text-light-on-surface-variant tabular-nums">
                        {item.roomSummary} · ₹{item.rentMonthly.toLocaleString('en-IN')}/mo ·{' '}
                        {item.bedsAvailable} beds available
                      </p>
                      <span
                        className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 font-body text-label-sm ${
                          item.status === 'Owner-Verified'
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-surface-variant text-light-primary'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 font-body text-label-md text-light-on-surface hover:bg-light-surface-container shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section
            id="enquiries"
            className="lg:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col gap-4"
          >
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Recent student enquiries
            </h2>

            {ownerEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-title-md text-light-on-surface">
                    {enq.studentName}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-light-secondary-container px-2 py-0.5 font-body text-label-sm text-light-on-secondary-container">
                    Level {enq.trustLevel}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  &ldquo;{enq.message}&rdquo;
                </p>
                <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveConversationId(enq.conversationId);
                      navigate('chat');
                    }}
                    className="flex-1 inline-flex items-center justify-center rounded-sm bg-light-primary px-3 py-2 text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    Reply in chat
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleEnquiryScheduled(enq.id)}
                    className={`rounded-sm border px-3 py-2 font-body text-label-lg transition-colors cursor-pointer ${
                      enq.scheduled
                        ? 'border-light-secondary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {enq.scheduled ? 'Visit scheduled' : 'Mark scheduled'}
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
        <div className="mx-auto flex max-w-[1280px] flex-col sm:flex-row items-center justify-between gap-4 px-6 py-5">
          <p className="font-body text-label-md text-light-on-surface-variant">
            Campus Connect · Owner Portal
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Zero brokerage · Direct student enquiries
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
              onClick={() => navigate('admin')}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Admin Console
            </button>
          </div>
        </div>
      </footer>

      {/* Add New Listing Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 px-4 py-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-light-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Add new property listing
                </h2>
                <p className="font-body text-label-md text-light-on-surface-variant">
                  New listings enter Admin Review Queue for deed verification before going live.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Property name
                </span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Sahyadri Scholars PG"
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">Type</span>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as HousingType)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="PG">PG</option>
                  <option value="Hostel">Hostel</option>
                  <option value="Flat">Flat</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Room format
                </span>
                <input
                  type="text"
                  value={newRoomSummary}
                  onChange={(e) => setNewRoomSummary(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Monthly rent (₹)
                </span>
                <input
                  type="number"
                  value={newRent}
                  onChange={(e) => setNewRent(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Deposit (₹)
                </span>
                <input
                  type="number"
                  value={newDeposit}
                  onChange={(e) => setNewDeposit(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Beds available
                </span>
                <input
                  type="number"
                  min={1}
                  value={newBeds}
                  onChange={(e) => setNewBeds(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Distance from campus
                </span>
                <input
                  type="text"
                  value={newDistance}
                  onChange={(e) => setNewDistance(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Locality
                </span>
                <input
                  type="text"
                  value={newLocality}
                  onChange={(e) => setNewLocality(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Description
                </span>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <div className="sm:col-span-2 flex justify-end gap-2.5 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-sm border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-sm bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary hover:bg-light-primary-container cursor-pointer"
                >
                  Submit for verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Listing Modal */}
      {editingListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 px-4 py-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-5">
            <div className="flex items-start justify-between border-b border-light-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Edit {editingListing.title}
                </h2>
                <p className="font-body text-label-md text-light-on-surface-variant">
                  Updates sync immediately to verified public housing search.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingListing(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Room format
                </span>
                <input
                  type="text"
                  value={editSummary}
                  onChange={(e) => setEditSummary(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Monthly rent (₹)
                </span>
                <input
                  type="number"
                  value={editRent}
                  onChange={(e) => setEditRent(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Beds available
                </span>
                <input
                  type="number"
                  min={0}
                  value={editBeds}
                  onChange={(e) => setEditBeds(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setEditingListing(null)}
                  className="rounded-sm border border-light-outline-variant px-4 py-2 font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-sm bg-light-primary px-4 py-2 font-body text-label-lg text-light-on-primary hover:bg-light-primary-container cursor-pointer"
                >
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

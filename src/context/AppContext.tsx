import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_AUDIT_LOG,
  INITIAL_CANDIDATES,
  INITIAL_CONVERSATIONS,
  INITIAL_LISTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OWNER_ENQUIRIES,
  INITIAL_REPORTS,
  INITIAL_REVIEW_QUEUE,
  INITIAL_USER_PROFILE,
  STITCH_IMAGES,
} from '../data/initialData';
import {
  AppNotification,
  AuditLogEntry,
  ComputedMatch,
  Conversation,
  HousingListing,
  HousingType,
  ModerationReport,
  OwnerEnquiry,
  ReviewQueueItem,
  RoommateCandidate,
  ScreenId,
  StudentProfile,
} from '../types';

function formatNowTimestamp(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function formatShortTime(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function computeDeterministicMatch(
  candidate: RoommateCandidate,
  user: StudentProfile
): ComputedMatch {
  const isDefaultUser =
    user.city.trim().toLowerCase() === 'pune' &&
    user.campus.toLowerCase().includes('vit') &&
    user.batch.toLowerCase().includes('mca') &&
    user.budgetMonthly === 10000 &&
    user.sleepSchedule.startsWith('Early riser') &&
    user.dietSmoking.startsWith('Vegetarian');

  if (isDefaultUser) {
    const b = candidate.baseBreakdown;
    return {
      ...candidate,
      breakdown: b,
      score: b.cityCampus + b.branchBatch + b.budgetFit + b.lifestyle,
    };
  }

  // Deterministic recalculation whenever user edits preferences
  let cityCampus = 10;
  if (user.city.trim().toLowerCase() === candidate.city.toLowerCase()) {
    cityCampus = user.campus.toLowerCase().includes(candidate.college.split(' ')[0].toLowerCase())
      ? 30
      : 24;
  }

  let branchBatch = 10;
  const userBranchNorm = user.batch.toLowerCase();
  if (userBranchNorm.includes(candidate.branch.toLowerCase())) {
    branchBatch = 20;
  } else if (userBranchNorm.includes('2026')) {
    branchBatch = 15;
  }

  const diff = Math.abs(user.budgetMonthly - candidate.budgetMonthly);
  const budgetFit = Math.max(8, Math.min(25, Math.round(25 - diff / 250)));

  let lifestyle = 12;
  const userEarly = user.sleepSchedule.startsWith('Early');
  const userNight = user.sleepSchedule.startsWith('Night');
  if (
    (userEarly && candidate.sleepType === 'early') ||
    (userNight && candidate.sleepType === 'night') ||
    user.sleepSchedule === 'Flexible'
  ) {
    lifestyle += 8;
  }
  if (
    user.dietSmoking === 'No preference' ||
    (user.dietSmoking.includes('Vegetarian') && candidate.isVegetarian && candidate.isNonSmoker) ||
    (user.dietSmoking.includes('Non-smoker') && candidate.isNonSmoker)
  ) {
    lifestyle += 5;
  }
  lifestyle = Math.min(25, lifestyle);

  return {
    ...candidate,
    breakdown: {
      cityCampus,
      branchBatch,
      budgetFit,
      lifestyle,
    },
    score: cityCampus + branchBatch + budgetFit + lifestyle,
  };
}

interface AppContextValue {
  screen: ScreenId;
  navigate: (screen: ScreenId) => void;
  user: StudentProfile;
  updateUserProfile: (patch: Partial<StudentProfile>) => void;
  completeLevel3Verification: (email: string) => void;
  uploadVerificationDocument: (fileName: string, sizeLabel: string) => void;

  matches: ComputedMatch[];
  selectedMatchId: string;
  setSelectedMatchId: (id: string) => void;
  sentRequests: Record<string, boolean>;
  sendRoommateRequest: (candidateId: string) => void;

  listings: HousingListing[];
  selectedListingId: string;
  setSelectedListingId: (id: string) => void;
  savedListingIds: Record<string, boolean>;
  toggleSaveListing: (id: string) => void;
  enquiredListingIds: Record<string, boolean>;
  sendHousingEnquiry: (listingId: string) => void;
  addOwnerListing: (input: {
    title: string;
    type: HousingType;
    rentMonthly: number;
    deposit: number;
    distance: string;
    locality: string;
    roomSummary: string;
    bedsAvailable: number;
    description: string;
  }) => void;
  updateOwnerListing: (id: string, patch: Partial<HousingListing>) => void;

  conversations: Conversation[];
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  openChatWithPerson: (person: {
    id: string;
    name: string;
    meta: string;
    trustBadge: string;
    avatar: string;
    contextBanner: string;
  }) => void;
  sendChatMessage: (conversationId: string, text: string) => void;
  blockedIds: Record<string, boolean>;
  toggleBlockUser: (conversationId: string, blocked: boolean) => void;

  ownerEnquiries: OwnerEnquiry[];
  toggleEnquiryScheduled: (enquiryId: string) => void;

  reviewQueue: ReviewQueueItem[];
  reports: ModerationReport[];
  auditLog: AuditLogEntry[];
  logAdminDocView: (item: ReviewQueueItem) => void;
  resolveReviewItem: (
    itemId: string,
    status: ReviewQueueItem['status'],
    decision: string,
    reason: string,
    tone: AuditLogEntry['decisionTone']
  ) => void;
  resolveReport: (
    reportId: string,
    status: ModerationReport['status'],
    decision: string,
    reason: string
  ) => void;
  submitUserReport: (targetName: string, targetId: string, reason: string) => void;

  notifications: AppNotification[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>('landing');
  const [user, setUser] = useState<StudentProfile>(INITIAL_USER_PROFILE);

  const [candidates] = useState<RoommateCandidate[]>(INITIAL_CANDIDATES);
  const [selectedMatchId, setSelectedMatchId] = useState<string>('aarav');
  const [sentRequests, setSentRequests] = useState<Record<string, boolean>>({});

  const [listings, setListings] = useState<HousingListing[]>(INITIAL_LISTINGS);
  const [selectedListingId, setSelectedListingId] = useState<string>('LST-108');
  const [savedListingIds, setSavedListingIds] = useState<Record<string, boolean>>({});
  const [enquiredListingIds, setEnquiredListingIds] = useState<Record<string, boolean>>({});

  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeConversationId, setActiveConversationId] = useState<string>('aarav');
  const [blockedIds, setBlockedIds] = useState<Record<string, boolean>>({});

  const [ownerEnquiries, setOwnerEnquiries] = useState<OwnerEnquiry[]>(INITIAL_OWNER_ENQUIRIES);

  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>(INITIAL_REVIEW_QUEUE);
  const [reports, setReports] = useState<ModerationReport[]>(INITIAL_REPORTS);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG);

  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const navigate = (next: ScreenId) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const matches = useMemo(() => {
    return candidates
      .map((c) => computeDeterministicMatch(c, user))
      .sort((a, b) => b.score - a.score);
  }, [candidates, user]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const updateUserProfile = (patch: Partial<StudentProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...patch };
      if (patch.name) {
        const parts = patch.name.trim().split(/\s+/);
        updated.shortName =
          parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0] || prev.shortName;
      }
      return updated;
    });
  };

  const completeLevel3Verification = (email: string) => {
    setUser((prev) => ({
      ...prev,
      collegeEmail: email,
      trustLevel: 3,
    }));
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: 'Level 3 Verified Student unlocked',
        subtitle: `Verified ${email} via 5-minute college OTP`,
        time: 'Just now',
        read: false,
        targetScreen: 'verification',
      },
      ...prev,
    ]);
  };

  const uploadVerificationDocument = (fileName: string, sizeLabel: string) => {
    setUser((prev) => ({
      ...prev,
      admissionDocName: fileName,
      admissionDocMeta: `${sizeLabel} · Uploaded just now`,
    }));
    const newItem: ReviewQueueItem = {
      id: `rev-${Date.now()}`,
      kind: 'document',
      title: `${user.name} · Updated Admission Document`,
      badgeText: fileName,
      badgeVariant: 'neutral',
      subtitle: 'Submitted just now · Signed URL access logged',
      targetId: `${user.id} (${user.shortName})`,
      docPreviewTitle: `Uploaded Student Verification Document — ${fileName}`,
      docPreviewDetails: `Student: ${user.name} (${user.campus}) · File: ${fileName} (${sizeLabel}) · Stored encrypted in private object storage.`,
      status: 'pending',
    };
    setReviewQueue((prev) => [newItem, ...prev]);
  };

  const sendRoommateRequest = (candidateId: string) => {
    setSentRequests((prev) => ({ ...prev, [candidateId]: true }));
  };

  const toggleSaveListing = (id: string) => {
    setSavedListingIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const sendHousingEnquiry = (listingId: string) => {
    const listing = listings.find((l) => l.id === listingId);
    if (!listing) return;
    setEnquiredListingIds((prev) => ({ ...prev, [listingId]: true }));
    const newEnquiry: OwnerEnquiry = {
      id: `enq-${Date.now()}`,
      studentName: user.name,
      trustLevel: user.trustLevel,
      listingTitle: listing.title,
      message: `Interested in ${listing.title} (${listing.roomSummary}, ₹${listing.rentMonthly.toLocaleString('en-IN')}/mo). Would like to schedule a visit before ${user.moveInTarget}.`,
      scheduled: false,
      conversationId: 'sunita-owner',
    };
    setOwnerEnquiries((prev) => [newEnquiry, ...prev]);
  };

  const addOwnerListing: AppContextValue['addOwnerListing'] = (input) => {
    const newId = `LST-${Math.floor(130 + Math.random() * 800)}`;
    const imageMap: Record<HousingType, string> = {
      PG: STITCH_IMAGES.housingPgRoom,
      Hostel: STITCH_IMAGES.housingHostelExterior,
      Flat: STITCH_IMAGES.housingFlatLiving,
    };
    const newListing: HousingListing = {
      id: newId,
      title: input.title,
      type: input.type,
      rentMonthly: input.rentMonthly,
      deposit: input.deposit,
      distance: input.distance,
      locality: input.locality,
      roomSummary: input.roomSummary,
      bedsAvailable: input.bedsAvailable,
      ownerName: 'Sunita Kulkarni',
      ownerVerified: true,
      status: 'Pending Verification',
      rating: 4.8,
      reviewCount: 1,
      description: input.description,
      image: imageMap[input.type],
      amenities: [
        { icon: 'wifi', label: '100 Mbps Wi-Fi' },
        { icon: 'shield', label: 'Verified Owner' },
        { icon: 'desk', label: 'Study Desks' },
      ],
      featuredReview: {
        quote: 'Newly submitted owner-verified property awaiting moderator badge.',
        author: 'Campus Connect Moderation',
        rating: '4.8 / 5.0',
      },
      isOwnedByCurrentOwner: true,
    };
    setListings((prev) => [newListing, ...prev]);

    const reviewItem: ReviewQueueItem = {
      id: `rev-${Date.now()}`,
      kind: 'listing',
      title: `${input.title} · Owner Listing Verification`,
      badgeText: `${newId} · ${input.type}`,
      badgeVariant: 'primary',
      subtitle: 'Submitted by Sunita Kulkarni · Deed & utility proof attached',
      targetId: `${newId} (${input.title})`,
      docPreviewTitle: `Property Ownership Proof — ${input.title}`,
      docPreviewDetails: `Owner: Sunita Kulkarni (Verified) · Type: ${input.type} · Rent: ₹${input.rentMonthly.toLocaleString('en-IN')}/mo · Locality: ${input.locality}.`,
      status: 'pending',
      relatedListingId: newId,
    };
    setReviewQueue((prev) => [reviewItem, ...prev]);
  };

  const updateOwnerListing = (id: string, patch: Partial<HousingListing>) => {
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const openChatWithPerson: AppContextValue['openChatWithPerson'] = (person) => {
    setConversations((prev) => {
      const existing = prev.find((c) => c.id === person.id);
      if (existing) return prev;
      const newConvo: Conversation = {
        id: person.id,
        participantName: person.name,
        displayName: person.name,
        meta: person.meta,
        headerMeta: `${person.meta} · Online`,
        trustBadge: person.trustBadge,
        avatar: person.avatar,
        contextBanner: person.contextBanner,
        lastTime: 'Just now',
        messages: [],
      };
      return [newConvo, ...prev];
    });
    setActiveConversationId(person.id);
    navigate('chat');
  };

  const sendChatMessage = (conversationId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed || blockedIds[conversationId]) return;
    const nowLabel = formatShortTime();
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== conversationId) return c;
        return {
          ...c,
          lastTime: nowLabel,
          messages: [
            ...c.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'me',
              text: trimmed,
              timestamp: nowLabel,
              status: 'Delivered',
            },
          ],
        };
      })
    );
  };

  const toggleBlockUser = (conversationId: string, blocked: boolean) => {
    setBlockedIds((prev) => ({ ...prev, [conversationId]: blocked }));
  };

  const toggleEnquiryScheduled = (enquiryId: string) => {
    setOwnerEnquiries((prev) =>
      prev.map((e) => (e.id === enquiryId ? { ...e, scheduled: !e.scheduled } : e))
    );
  };

  const appendAudit = (
    target: string,
    decision: string,
    reason: string,
    decisionTone: AuditLogEntry['decisionTone']
  ) => {
    setAuditLog((prev) => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatNowTimestamp(),
        adminId: 'ADM-04',
        target,
        decision,
        decisionTone,
        reason,
      },
      ...prev,
    ]);
  };

  const logAdminDocView = (item: ReviewQueueItem) => {
    appendAudit(
      item.targetId,
      'View Document',
      `Signed URL opened (${item.badgeText})`,
      'neutral'
    );
  };

  const resolveReviewItem: AppContextValue['resolveReviewItem'] = (
    itemId,
    status,
    decision,
    reason,
    tone
  ) => {
    const targetItem = reviewQueue.find((i) => i.id === itemId);
    if (!targetItem) return;

    setReviewQueue((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, status, resolutionNote: `${decision} · ${reason}` }
          : item
      )
    );

    if (targetItem.relatedListingId && status === 'approved') {
      setListings((prev) =>
        prev.map((l) =>
          l.id === targetItem.relatedListingId
            ? { ...l, status: 'Owner-Verified', ownerVerified: true }
            : l
        )
      );
    }

    appendAudit(targetItem.targetId, decision, reason, tone);
  };

  const resolveReport: AppContextValue['resolveReport'] = (
    reportId,
    status,
    decision,
    reason
  ) => {
    const rep = reports.find((r) => r.id === reportId);
    if (!rep) return;
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status } : r))
    );
    appendAudit(
      rep.accountId,
      decision,
      reason,
      status === 'Banned' ? 'error' : 'secondary'
    );
  };

  const submitUserReport = (targetName: string, targetId: string, reason: string) => {
    const newReport: ModerationReport = {
      id: `rep-${Date.now()}`,
      accountId: targetId.toUpperCase(),
      accountLabel: `${targetName} (#${targetId.toUpperCase()})`,
      status: 'Under Review',
      summary: `Student report filed by ${user.shortName}: "${reason}". Queued for moderator inspection.`,
      reporterCount: 1,
    };
    setReports((prev) => [newReport, ...prev]);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  return (
    <AppContext.Provider
      value={{
        screen,
        navigate,
        user,
        updateUserProfile,
        completeLevel3Verification,
        uploadVerificationDocument,
        matches,
        selectedMatchId,
        setSelectedMatchId,
        sentRequests,
        sendRoommateRequest,
        listings,
        selectedListingId,
        setSelectedListingId,
        savedListingIds,
        toggleSaveListing,
        enquiredListingIds,
        sendHousingEnquiry,
        addOwnerListing,
        updateOwnerListing,
        conversations,
        activeConversationId,
        setActiveConversationId,
        openChatWithPerson,
        sendChatMessage,
        blockedIds,
        toggleBlockUser,
        ownerEnquiries,
        toggleEnquiryScheduled,
        reviewQueue,
        reports,
        auditLog,
        logAdminDocView,
        resolveReviewItem,
        resolveReport,
        submitUserReport,
        notifications,
        unreadCount,
        markAllNotificationsRead,
        markNotificationRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../api/client';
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
  completeLevel3Verification: (email: string, otp?: string) => Promise<void>;
  requestCollegeEmailOtp: (email: string) => Promise<{ devOtp?: string }>;
  uploadVerificationDocument: (fileName: string, sizeLabel: string, file?: File) => Promise<void>;
  requestMobileOtp: (input: {
    mobile: string;
    role: 'student' | 'owner';
    name?: string;
  }) => Promise<{ devOtp?: string; resendCooldownSec: number; resendsRemaining: number }>;
  verifyMobileOtp: (input: {
    mobile: string;
    otp: string;
    role: 'student' | 'owner';
    name?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;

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
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(getStoredToken()));

  const hydrateFromBackend = async (activeTokenPresent: boolean) => {
    try {
      const housingRes = await apiRequest<{
        listings: HousingListing[];
        savedIds: string[];
        enquiredIds: string[];
      }>('/housing');
      if (housingRes.listings?.length) {
        setListings(housingRes.listings);
      }
      if (housingRes.savedIds) {
        setSavedListingIds(
          Object.fromEntries(housingRes.savedIds.map((id) => [id, true]))
        );
      }
      if (housingRes.enquiredIds) {
        setEnquiredListingIds(
          Object.fromEntries(housingRes.enquiredIds.map((id) => [id, true]))
        );
      }
    } catch {
      // Backend offline fallback: keep local seeded state
    }

    if (!activeTokenPresent) return;

    try {
      const meRes = await apiRequest<{ user: StudentProfile & { role?: string } }>('/auth/me');
      setUser(meRes.user);
      setIsAuthenticated(true);

      const notifRes = await apiRequest<{ notifications: AppNotification[] }>('/notifications');
      setNotifications(notifRes.notifications);

      if (meRes.user.role === 'student' || meRes.user.role === 'admin') {
        const convoRes = await apiRequest<{
          conversations: Conversation[];
          blockedIds: Record<string, boolean>;
        }>('/conversations');
        setConversations(convoRes.conversations);
        setBlockedIds(convoRes.blockedIds || {});
        if (convoRes.conversations[0]) {
          setActiveConversationId(convoRes.conversations[0].id);
        }
      }

      if (meRes.user.role === 'student' && meRes.user.trustLevel >= 2) {
        const matchRes = await apiRequest<{ sentRequestIds: string[] }>('/matches');
        setSentRequests(
          Object.fromEntries((matchRes.sentRequestIds || []).map((id) => [id, true]))
        );
      }

      if (meRes.user.role === 'owner') {
        const ownerRes = await apiRequest<{
          listings: HousingListing[];
          enquiries: OwnerEnquiry[];
        }>('/owner/dashboard');
        setListings((prev) => {
          const otherListings = prev.filter((l) => !l.isOwnedByCurrentOwner);
          return [...ownerRes.listings, ...otherListings];
        });
        setOwnerEnquiries(ownerRes.enquiries);
      }

      if (meRes.user.role === 'admin') {
        const adminRes = await apiRequest<{
          reviewQueue: ReviewQueueItem[];
          reports: ModerationReport[];
          auditLog: AuditLogEntry[];
        }>('/admin/overview');
        setReviewQueue(adminRes.reviewQueue);
        setReports(adminRes.reports);
        setAuditLog(adminRes.auditLog);
      }
    } catch {
      setStoredToken(null);
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    void hydrateFromBackend(Boolean(getStoredToken()));
  }, []);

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

  const requestMobileOtp: AppContextValue['requestMobileOtp'] = async (input) => {
    return apiRequest('/auth/otp/request', {
      method: 'POST',
      body: input,
    });
  };

  const verifyMobileOtp: AppContextValue['verifyMobileOtp'] = async (input) => {
    const res = await apiRequest<{ token: string; user: StudentProfile }>('/auth/otp/verify', {
      method: 'POST',
      body: input,
    });
    setStoredToken(res.token);
    setUser(res.user);
    setIsAuthenticated(true);
    await hydrateFromBackend(true);
  };

  const logout = async () => {
    if (getStoredToken()) {
      await apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    }
    setStoredToken(null);
    setIsAuthenticated(false);
  };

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
    if (getStoredToken()) {
      void apiRequest<{ profile: StudentProfile }>('/profile', {
        method: 'PATCH',
        body: patch,
      })
        .then((res) => setUser(res.profile))
        .catch(() => {});
    }
  };

  const requestCollegeEmailOtp = async (email: string) => {
    if (!getStoredToken()) {
      return { devOtp: '739204' };
    }
    return apiRequest<{ devOtp?: string }>('/verification/college-email/otp', {
      method: 'POST',
      body: { collegeEmail: email },
    });
  };

  const completeLevel3Verification = async (email: string, otp?: string) => {
    if (getStoredToken() && otp) {
      const res = await apiRequest<{ profile: StudentProfile; notification: AppNotification }>(
        '/verification/college-email/verify',
        {
          method: 'POST',
          body: { collegeEmail: email, otp },
        }
      );
      setUser(res.profile);
      setNotifications((prev) => [res.notification, ...prev]);
      return;
    }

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

  const uploadVerificationDocument = async (
    fileName: string,
    sizeLabel: string,
    file?: File
  ) => {
    if (getStoredToken() && file) {
      const formData = new FormData();
      formData.append('kind', 'admission_proof');
      formData.append('file', file);
      const res = await apiRequest<{
        profile: StudentProfile;
        reviewItem: ReviewQueueItem | null;
      }>('/verification/documents', {
        method: 'POST',
        formData,
      });
      setUser(res.profile);
      if (res.reviewItem) {
        setReviewQueue((prev) => [res.reviewItem!, ...prev]);
      }
      return;
    }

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
    if (getStoredToken()) {
      void apiRequest(`/matches/${candidateId}/request`, { method: 'POST' }).catch(() => {});
    }
  };

  const toggleSaveListing = (id: string) => {
    setSavedListingIds((prev) => ({ ...prev, [id]: !prev[id] }));
    if (getStoredToken()) {
      void apiRequest(`/housing/${id}/save`, { method: 'POST' }).catch(() => {});
    }
  };

  const sendHousingEnquiry = (listingId: string) => {
    const listing = listings.find((l) => l.id === listingId);
    if (!listing) return;
    setEnquiredListingIds((prev) => ({ ...prev, [listingId]: true }));
    if (getStoredToken()) {
      void apiRequest<{ enquiry: OwnerEnquiry }>(`/housing/${listingId}/enquire`, {
        method: 'POST',
      })
        .then((res) => setOwnerEnquiries((prev) => [res.enquiry, ...prev]))
        .catch(() => {});
      return;
    }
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
    if (getStoredToken()) {
      void apiRequest<{ listing: HousingListing; reviewItem: ReviewQueueItem }>(
        '/owner/listings',
        {
          method: 'POST',
          body: input,
        }
      )
        .then((res) => {
          setListings((prev) => [res.listing, ...prev]);
          setReviewQueue((prev) => [res.reviewItem, ...prev]);
        })
        .catch(() => {});
      return;
    }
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
    if (getStoredToken()) {
      void apiRequest(`/owner/listings/${id}`, {
        method: 'PATCH',
        body: patch,
      }).catch(() => {});
    }
  };

  const openChatWithPerson: AppContextValue['openChatWithPerson'] = (person) => {
    if (getStoredToken()) {
      void apiRequest<{ conversation: Conversation }>('/conversations', {
        method: 'POST',
        body: {
          participantId: person.id,
          contextBanner: person.contextBanner,
        },
      })
        .then((res) => {
          setConversations((prev) => {
            const exists = prev.some((c) => c.id === res.conversation.id);
            return exists ? prev : [res.conversation, ...prev];
          });
          setActiveConversationId(res.conversation.id);
          navigate('chat');
        })
        .catch(() => {});
      return;
    }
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
    if (getStoredToken()) {
      void apiRequest<{
        message: Conversation['messages'][number];
        lastTime: string;
      }>(`/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: { text: trimmed },
      })
        .then((res) => {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === conversationId
                ? { ...c, lastTime: res.lastTime, messages: [...c.messages, res.message] }
                : c
            )
          );
        })
        .catch(() => {});
      return;
    }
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
    if (getStoredToken()) {
      void apiRequest(`/conversations/${conversationId}/block`, {
        method: 'PATCH',
        body: { blocked },
      }).catch(() => {});
    }
  };

  const toggleEnquiryScheduled = (enquiryId: string) => {
    setOwnerEnquiries((prev) =>
      prev.map((e) => (e.id === enquiryId ? { ...e, scheduled: !e.scheduled } : e))
    );
    if (getStoredToken()) {
      void apiRequest(`/owner/enquiries/${enquiryId}/schedule`, { method: 'PATCH' }).catch(
        () => {}
      );
    }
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
    if (getStoredToken()) {
      void apiRequest<{ auditEntry: AuditLogEntry }>(`/admin/review-queue/${item.id}/view-doc`, {
        method: 'POST',
      })
        .then((res) => setAuditLog((prev) => [res.auditEntry, ...prev]))
        .catch(() => {});
      return;
    }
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

    if (getStoredToken()) {
      void apiRequest<{ item: ReviewQueueItem; auditEntry: AuditLogEntry }>(
        `/admin/review-queue/${itemId}/resolve`,
        {
          method: 'POST',
          body: { status, decision, reason, tone },
        }
      )
        .then((res) => {
          setReviewQueue((prev) => prev.map((i) => (i.id === itemId ? res.item : i)));
          setAuditLog((prev) => [res.auditEntry, ...prev]);
        })
        .catch(() => {});
      return;
    }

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
    if (getStoredToken()) {
      void apiRequest<{ report: ModerationReport; auditEntry: AuditLogEntry }>(
        `/admin/reports/${reportId}/resolve`,
        {
          method: 'POST',
          body: { status, decision, reason },
        }
      )
        .then((res) => {
          setReports((prev) => prev.map((r) => (r.id === reportId ? res.report : r)));
          setAuditLog((prev) => [res.auditEntry, ...prev]);
        })
        .catch(() => {});
      return;
    }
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
    if (getStoredToken()) {
      void apiRequest<{ report: ModerationReport }>('/reports', {
        method: 'POST',
        body: { targetId, targetName, reason, alsoBlock: false },
      })
        .then((res) => setReports((prev) => [res.report, ...prev]))
        .catch(() => {});
      return;
    }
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
    if (getStoredToken()) {
      void apiRequest('/notifications/read-all', { method: 'PATCH' }).catch(() => {});
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    if (getStoredToken()) {
      void apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }).catch(() => {});
    }
  };

  return (
    <AppContext.Provider
      value={{
        screen,
        navigate,
        user,
        updateUserProfile,
        completeLevel3Verification,
        requestCollegeEmailOtp,
        uploadVerificationDocument,
        requestMobileOtp,
        verifyMobileOtp,
        logout,
        isAuthenticated,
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

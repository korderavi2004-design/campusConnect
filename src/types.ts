export type ScreenId =
  | 'landing'
  | 'signup'
  | 'matches'
  | 'housing'
  | 'verification'
  | 'classmates'
  | 'chat'
  | 'profile'
  | 'owner'
  | 'admin';

export type TrustLevel = 1 | 2 | 3;

export interface StudentProfile {
  id: string;
  name: string;
  shortName: string;
  college: string;
  campus: string;
  city: string;
  branch: string;
  batch: string;
  hometown: string;
  moveInTarget: string;
  mobileMasked: string;
  trustLevel: TrustLevel;
  budgetMonthly: number;
  sleepSchedule: 'Early riser (6 AM – 10:30 PM)' | 'Flexible' | 'Night owl (After midnight)';
  dietSmoking: 'Vegetarian · Non-smoker' | 'Any diet · Non-smoker' | 'No preference';
  bio: string;
  avatar: string;
  collegeEmail: string;
  admissionDocName: string;
  admissionDocMeta: string;
}

export interface RoommateCandidate {
  id: string;
  name: string;
  college: string;
  campus: string;
  city: string;
  branch: string;
  batch: string;
  hometown: string;
  budgetMonthly: number;
  trustLevel: TrustLevel;
  avatar: string;
  shortBio: string;
  fullBio: string;
  classmateBio: string;
  sleepType: 'early' | 'flexible' | 'night';
  isVegetarian: boolean;
  isNonSmoker: boolean;
  tags: string[];
  baseBreakdown: {
    cityCampus: number;
    branchBatch: number;
    budgetFit: number;
    lifestyle: number;
  };
}

export interface ComputedMatch extends RoommateCandidate {
  score: number;
  breakdown: {
    cityCampus: number;
    branchBatch: number;
    budgetFit: number;
    lifestyle: number;
  };
}

export type HousingType = 'PG' | 'Hostel' | 'Flat';

export interface HousingAmenity {
  icon: string;
  label: string;
}

export interface HousingListing {
  id: string;
  title: string;
  type: HousingType;
  rentMonthly: number;
  deposit: number;
  distance: string;
  locality: string;
  roomSummary: string;
  bedsAvailable: number;
  ownerName: string;
  ownerVerified: boolean;
  status: 'Owner-Verified' | 'Pending Verification';
  rating: number;
  reviewCount: number;
  description: string;
  image: string;
  amenities: HousingAmenity[];
  featuredReview: {
    quote: string;
    author: string;
    rating: string;
  };
  isOwnedByCurrentOwner?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
  status?: string;
}

export interface Conversation {
  id: string;
  participantName: string;
  displayName: string;
  meta: string;
  headerMeta: string;
  trustBadge: string;
  avatar: string;
  contextBanner: string;
  lastTime: string;
  messages: ChatMessage[];
}

export interface OwnerEnquiry {
  id: string;
  studentName: string;
  trustLevel: TrustLevel;
  listingTitle: string;
  message: string;
  scheduled: boolean;
  conversationId: string;
}

export interface ReviewQueueItem {
  id: string;
  kind: 'document' | 'duplicate_id' | 'listing';
  title: string;
  badgeText: string;
  badgeVariant: 'neutral' | 'error' | 'primary';
  subtitle: string;
  targetId: string;
  docPreviewTitle: string;
  docPreviewDetails: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended' | 'cleared';
  resolutionNote?: string;
  relatedListingId?: string;
}

export interface ModerationReport {
  id: string;
  accountId: string;
  accountLabel: string;
  status: 'Auto-Suspended' | 'Banned' | 'Reinstated' | 'Under Review';
  summary: string;
  reporterCount: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  adminId: string;
  target: string;
  decision: string;
  decisionTone: 'secondary' | 'error' | 'neutral';
  reason: string;
}

export interface AppNotification {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  read: boolean;
  targetScreen: ScreenId;
}

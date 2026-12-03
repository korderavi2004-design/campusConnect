import {
  AppNotification,
  AuditLogEntry,
  Conversation,
  HousingListing,
  ModerationReport,
  OwnerEnquiry,
  ReviewQueueItem,
  RoommateCandidate,
  StudentProfile,
} from '../types';

export const STITCH_IMAGES = {
  heroCampusStudents:
    'https://lh3.googleusercontent.com/aida/ALJJyrAbgZ3ThNUW3GUOxYyzFFNi3Ytwp0VfwR1eAQiEop8KJjFC3GuzxVHs_cs1aK1Fkm3S3U7iDIYRO65lnX2WxyNGx13PfvF3-55PhTsqYC38364oQS125FKFhHcej2Bsxxicz6BFCnUT4DZvGXqDjQSxxa9__dgbFR3BnAK2ysUp-V-iTP2PL5F81Due9whBPFhuCq3_XyPdu9cJIVCDwnSpn3za1J85AjXwAKRc252VcximEUI1Br5yp8qjl9Pz',
  avatarStudent1:
    'https://lh3.googleusercontent.com/aida/ALJJyrBP_lHtAqEHTKACCCzwpiWx4x9Kn5l7jQjUW4_QVuknWRsNaj9wH2E6_8C_nzHQMUP4Nk2FiI-tQ-PuP3hOEA7MVLJXr79hOhH6vgpI6DT5osagIfF7wGE-pIKwdZNX17oQktR9yExdHO4yv7-aQFPKdLDJzwdJybjNpqESJ9k5tLkmzjgCdz9Io114EHmOnUpmRFzf7VTfM8zT9QwSg0sG8dgIL0EPujlPbyJ4Nl5nzya0bj4daoE1v5U',
  avatarStudent2:
    'https://lh3.googleusercontent.com/aida/ALJJyrCqF8cxyFy4iLOj291Ms_y8kOYWetSzZRpts_tB5XUY4l5sJfmzhFui_sLb7QuFMqhqOnVsYMdFEZDK2Gs_MzzbF5uWGpdIXAIEsNmels1xdCEg5TKDqlvRkkzuzT-_BeCuMoj-VAyWyrKTYQ5TDTfpjYx1WB5LlKjhcwKf8Gsxm22DodKY_p8QXvujOoDmf7ebpte4aAo1UhJcXj3p6Ox9kInILEbRNcaYLzX0PdWw3bIRS1aj4tsDQ18',
  avatarStudent3:
    'https://lh3.googleusercontent.com/aida/ALJJyrDVEo36c9kdGO9ZLrK-gltSr9Xee8Z9Os5DnsuUmJM5ESU8W76Xfy6zn-5FWXYf7YA0WXVT5UC08Uhx75wn5sXnksGdAB1tR-1K11Ky8S3DUDxNBIILky8LP2hz2a9T4VWYhVCfmE07rIf0CltnYt8Bf9jzB7mj3lEx4yS7rGsrBqoIy8y5VTm8x3AT0H-pTBQ4Vlo48bYFO29Rxmq9Y8zkCtpUUNbKROFxXBwjF7dnhA0PwVWlfpSxOA',
  avatarStudent4:
    'https://lh3.googleusercontent.com/aida/ALJJyrAeZAKH5-1bU5Yor0jK5D57xSCGP2L2c0GnY8tN1V6aHD_X3RDtZAdPaIRfuJS9-mQwFod-kQQiEm1camDcQokii9-0yWj6EwKG9SMhfpgsIJhc58wdc8TMP8beaNUUhK3eTKgGkyfXiEKixko-0_7cU4t6O7vmsVOdUOEMrVkznwPcvQ3uEjdoqBX_RfKiz5iEytdsnvI84xuobHAs-5ruH3GFWmjRY9ou8O5XE1zuhb_fhnrYfiS8JsY',
  housingPgRoom:
    'https://lh3.googleusercontent.com/aida/ALJJyrDT1IA6KWwSvgqoZcDwuJ5U33mO_t3L-lnwEc3AO5EMuTgw_Pp-RzThz7DQeVXZnx_cvSPVDUKBvK-imBk1WSdgZO05UaNCnGjQYbabNK4oa8_KYvnOmS05x1SArlSNY-J1u2dXiPVrnlr13_65mDdhCj3_hG3SrbKDaH1Fpe-idWNxf07UCN-VnrSp3Tx_1Aa7mosHLNXY3d5JNZOUF18MnjV6ahj0aSxBL_NJBWZpo--ugv4g9aM-fw',
  housingHostelExterior:
    'https://lh3.googleusercontent.com/aida/ALJJyrBa-boURUI8ktb2gQNUi0qKTjE1YnND6CfmQ-uzNGJiowR8INPTsjwaTCo7F_eqLvxhd2M_T1wHUPoolTQksuk4lASWZHQtIdvPznFjh3Q09m6x2ZtF9BXeZAarz_5yt2QDoGT5P6Ho6he3USbDV6XRZIV-6133JompePY6TWXSExQxGL0d2F_fWuf5q5dWVpwQf4iEIxKhrHJQiqZa-bu4gN4IkGMQxbSsLqD8TweUwrB0wiIxKJyVO5ERz0hqcm40',
  housingFlatLiving:
    'https://lh3.googleusercontent.com/aida/ALJJyrBjIt8EIXvcY0-Spbl__wbzbeHyTO6EhUrgOel8NoRzIq1lwtzIwWqo6P9tJV1GsY6FglZfuzxTfMvm6AT_SmVg8QuKzcXrrUOWd1Exk5AtKJZKXEb9cvDTSTbUBvbIaXnJx0TdXXHUfoBH7m9NsBJwOfVwZqq7Ric2eE0EcwEWM5xjkEvfwDDJZulOKYo4KBX--neBaemTFlrqB_Zh0MovPsn37DxiNN0iYH0lj86YCTzoGY1HQai80tDzC0M',
};

export const INITIAL_USER_PROFILE: StudentProfile = {
  id: 'USR-4410',
  name: 'Rohan Deshmukh',
  shortName: 'Rohan D.',
  college: 'VIT Pune',
  campus: 'VIT Pune (Bibwewadi)',
  city: 'Pune',
  branch: 'MCA',
  batch: 'MCA · 2026–2028',
  hometown: 'Nashik, Maharashtra',
  moveInTarget: 'July 10, 2026',
  mobileMasked: '+91 ••••••4812',
  trustLevel: 2,
  budgetMonthly: 10000,
  sleepSchedule: 'Early riser (6 AM – 10:30 PM)',
  dietSmoking: 'Vegetarian · Non-smoker',
  bio: 'Incoming MCA student at VIT Pune. Early riser, tidy, looking for a quiet 2BHK or twin-sharing PG within 1 km of campus.',
  avatar: STITCH_IMAGES.avatarStudent1,
  collegeEmail: 'rohan.deshmukh@vit.edu.in',
  admissionDocName: 'VIT_Admission_2026.pdf',
  admissionDocMeta: '1.8 MB · Verified 2 days ago',
};

export const INITIAL_CANDIDATES: RoommateCandidate[] = [
  {
    id: 'aarav',
    name: 'Aarav Kulkarni',
    college: 'VIT Pune',
    campus: 'Bibwewadi',
    city: 'Pune',
    branch: 'MCA',
    batch: 'MCA 2026',
    hometown: 'Nagpur',
    budgetMonthly: 9000,
    trustLevel: 3,
    avatar: STITCH_IMAGES.avatarStudent1,
    shortBio: 'Prefers quiet study hours and shared 2BHK within 1 km of campus.',
    fullBio:
      'Early riser, non-smoker, prefers quiet study hours after 9 PM. Looking for a twin-sharing PG or 2BHK near Bibwewadi.',
    classmateBio: 'Interested in backend systems, open-source tooling, and badminton on weekends.',
    sleepType: 'early',
    isVegetarian: true,
    isNonSmoker: true,
    tags: ['Early riser', 'Non-smoker'],
    baseBreakdown: {
      cityCampus: 30,
      branchBatch: 20,
      budgetFit: 24,
      lifestyle: 20,
    },
  },
  {
    id: 'ananya',
    name: 'Ananya Joshi',
    college: 'VIT Pune',
    campus: 'Bibwewadi',
    city: 'Pune',
    branch: 'B.Tech CSE',
    batch: 'B.Tech CSE 2026',
    hometown: 'Kolhapur',
    budgetMonthly: 8500,
    trustLevel: 3,
    avatar: STITCH_IMAGES.avatarStudent2,
    shortBio: 'Organized, vegetarian, looking for twin-sharing PG near Upper Indira Nagar.',
    fullBio:
      'Organized, vegetarian, looking for a female roommate for Saraswati Residency PG near Upper Indira Nagar.',
    classmateBio: 'Joining CSE honours track. Looking to form a study group for first-semester DSA.',
    sleepType: 'early',
    isVegetarian: true,
    isNonSmoker: true,
    tags: ['Vegetarian', 'Early riser'],
    baseBreakdown: {
      cityCampus: 30,
      branchBatch: 15,
      budgetFit: 22,
      lifestyle: 22,
    },
  },
  {
    id: 'kabir',
    name: 'Kabir Sharma',
    college: 'VIT Pune',
    campus: 'Bibwewadi',
    city: 'Pune',
    branch: 'MCA',
    batch: 'MCA 2026',
    hometown: 'Indore',
    budgetMonthly: 10000,
    trustLevel: 2,
    avatar: STITCH_IMAGES.avatarStudent3,
    shortBio: 'Respectful of shared spaces, open to 2BHK in Bibwewadi or Katraj.',
    fullBio:
      'Night owl coder, respectful of shared spaces, bringing own monitor and desk setup. Open to 2BHK in Bibwewadi.',
    classmateBio: 'Full-stack MERN developer, planning to travel from Indore on July 12.',
    sleepType: 'night',
    isVegetarian: false,
    isNonSmoker: true,
    tags: ['Non-smoker'],
    baseBreakdown: {
      cityCampus: 30,
      branchBatch: 20,
      budgetFit: 25,
      lifestyle: 11,
    },
  },
  {
    id: 'meera',
    name: 'Meera Nair',
    college: 'PICT Pune',
    campus: 'Dhankawadi',
    city: 'Pune',
    branch: 'M.Tech',
    batch: 'M.Tech 2026',
    hometown: 'Kochi',
    budgetMonthly: 7800,
    trustLevel: 2,
    avatar: STITCH_IMAGES.avatarStudent4,
    shortBio: 'Prefers twin-sharing PG with mess and reliable Wi-Fi included.',
    fullBio:
      'Calm, tidy, prefers hostel or twin-sharing PG with mess and high-speed Wi-Fi included.',
    classmateBio: 'Specializing in embedded systems and machine learning. Moving to Pune in early July.',
    sleepType: 'early',
    isVegetarian: true,
    isNonSmoker: true,
    tags: ['Quiet study', 'Early riser'],
    baseBreakdown: {
      cityCampus: 24,
      branchBatch: 14,
      budgetFit: 21,
      lifestyle: 22,
    },
  },
];

export const INITIAL_LISTINGS: HousingListing[] = [
  {
    id: 'LST-108',
    title: 'Saraswati Residency PG',
    type: 'PG',
    rentMonthly: 8500,
    deposit: 15000,
    distance: '0.6 km from VIT Pune',
    locality: 'Upper Indira Nagar, Bibwewadi, Pune',
    roomSummary: 'Twin Sharing',
    bedsAvailable: 4,
    ownerName: 'Sunita Kulkarni',
    ownerVerified: true,
    status: 'Owner-Verified',
    rating: 4.7,
    reviewCount: 18,
    description:
      'Clean twin-sharing PG rooms with individual study desks, high-speed 100 Mbps Wi-Fi, 2-time home-cooked mess, and biometric main gate.',
    image: STITCH_IMAGES.housingPgRoom,
    amenities: [
      { icon: 'wifi', label: '100 Mbps Wi-Fi' },
      { icon: 'restaurant', label: 'Mess included' },
      { icon: 'fingerprint', label: 'Biometric gate' },
    ],
    featuredReview: {
      quote:
        'Peaceful study environment and owner responds quickly to maintenance requests.',
      author: 'Siddharth M. (TY B.Tech)',
      rating: '4.7 / 5.0',
    },
    isOwnedByCurrentOwner: true,
  },
  {
    id: 'LST-112',
    title: 'Deccan Scholar Hostel',
    type: 'Hostel',
    rentMonthly: 7200,
    deposit: 12000,
    distance: '0.9 km from VIT Pune',
    locality: 'Bibwewadi Road, Pune',
    roomSummary: '3-Bed Dorm',
    bedsAvailable: 6,
    ownerName: 'Rajesh Patil',
    ownerVerified: true,
    status: 'Owner-Verified',
    rating: 4.5,
    reviewCount: 24,
    description:
      'Dedicated student hostel with quiet reading room, laundry service, RO drinking water on every floor, and 24/7 security.',
    image: STITCH_IMAGES.housingHostelExterior,
    amenities: [
      { icon: 'local_library', label: 'Reading hall' },
      { icon: 'local_laundry_service', label: 'Weekly laundry' },
      { icon: 'shield', label: '24/7 Security' },
    ],
    featuredReview: {
      quote:
        'Great reading hall during exam weeks and super close to campus main gate.',
      author: 'Nikhil P. (SY MCA)',
      rating: '4.5 / 5.0',
    },
    isOwnedByCurrentOwner: false,
  },
  {
    id: 'LST-119',
    title: 'Bibwewadi 2BHK Shared Flat',
    type: 'Flat',
    rentMonthly: 10500,
    deposit: 20000,
    distance: '1.2 km from VIT Pune',
    locality: 'Bibwewadi, Pune',
    roomSummary: 'Per bed share',
    bedsAvailable: 2,
    ownerName: 'Prakash Gokhale',
    ownerVerified: true,
    status: 'Owner-Verified',
    rating: 4.8,
    reviewCount: 9,
    description:
      'Semi-furnished 2BHK apartment ideal for 4 students. Includes modular kitchen, geyser, balcony, and covered two-wheeler parking.',
    image: STITCH_IMAGES.housingFlatLiving,
    amenities: [
      { icon: 'countertops', label: 'Modular kitchen' },
      { icon: 'two_wheeler', label: 'Covered parking' },
      { icon: 'water_drop', label: '24/7 Water' },
    ],
    featuredReview: {
      quote:
        'Spacious balcony, zero brokerage, and clear agreement directly with Prakash sir.',
      author: 'Tanvi K. (Final Year CSE)',
      rating: '4.8 / 5.0',
    },
    isOwnedByCurrentOwner: false,
  },
  {
    id: 'LST-124',
    title: 'Indira Nagar 2BHK Annex',
    type: 'Flat',
    rentMonthly: 10200,
    deposit: 18000,
    distance: '0.8 km from VIT Pune',
    locality: 'Upper Indira Nagar, Bibwewadi, Pune',
    roomSummary: 'Shared Flat',
    bedsAvailable: 2,
    ownerName: 'Sunita Kulkarni',
    ownerVerified: true,
    status: 'Pending Verification',
    rating: 4.6,
    reviewCount: 9,
    description:
      'Bright newly painted 2BHK student flat with study tables, inverter backup, and attached balconies.',
    image: STITCH_IMAGES.housingFlatLiving,
    amenities: [
      { icon: 'wifi', label: 'Fiber ready' },
      { icon: 'bolt', label: 'Inverter backup' },
      { icon: 'desk', label: 'Study tables' },
    ],
    featuredReview: {
      quote: 'Clean layout and quiet lane ideal for postgraduate students.',
      author: 'Pranav S. (FY MCA)',
      rating: '4.6 / 5.0',
    },
    isOwnedByCurrentOwner: true,
  },
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'aarav',
    participantName: 'Aarav Kulkarni',
    displayName: 'Aarav Kulkarni',
    meta: 'VIT Pune · MCA 2026 · Level 3 Verified',
    headerMeta: 'VIT Pune · MCA 2026 · Online',
    trustBadge: 'Level 3',
    avatar: STITCH_IMAGES.avatarStudent1,
    contextBanner: 'Today · Roommate Match 94/100',
    lastTime: '10:42',
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Hey Rohan! Saw we matched at 94/100 for VIT Pune MCA. Are you planning to move in before July 15?',
        timestamp: '10:36 AM',
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Yes! Reaching Pune on July 10. I shortlisted Saraswati Residency PG (0.6 km from gate) and a 2BHK in Bibwewadi.',
        timestamp: '10:39 AM',
        status: 'Delivered',
      },
      {
        id: 'm3',
        sender: 'them',
        text: 'Sure, let us visit Saraswati PG tomorrow at 4 PM. I already messaged the verified owner.',
        timestamp: '10:42 AM',
      },
    ],
  },
  {
    id: 'ananya',
    participantName: 'Ananya Joshi',
    displayName: 'Ananya Joshi',
    meta: 'VIT Pune · B.Tech CSE · Level 3 Verified',
    headerMeta: 'VIT Pune · B.Tech CSE · Active 2h ago',
    trustBadge: 'Level 3',
    avatar: STITCH_IMAGES.avatarStudent2,
    contextBanner: 'Yesterday · Cohort VIT Pune Batch 2026',
    lastTime: 'Yesterday',
    messages: [
      {
        id: 'a1',
        sender: 'them',
        text: 'Hi Rohan! Are you joining the MCA orientation week group for Bibwewadi?',
        timestamp: 'Yesterday 6:15 PM',
      },
      {
        id: 'a2',
        sender: 'them',
        text: 'Did you check the bus route from Indira Nagar?',
        timestamp: 'Yesterday 6:18 PM',
      },
    ],
  },
  {
    id: 'sunita-owner',
    participantName: 'Sunita Kulkarni (Owner)',
    displayName: 'Sunita Kulkarni',
    meta: 'Saraswati Residency PG · Owner Verified',
    headerMeta: 'Saraswati Residency PG · Owner Verified',
    trustBadge: 'Verified Owner',
    avatar: STITCH_IMAGES.avatarStudent4,
    contextBanner: 'Mon · Housing Enquiry #ENQ-204',
    lastTime: 'Mon',
    messages: [
      {
        id: 's1',
        sender: 'me',
        text: 'Hello Sunita ma’am, is twin-sharing available at Saraswati Residency PG from July 10?',
        timestamp: 'Mon 11:10 AM',
        status: 'Delivered',
      },
      {
        id: 's2',
        sender: 'them',
        text: 'Twin-sharing room #204 is available from July 1. You can visit with your roommate tomorrow at 4 PM.',
        timestamp: 'Mon 11:24 AM',
      },
    ],
  },
];

export const INITIAL_OWNER_ENQUIRIES: OwnerEnquiry[] = [
  {
    id: 'enq-1',
    studentName: 'Aarav Kulkarni',
    trustLevel: 3,
    listingTitle: 'Saraswati Residency PG',
    message:
      'Looking to visit Saraswati Residency PG tomorrow at 4 PM with my classmate Rohan.',
    scheduled: false,
    conversationId: 'aarav',
  },
  {
    id: 'enq-2',
    studentName: 'Ananya Joshi',
    trustLevel: 3,
    listingTitle: 'Saraswati Residency PG',
    message:
      'Is vegetarian tiffin included in the ₹8,500 monthly rent or billed separately?',
    scheduled: false,
    conversationId: 'ananya',
  },
];

export const INITIAL_REVIEW_QUEUE: ReviewQueueItem[] = [
  {
    id: 'rev-1',
    kind: 'document',
    title: 'Kabir Sharma · Level 2 Admission Proof',
    badgeText: 'VIT_Offer_992.pdf',
    badgeVariant: 'neutral',
    subtitle: 'Submitted 14m ago · Signed URL access logged',
    targetId: 'USR-5120 (Kabir S.)',
    docPreviewTitle: 'VIT Pune — Provisional Admission Offer Letter (MCA 2026)',
    docPreviewDetails:
      'Candidate: Kabir Sharma · Application #VIT26-0992 · Fee Receipt #88214 verified against institutional format · File size: 1.4 MB PDF.',
    status: 'pending',
  },
  {
    id: 'rev-2',
    kind: 'duplicate_id',
    title: 'Duplicate Gov ID Flagged',
    badgeText: 'Duplicate ID',
    badgeVariant: 'error',
    subtitle: 'User #USR-8841 matched hash of existing verified ID',
    targetId: 'USR-8841',
    docPreviewTitle: 'SHA-256 Government ID Hash Collision Alert',
    docPreviewDetails:
      'Account #USR-8841 uploaded a government ID whose salted hash matches verified account #USR-2190 (registered +91 ••••••9041). Automated duplicate prevention triggered.',
    status: 'pending',
  },
];

export const INITIAL_REPORTS: ModerationReport[] = [
  {
    id: 'rep-1',
    accountId: 'USR-7102',
    accountLabel: 'Account #USR-7102',
    status: 'Auto-Suspended',
    summary:
      '3 distinct student reporters within 7 days (fake broker listing). Active JWT sessions revoked.',
    reporterCount: 3,
  },
];

export const INITIAL_AUDIT_LOG: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: '2026-12-03 00:12',
    adminId: 'ADM-04',
    target: 'USR-4410 (Rohan D.)',
    decision: 'Approve Level 2',
    decisionTone: 'secondary',
    reason: 'Admission offer letter verified',
  },
  {
    id: 'aud-2',
    timestamp: '2026-12-02 22:45',
    adminId: 'ADM-02',
    target: 'LST-108 (Saraswati PG)',
    decision: 'Verify Listing',
    decisionTone: 'secondary',
    reason: 'Owner deed & ID matched',
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    title: 'New roommate match request from Aarav Kulkarni',
    subtitle: '94/100 deterministic match · VIT Pune MCA 2026',
    time: '12m ago',
    read: false,
    targetScreen: 'matches',
  },
  {
    id: 'n2',
    title: 'Level 2 Admission Proof approved by ADM-04',
    subtitle: 'Roommate matching and posting unlocked on your account',
    time: '2d ago',
    read: false,
    targetScreen: 'verification',
  },
  {
    id: 'n3',
    title: 'Sunita Kulkarni replied about Room #204',
    subtitle: 'Saraswati Residency PG · Twin sharing available July 1',
    time: 'Mon',
    read: false,
    targetScreen: 'chat',
  },
];

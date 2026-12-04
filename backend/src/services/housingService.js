import crypto from 'node:crypto';
import { withTransaction } from '../config/database.js';
import { LISTING_STATUS } from '../constants/index.js';
import { toListingDTO } from '../repositories/housingRepository.js';
import { AppError } from '../utils/AppError.js';
import { formatShortTime } from '../utils/response.js';

const IMAGE_BY_TYPE = {
  PG: 'https://lh3.googleusercontent.com/aida/ALJJyrDT1IA6KWwSvgqoZcDwuJ5U33mO_t3L-lnwEc3AO5EMuTgw_Pp-RzThz7DQeVXZnx_cvSPVDUKBvK-imBk1WSdgZO05UaNCnGjQYbabNK4oa8_KYvnOmS05x1SArlSNY-J1u2dXiPVrnlr13_65mDdhCj3_hG3SrbKDaH1Fpe-idWNxf07UCN-VnrSp3Tx_1Aa7mosHLNXY3d5JNZOUF18MnjV6ahj0aSxBL_NJBWZpo--ugv4g9aM-fw',
  Hostel:
    'https://lh3.googleusercontent.com/aida/ALJJyrBa-boURUI8ktb2gQNUi0qKTjE1YnND6CfmQ-uzNGJiowR8INPTsjwaTCo7F_eqLvxhd2M_T1wHUPoolTQksuk4lASWZHQtIdvPznFjh3Q09m6x2ZtF9BXeZAarz_5yt2QDoGT5P6Ho6he3USbDV6XRZIV-6133JompePY6TWXSExQxGL0d2F_fWuf5q5dWVpwQf4iEIxKhrHJQiqZa-bu4gN4IkGMQxbSsLqD8TweUwrB0wiIxKJyVO5ERz0hqcm40',
  Flat: 'https://lh3.googleusercontent.com/aida/ALJJyrBjIt8EIXvcY0-Spbl__wbzbeHyTO6EhUrgOel8NoRzIq1lwtzIwWqo6P9tJV1GsY6FglZfuzxTfMvm6AT_SmVg8QuKzcXrrUOWd1Exk5AtKJZKXEb9cvDTSTbUBvbIaXnJx0TdXXHUfoBH7m9NsBJwOfVwZqq7Ric2eE0EcwEWM5xjkEvfwDDJZulOKYo4KBX--neBaemTFlrqB_Zh0MovPsn37DxiNN0iYH0lj86YCTzoGY1HQai80tDzC0M',
};

export function createHousingService({ db, housingRepo, chatRepo, adminRepo, notificationRepo }) {
  return {
    listPublicVerified({ q = '', type = 'all', page = 1, limit = 20, user = null }) {
      const rows = housingRepo.listVerified({ q, type });
      const safePage = Math.max(1, Number(page) || 1);
      const safeLimit = Math.max(1, Math.min(50, Number(limit) || 20));
      const start = (safePage - 1) * safeLimit;
      const paged = rows.slice(start, start + safeLimit).map((r) => toListingDTO(r));

      const savedIds = user ? housingRepo.listSavedIds(user.id) : [];
      const enquiredIds = user ? housingRepo.listEnquiredListingIds(user.id) : [];

      return {
        listings: paged,
        savedIds,
        enquiredIds,
        pagination: {
          page: safePage,
          limit: safeLimit,
          total: rows.length,
          totalPages: Math.max(1, Math.ceil(rows.length / safeLimit)),
        },
      };
    },

    getListingDetail({ id, user = null }) {
      const row = housingRepo.findById(id);
      if (!row) {
        throw AppError.notFound('Listing not found');
      }
      const isAuthorizedToSeeUnverified =
        user && (user.role === 'admin' || (user.role === 'owner' && row.owner_id === user.id));
      if (row.status !== LISTING_STATUS.OWNER_VERIFIED && !isAuthorizedToSeeUnverified) {
        throw AppError.notFound('Listing not found');
      }
      return toListingDTO(row, user?.id);
    },

    toggleSaveListing({ user, listingId }) {
      const listing = housingRepo.findById(listingId);
      if (!listing || listing.status !== LISTING_STATUS.OWNER_VERIFIED) {
        throw AppError.notFound('Verified listing not found');
      }
      const saved = housingRepo.toggleSaved(user.id, listingId);
      return { listingId, saved };
    },

    sendHousingEnquiry({ user, listingId, customMessage }) {
      const listing = housingRepo.findById(listingId);
      if (!listing || listing.status !== LISTING_STATUS.OWNER_VERIFIED) {
        throw AppError.notFound('Verified listing not found');
      }

      return withTransaction(db, () => {
        let convo = chatRepo.findConversationByPair(user.id, listing.owner_id);
        const nowMs = Date.now();
        if (!convo) {
          convo = chatRepo.createConversation({
            id: `convo-${crypto.randomUUID()}`,
            userId1: user.id,
            userId2: listing.owner_id,
            contextBanner: `Housing Enquiry · ${listing.title}`,
            lastTime: formatShortTime(),
            nowMs,
          });
        }

        const msgText =
          customMessage && customMessage.trim()
            ? customMessage.trim()
            : `Interested in ${listing.title} (${listing.room_summary}, ₹${listing.rent_monthly.toLocaleString('en-IN')}/mo). Would like to schedule a visit before ${user.move_in_target || 'semester start'}.`;

        const enqId = `enq-${Date.now()}-${crypto.randomInt(100, 999)}`;
        const enq = housingRepo.createEnquiry({
          id: enqId,
          listingId: listing.id,
          studentId: user.id,
          ownerId: listing.owner_id,
          studentName: user.name,
          trustLevel: user.trust_level,
          listingTitle: listing.title,
          message: msgText,
          conversationId: convo.id,
        });

        notificationRepo.create({
          id: `n-${Date.now()}-${crypto.randomInt(100, 999)}`,
          userId: listing.owner_id,
          title: `New enquiry from ${user.name}`,
          subtitle: `${listing.title} · Level ${user.trust_level} student`,
          timeLabel: 'Just now',
          targetScreen: 'owner',
        });

        return {
          enquiry: {
            id: enq.id,
            studentName: enq.student_name,
            trustLevel: enq.trust_level,
            listingTitle: enq.listing_title,
            message: enq.message,
            scheduled: Boolean(enq.scheduled),
            conversationId: enq.conversation_id,
          },
          conversationId: convo.id,
        };
      });
    },

    getOwnerDashboard(owner) {
      const listings = housingRepo.listByOwner(owner.id).map((r) => toListingDTO(r, owner.id));
      const enquiries = housingRepo.listEnquiriesByOwner(owner.id).map((e) => ({
        id: e.id,
        studentName: e.student_name,
        trustLevel: e.trust_level,
        listingTitle: e.listing_title,
        message: e.message,
        scheduled: Boolean(e.scheduled),
        conversationId: e.conversation_id,
      }));

      const verifiedCount = listings.filter((l) => l.status === LISTING_STATUS.OWNER_VERIFIED).length;
      const pendingCount = listings.filter((l) => l.status === LISTING_STATUS.PENDING).length;

      return {
        listings,
        enquiries,
        metrics: {
          verifiedCount,
          pendingCount,
          totalListings: listings.length,
          openEnquiries: enquiries.length,
        },
      };
    },

    createOwnerListing({ owner, input }) {
      return withTransaction(db, () => {
        const newId = `LST-${crypto.randomInt(130, 999)}`;
        const listingRow = housingRepo.createListing({
          id: newId,
          ownerId: owner.id,
          ownerName: owner.name,
          ownerVerified: Boolean(owner.owner_verified),
          title: input.title,
          type: input.type,
          rentMonthly: input.rentMonthly,
          deposit: input.deposit,
          distance: input.distance,
          locality: input.locality,
          roomSummary: input.roomSummary,
          bedsAvailable: input.bedsAvailable,
          description: input.description,
          image: IMAGE_BY_TYPE[input.type],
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
        });

        const reviewItem = adminRepo.createReviewItem({
          id: `rev-${Date.now()}-${crypto.randomInt(100, 999)}`,
          kind: 'listing',
          title: `${input.title} · Owner Listing Verification`,
          badgeText: `${newId} · ${input.type}`,
          badgeVariant: 'primary',
          subtitle: `Submitted by ${owner.name} · Deed & utility proof attached`,
          targetUserId: owner.id,
          targetId: `${newId} (${input.title})`,
          relatedListingId: newId,
          docPreviewTitle: `Property Ownership Proof — ${input.title}`,
          docPreviewDetails: `Owner: ${owner.name} · Type: ${input.type} · Rent: ₹${input.rentMonthly.toLocaleString('en-IN')}/mo · Locality: ${input.locality}.`,
        });

        return {
          listing: toListingDTO(listingRow, owner.id),
          reviewItem,
        };
      });
    },

    updateOwnerListing({ owner, listingId, patch }) {
      const existing = housingRepo.findById(listingId);
      if (!existing) {
        throw AppError.notFound('Listing not found');
      }
      if (existing.owner_id !== owner.id) {
        throw AppError.forbidden('You do not own this property listing');
      }
      const updated = housingRepo.updateListing(listingId, patch);
      return toListingDTO(updated, owner.id);
    },

    toggleEnquiryScheduled({ owner, enquiryId }) {
      const existing = housingRepo.findEnquiryById(enquiryId);
      if (!existing) {
        throw AppError.notFound('Enquiry not found');
      }
      if (existing.owner_id !== owner.id) {
        throw AppError.forbidden('You do not own this enquiry');
      }
      const updated = housingRepo.toggleEnquiryScheduled(enquiryId);
      return {
        id: updated.id,
        studentName: updated.student_name,
        trustLevel: updated.trust_level,
        listingTitle: updated.listing_title,
        message: updated.message,
        scheduled: Boolean(updated.scheduled),
        conversationId: updated.conversation_id,
      };
    },
  };
}

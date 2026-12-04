import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createHousingController({ housingService }) {
  return {
    listPublic: asyncHandler(async (req, res) => {
      const { q = '', type = 'all', page = 1, limit = 20 } = req.query;
      const result = housingService.listPublicVerified({
        q: String(q),
        type: String(type),
        page,
        limit,
        user: req.user || null,
      });
      return sendSuccess(res, result, 200);
    }),

    getDetail: asyncHandler(async (req, res) => {
      const listing = housingService.getListingDetail({
        id: req.params.id,
        user: req.user || null,
      });
      return sendSuccess(res, { listing }, 200);
    }),

    toggleSave: asyncHandler(async (req, res) => {
      const result = housingService.toggleSaveListing({
        user: req.user,
        listingId: req.params.id,
      });
      return sendSuccess(res, result, 200);
    }),

    enquire: asyncHandler(async (req, res) => {
      const result = housingService.sendHousingEnquiry({
        user: req.user,
        listingId: req.params.id,
        customMessage: req.body?.message,
      });
      return sendSuccess(res, result, 201);
    }),
  };
}

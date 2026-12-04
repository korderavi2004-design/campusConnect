import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { validateCreateListing, validateUpdateListing } from '../validators/housingValidator.js';

export function createOwnerController({ housingService }) {
  return {
    getDashboard: asyncHandler(async (req, res) => {
      const result = housingService.getOwnerDashboard(req.user);
      return sendSuccess(res, result, 200);
    }),

    createListing: asyncHandler(async (req, res) => {
      const input = validateCreateListing(req.body);
      const result = housingService.createOwnerListing({
        owner: req.user,
        input,
      });
      return sendSuccess(res, result, 201);
    }),

    updateListing: asyncHandler(async (req, res) => {
      const patch = validateUpdateListing(req.body);
      const listing = housingService.updateOwnerListing({
        owner: req.user,
        listingId: req.params.id,
        patch,
      });
      return sendSuccess(res, { listing }, 200);
    }),

    toggleEnquiryScheduled: asyncHandler(async (req, res) => {
      const enquiry = housingService.toggleEnquiryScheduled({
        owner: req.user,
        enquiryId: req.params.id,
      });
      return sendSuccess(res, { enquiry }, 200);
    }),
  };
}

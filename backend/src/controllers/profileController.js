import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { validateProfilePatch } from '../validators/profileValidator.js';

export function createProfileController({ profileService }) {
  return {
    getProfile: asyncHandler(async (req, res) => {
      const profile = profileService.getProfile(req.user);
      return sendSuccess(res, { profile }, 200);
    }),

    updateProfile: asyncHandler(async (req, res) => {
      const patch = validateProfilePatch(req.body);
      const profile = profileService.updateProfile(req.user.id, patch);
      return sendSuccess(res, { profile }, 200);
    }),
  };
}

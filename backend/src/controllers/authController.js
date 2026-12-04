import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { validateOtpRequest, validateOtpVerify } from '../validators/authValidator.js';

export function createAuthController({ authService }) {
  return {
    requestOtp: asyncHandler(async (req, res) => {
      const input = validateOtpRequest(req.body);
      const result = authService.requestMobileOtp(input);
      return sendSuccess(res, result, 200);
    }),

    verifyOtp: asyncHandler(async (req, res) => {
      const input = validateOtpVerify(req.body);
      const result = authService.verifyMobileOtp(input);
      return sendSuccess(res, result, 200);
    }),

    me: asyncHandler(async (req, res) => {
      const user = authService.getCurrentUser(req.user);
      return sendSuccess(res, { user }, 200);
    }),

    logout: asyncHandler(async (req, res) => {
      const result = authService.logout(req.user);
      return sendSuccess(res, result, 200);
    }),
  };
}

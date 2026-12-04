import { parseUploadPayload } from '../middlewares/upload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  validateCollegeEmail,
  validateCollegeEmailOtpVerify,
} from '../validators/verificationValidator.js';

export function createVerificationController({ verificationService }) {
  return {
    uploadDocument: asyncHandler(async (req, res) => {
      const payload = await parseUploadPayload(req);
      const result = verificationService.uploadDocument({
        user: req.user,
        ...payload,
      });
      return sendSuccess(res, result, 201);
    }),

    requestCollegeOtp: asyncHandler(async (req, res) => {
      const { collegeEmail } = validateCollegeEmail(req.body);
      const result = verificationService.requestCollegeEmailOtp({
        user: req.user,
        collegeEmail,
      });
      return sendSuccess(res, result, 200);
    }),

    verifyCollegeOtp: asyncHandler(async (req, res) => {
      const { collegeEmail, otp } = validateCollegeEmailOtpVerify(req.body);
      const result = verificationService.verifyCollegeEmailOtp({
        user: req.user,
        collegeEmail,
        otp,
      });
      return sendSuccess(res, result, 200);
    }),
  };
}

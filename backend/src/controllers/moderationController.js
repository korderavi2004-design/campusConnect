import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  validateResolveReport,
  validateResolveReviewItem,
  validateSubmitReport,
} from '../validators/moderationValidator.js';

export function createModerationController({ moderationService }) {
  return {
    submitReport: asyncHandler(async (req, res) => {
      const input = validateSubmitReport(req.body);
      const result = moderationService.submitUserReport({
        reporter: req.user,
        ...input,
      });
      return sendSuccess(res, result, 201);
    }),

    getOverview: asyncHandler(async (req, res) => {
      const q = req.query.q ? String(req.query.q) : '';
      const result = moderationService.getAdminOverview({ q });
      return sendSuccess(res, result, 200);
    }),

    viewDoc: asyncHandler(async (req, res) => {
      const result = moderationService.viewReviewDocument({
        admin: req.user,
        itemId: req.params.id,
      });
      return sendSuccess(res, result, 200);
    }),

    downloadDoc: asyncHandler(async (req, res) => {
      const token = req.query.token ? String(req.query.token) : '';
      if (!token) {
        throw AppError.unauthorized('Missing signed document token');
      }
      const { buffer, mimeType, originalName } = moderationService.downloadSignedDocument({
        docId: req.params.docId,
        token,
      });
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${originalName}"`);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).send(buffer);
    }),

    resolveQueueItem: asyncHandler(async (req, res) => {
      const input = validateResolveReviewItem(req.body);
      const result = moderationService.resolveReviewItem({
        admin: req.user,
        itemId: req.params.id,
        ...input,
      });
      return sendSuccess(res, result, 200);
    }),

    resolveReport: asyncHandler(async (req, res) => {
      const input = validateResolveReport(req.body);
      const result = moderationService.resolveReport({
        admin: req.user,
        reportId: req.params.id,
        ...input,
      });
      return sendSuccess(res, result, 200);
    }),
  };
}

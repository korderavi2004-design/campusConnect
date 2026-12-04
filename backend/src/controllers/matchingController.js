import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createMatchingController({ matchingService }) {
  return {
    listMatches: asyncHandler(async (req, res) => {
      const { vit, branch, budget, early, nonsmoker, page, limit } = req.query;
      const result = matchingService.getRankedMatches({
        user: req.user,
        filters: {
          vit: vit === 'true',
          branch: branch === 'true',
          budget: budget === 'true',
          early: early === 'true',
          nonsmoker: nonsmoker === 'true',
        },
        page,
        limit,
      });
      return sendSuccess(res, result, 200);
    }),

    sendRequest: asyncHandler(async (req, res) => {
      const result = matchingService.sendRoommateRequest({
        user: req.user,
        candidateId: req.params.candidateId,
      });
      return sendSuccess(res, result, result.alreadySent ? 200 : 201);
    }),

    listClassmates: asyncHandler(async (req, res) => {
      const { college, branch, page, limit } = req.query;
      const result = matchingService.getClassmates({
        user: req.user,
        college: college || 'VIT Pune',
        branch: branch || 'all',
        page,
        limit,
      });
      return sendSuccess(res, result, 200);
    }),
  };
}

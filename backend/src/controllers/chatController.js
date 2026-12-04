import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  validateBlockToggle,
  validateOpenConversation,
  validateSendMessage,
} from '../validators/chatValidator.js';

export function createChatController({ chatService }) {
  return {
    listConversations: asyncHandler(async (req, res) => {
      const q = req.query.q ? String(req.query.q) : '';
      const result = chatService.listConversations({ user: req.user, q });
      return sendSuccess(res, result, 200);
    }),

    openConversation: asyncHandler(async (req, res) => {
      const { participantId, contextBanner } = validateOpenConversation(req.body);
      const result = chatService.openOrCreateConversation({
        user: req.user,
        participantId,
        contextBanner,
      });
      return sendSuccess(
        res,
        { conversation: result.conversation },
        result.created ? 201 : 200
      );
    }),

    sendMessage: asyncHandler(async (req, res) => {
      const { text } = validateSendMessage(req.body);
      const result = chatService.sendMessage({
        user: req.user,
        conversationId: req.params.id,
        text,
      });
      return sendSuccess(res, result, 201);
    }),

    toggleBlock: asyncHandler(async (req, res) => {
      const { blocked } = validateBlockToggle(req.body);
      const result = chatService.toggleBlock({
        user: req.user,
        conversationId: req.params.id,
        blocked,
      });
      return sendSuccess(res, result, 200);
    }),
  };
}

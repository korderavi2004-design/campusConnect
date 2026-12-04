import crypto from 'node:crypto';
import { AppError } from '../utils/AppError.js';
import { formatShortTime } from '../utils/response.js';

export function createChatService({ userRepo, chatRepo }) {
  function formatConversation(convo, currentUserId) {
    const otherId = convo.user_a_id === currentUserId ? convo.user_b_id : convo.user_a_id;
    const otherUser = userRepo.findById(otherId);
    const messages = chatRepo.listMessages(convo.id).map((m) => ({
      id: m.id,
      sender: m.sender_id === currentUserId ? 'me' : 'them',
      text: m.text,
      timestamp: m.timestamp_label,
      status: m.sender_id === currentUserId ? m.status : undefined,
    }));

    const isOwner = otherUser?.role === 'owner';
    const meta = isOwner
      ? `${otherUser.name} · Owner Verified`
      : `${otherUser?.college || ''} · ${otherUser?.batch || ''} · Level ${otherUser?.trust_level || 1} Verified`.trim();

    return {
      id: convo.id,
      participantId: otherId,
      participantName: isOwner ? `${otherUser.name} (Owner)` : otherUser?.name || otherId,
      displayName: otherUser?.name || otherId,
      meta,
      headerMeta: isOwner
        ? 'Property Owner · Verified'
        : `${otherUser?.college || ''} · ${otherUser?.batch || ''} · Online`,
      trustBadge: isOwner ? 'Verified Owner' : `Level ${otherUser?.trust_level || 1}`,
      avatar: otherUser?.avatar || '',
      contextBanner: convo.context_banner,
      lastTime: convo.last_time,
      messages,
    };
  }

  return {
    listConversations({ user, q = '' }) {
      const convos = chatRepo.listConversationsForUser(user.id);
      const blockedIds = {};
      const formatted = convos.map((c) => {
        const otherId = c.user_a_id === user.id ? c.user_b_id : c.user_a_id;
        if (chatRepo.hasUserBlocked(user.id, otherId)) {
          blockedIds[c.id] = true;
        }
        return formatConversation(c, user.id);
      });

      const trimmed = q.trim().toLowerCase();
      const filtered = !trimmed
        ? formatted
        : formatted.filter(
            (c) =>
              c.displayName.toLowerCase().includes(trimmed) ||
              c.meta.toLowerCase().includes(trimmed) ||
              c.messages.some((m) => m.text.toLowerCase().includes(trimmed))
          );

      return {
        conversations: filtered,
        blockedIds,
      };
    },

    openOrCreateConversation({ user, participantId, contextBanner }) {
      if (participantId === user.id) {
        throw AppError.badRequest('Cannot open a 1:1 chat with yourself');
      }
      const other = userRepo.findById(participantId);
      if (!other || other.account_status !== 'active') {
        throw AppError.notFound('Participant not found');
      }

      let convo = chatRepo.findConversationByPair(user.id, participantId);
      let created = false;
      if (!convo) {
        convo = chatRepo.createConversation({
          id: `convo-${crypto.randomUUID()}`,
          userId1: user.id,
          userId2: participantId,
          contextBanner: contextBanner || 'Verified 1:1 Chat',
          lastTime: 'Just now',
          nowMs: Date.now(),
        });
        created = true;
      }

      return {
        created,
        conversation: formatConversation(convo, user.id),
      };
    },

    sendMessage({ user, conversationId, text }) {
      const convo = chatRepo.findConversationById(conversationId);
      if (!convo) {
        throw AppError.notFound('Conversation not found');
      }
      if (convo.user_a_id !== user.id && convo.user_b_id !== user.id) {
        throw AppError.forbidden('You are not a participant in this conversation');
      }

      const otherId = convo.user_a_id === user.id ? convo.user_b_id : convo.user_a_id;
      if (chatRepo.isBlockedEitherDirection(user.id, otherId)) {
        throw AppError.forbidden(
          'Messaging blocked between users in this conversation',
          'USER_BLOCKED'
        );
      }

      const nowMs = Date.now();
      const timeLabel = formatShortTime(new Date(nowMs));
      const msg = chatRepo.addMessage({
        id: `msg-${nowMs}-${crypto.randomInt(100, 999)}`,
        conversationId,
        senderId: user.id,
        text,
        timestampLabel: timeLabel,
        nowMs,
      });

      return {
        message: {
          id: msg.id,
          sender: 'me',
          text: msg.text,
          timestamp: msg.timestamp_label,
          status: msg.status,
        },
        lastTime: timeLabel,
      };
    },

    toggleBlock({ user, conversationId, blocked }) {
      const convo = chatRepo.findConversationById(conversationId);
      if (!convo) {
        throw AppError.notFound('Conversation not found');
      }
      if (convo.user_a_id !== user.id && convo.user_b_id !== user.id) {
        throw AppError.forbidden('You are not a participant in this conversation');
      }
      const otherId = convo.user_a_id === user.id ? convo.user_b_id : convo.user_a_id;
      chatRepo.setBlock(user.id, otherId, blocked);
      return { conversationId, blocked };
    },
  };
}

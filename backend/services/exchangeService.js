const crypto = require('crypto');
const { Op } = require('sequelize');
const {
  ExchangeRequest,
  SkillListing,
  SkillCategory,
  User,
  UserProfile,
  City,
  Locality,
  Notification,
} = require('../models');
const ApiError = require('../utils/ApiError');

// Standard associations returned for every exchange record
const EXCHANGE_INCLUDES = [
  {
    model: User,
    as: 'sender',
    attributes: ['id', 'name'],
    include: [
      {
        model: UserProfile,
        as: 'profile',
        attributes: ['avatarUrl', 'headline'],
        include: [
          { model: City, as: 'city', attributes: ['id', 'name'] },
          { model: Locality, as: 'locality', attributes: ['id', 'name'] },
        ],
      },
    ],
  },
  {
    model: User,
    as: 'receiver',
    attributes: ['id', 'name'],
    include: [
      {
        model: UserProfile,
        as: 'profile',
        attributes: ['avatarUrl', 'headline'],
        include: [
          { model: City, as: 'city', attributes: ['id', 'name'] },
          { model: Locality, as: 'locality', attributes: ['id', 'name'] },
        ],
      },
    ],
  },
  {
    model: SkillListing,
    as: 'requestedSkill',
    attributes: ['id', 'title', 'teachingFormat', 'experienceLevel', 'language'],
    include: [
      { model: SkillCategory, as: 'category', attributes: ['id', 'name'] },
      { model: City, as: 'city', attributes: ['id', 'name'] },
      { model: Locality, as: 'locality', attributes: ['id', 'name'] },
    ],
  },
  {
    model: SkillListing,
    as: 'offeredSkill',
    attributes: ['id', 'title', 'teachingFormat', 'experienceLevel', 'language'],
    include: [{ model: SkillCategory, as: 'category', attributes: ['id', 'name'] }],
  },
];

// Generates a readable unique reference such as SEP-2026-4F7K2Q
const generateUniqueReference = async () => {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const bytes = crypto.randomBytes(6);
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      code += alphabet[bytes[i] % alphabet.length];
    }
    const reference = `SEP-${year}-${code}`;
    const existing = await ExchangeRequest.findOne({ where: { reference }, attributes: ['id'] });
    if (!existing) return reference;
  }

  // Fallback with timestamp suffix if 5 random tries collided
  return `SEP-${year}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
};

const createNotificationSafe = async ({ userId, type, title, message, link }) => {
  try {
    await Notification.create({ userId, type, title, message, link, isRead: false });
  } catch (err) {
    console.error('[notification] Failed to create notification:', err.message);
  }
};

// Creates a new exchange request and notifies the skill owner
const createExchange = async (senderId, data) => {
  const requestedSkill = await SkillListing.findOne({
    where: { id: Number(data.requestedSkillId), status: 'ACTIVE' },
    include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'status'] }],
  });

  if (!requestedSkill || !requestedSkill.owner || requestedSkill.owner.status !== 'ACTIVE') {
    throw ApiError.notFound('Requested skill listing is not available');
  }

  if (requestedSkill.userId === senderId) {
    throw ApiError.badRequest('You cannot send an exchange request for your own skill');
  }

  let offeredSkillId = null;
  if (data.offeredSkillId) {
    const offeredSkill = await SkillListing.findOne({
      where: { id: Number(data.offeredSkillId), userId: senderId, status: 'ACTIVE' },
    });
    if (!offeredSkill) {
      throw ApiError.badRequest('Offered skill must be one of your active skill listings');
    }
    offeredSkillId = offeredSkill.id;
  }

  // Prevent duplicate pending requests for the same skill between the same two users
  const duplicatePending = await ExchangeRequest.findOne({
    where: {
      senderId,
      receiverId: requestedSkill.userId,
      requestedSkillId: requestedSkill.id,
      status: 'PENDING',
    },
  });
  if (duplicatePending) {
    throw ApiError.conflict(
      `You already have a pending request (${duplicatePending.reference}) for this skill`
    );
  }

  const reference = await generateUniqueReference();
  const sender = await User.findByPk(senderId, { attributes: ['id', 'name'] });

  const created = await ExchangeRequest.create({
    reference,
    senderId,
    receiverId: requestedSkill.userId,
    requestedSkillId: requestedSkill.id,
    offeredSkillId,
    message: data.message ? data.message.trim() : null,
    preferredFormat: data.preferredFormat,
    preferredSchedule: data.preferredSchedule ? data.preferredSchedule.trim() : null,
    status: 'PENDING',
  });

  await createNotificationSafe({
    userId: requestedSkill.userId,
    type: 'EXCHANGE_REQUESTED',
    title: 'New skill exchange request',
    message: `${sender?.name || 'A member'} requested to learn "${requestedSkill.title}" (${reference}).`,
    link: '/dashboard/exchanges?tab=incoming',
  });

  return ExchangeRequest.findByPk(created.id, { include: EXCHANGE_INCLUDES });
};

// Lists exchanges for the logged-in user, optionally filtered by bucket:
// incoming | outgoing | active | completed | history
const listMyExchanges = async (userId, { bucket = 'all' } = {}) => {
  let where;

  switch (bucket) {
    case 'incoming':
      where = { receiverId: userId, status: 'PENDING' };
      break;
    case 'outgoing':
      where = { senderId: userId, status: 'PENDING' };
      break;
    case 'active':
      where = {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
        status: { [Op.in]: ['ACCEPTED', 'IN_PROGRESS'] },
      };
      break;
    case 'completed':
      where = {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
        status: 'COMPLETED',
      };
      break;
    case 'history':
      where = {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
        status: { [Op.in]: ['REJECTED', 'CANCELLED'] },
      };
      break;
    default:
      where = { [Op.or]: [{ senderId: userId }, { receiverId: userId }] };
  }

  return ExchangeRequest.findAll({
    where,
    include: EXCHANGE_INCLUDES,
    order: [['updatedAt', 'DESC']],
  });
};

// Loads a single exchange only if the logged-in user is a participant (or admin)
const getExchangeById = async (exchangeId, user) => {
  const exchange = await ExchangeRequest.findByPk(exchangeId, { include: EXCHANGE_INCLUDES });
  if (!exchange) {
    throw ApiError.notFound('Exchange request not found');
  }

  const isParticipant = exchange.senderId === user.id || exchange.receiverId === user.id;
  if (!isParticipant && user.role !== 'ADMIN') {
    throw ApiError.forbidden('You do not have permission to view this exchange');
  }

  return exchange;
};

// Validates and applies a status transition on an exchange
const updateExchangeStatus = async (exchangeId, userId, action) => {
  const exchange = await ExchangeRequest.findByPk(exchangeId, {
    include: [
      { model: User, as: 'sender', attributes: ['id', 'name'] },
      { model: User, as: 'receiver', attributes: ['id', 'name'] },
      { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
    ],
  });

  if (!exchange) {
    throw ApiError.notFound('Exchange request not found');
  }

  const isSender = exchange.senderId === userId;
  const isReceiver = exchange.receiverId === userId;
  if (!isSender && !isReceiver) {
    throw ApiError.forbidden('Only participants can update this exchange');
  }

  const actorName = isSender ? exchange.sender?.name : exchange.receiver?.name;
  const partnerId = isSender ? exchange.receiverId : exchange.senderId;
  const skillTitle = exchange.requestedSkill?.title || 'a skill';

  switch (action) {
    case 'ACCEPT': {
      if (!isReceiver) throw ApiError.forbidden('Only the receiving member can accept this request');
      if (exchange.status !== 'PENDING') {
        throw ApiError.badRequest('Only pending requests can be accepted');
      }
      await exchange.update({ status: 'ACCEPTED', respondedAt: new Date() });
      await createNotificationSafe({
        userId: exchange.senderId,
        type: 'EXCHANGE_ACCEPTED',
        title: 'Exchange request accepted',
        message: `${actorName} accepted your request for "${skillTitle}" (${exchange.reference}).`,
        link: '/dashboard/exchanges?tab=active',
      });
      break;
    }

    case 'REJECT': {
      if (!isReceiver) throw ApiError.forbidden('Only the receiving member can reject this request');
      if (exchange.status !== 'PENDING') {
        throw ApiError.badRequest('Only pending requests can be rejected');
      }
      await exchange.update({ status: 'REJECTED', respondedAt: new Date() });
      await createNotificationSafe({
        userId: exchange.senderId,
        type: 'EXCHANGE_REJECTED',
        title: 'Exchange request declined',
        message: `${actorName} declined your request for "${skillTitle}" (${exchange.reference}).`,
        link: '/dashboard/exchanges?tab=history',
      });
      break;
    }

    case 'CANCEL': {
      if (exchange.status === 'PENDING' && !isSender) {
        throw ApiError.forbidden('Only the sender can cancel a pending request');
      }
      if (!['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(exchange.status)) {
        throw ApiError.badRequest('This exchange can no longer be cancelled');
      }
      await exchange.update({ status: 'CANCELLED' });
      await createNotificationSafe({
        userId: partnerId,
        type: 'EXCHANGE_CANCELLED',
        title: 'Exchange cancelled',
        message: `${actorName} cancelled the exchange for "${skillTitle}" (${exchange.reference}).`,
        link: '/dashboard/exchanges?tab=history',
      });
      break;
    }

    case 'START': {
      if (exchange.status !== 'ACCEPTED') {
        throw ApiError.badRequest('Only accepted exchanges can be marked as in progress');
      }
      await exchange.update({ status: 'IN_PROGRESS' });
      break;
    }

    case 'COMPLETE': {
      if (!['ACCEPTED', 'IN_PROGRESS'].includes(exchange.status)) {
        throw ApiError.badRequest('Only active exchanges can be marked as completed');
      }

      const updates = {};
      if (isSender) updates.senderCompleted = true;
      if (isReceiver) updates.receiverCompleted = true;

      const bothDone =
        (isSender ? true : exchange.senderCompleted) &&
        (isReceiver ? true : exchange.receiverCompleted);

      if (bothDone) {
        updates.status = 'COMPLETED';
        updates.completedAt = new Date();
      } else if (exchange.status === 'ACCEPTED') {
        updates.status = 'IN_PROGRESS';
      }

      await exchange.update(updates);

      await createNotificationSafe({
        userId: partnerId,
        type: bothDone ? 'EXCHANGE_COMPLETED' : 'EXCHANGE_COMPLETION_PENDING',
        title: bothDone ? 'Exchange completed' : 'Partner marked exchange complete',
        message: bothDone
          ? `Your exchange for "${skillTitle}" (${exchange.reference}) is now completed. You can leave a review.`
          : `${actorName} marked "${skillTitle}" (${exchange.reference}) as completed. Confirm when you are done too.`,
        link: bothDone ? '/dashboard/exchanges?tab=completed' : '/dashboard/exchanges?tab=active',
      });
      break;
    }

    default:
      throw ApiError.badRequest('Unsupported exchange action');
  }

  return ExchangeRequest.findByPk(exchange.id, { include: EXCHANGE_INCLUDES });
};

const { countUpcomingSessions } = require('./sessionService');

// Real counts for the User Dashboard overview (never hardcoded)
const getMyExchangeStats = async (userId) => {
  const [incomingPending, outgoingPending, activeCount, completedCount, upcomingSessions] = await Promise.all([
    ExchangeRequest.count({ where: { receiverId: userId, status: 'PENDING' } }),
    ExchangeRequest.count({ where: { senderId: userId, status: 'PENDING' } }),
    ExchangeRequest.count({
      where: {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
        status: { [Op.in]: ['ACCEPTED', 'IN_PROGRESS'] },
      },
    }),
    ExchangeRequest.count({
      where: {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
        status: 'COMPLETED',
      },
    }),
    countUpcomingSessions(userId),
  ]);

  return {
    incomingPending,
    outgoingPending,
    activeCount,
    completedCount,
    upcomingSessions,
  };
};

module.exports = {
  createExchange,
  listMyExchanges,
  getExchangeById,
  updateExchangeStatus,
  getMyExchangeStats,
  EXCHANGE_INCLUDES,
};

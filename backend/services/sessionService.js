const { Op } = require('sequelize');
const {
  ExchangeSession,
  ExchangeRequest,
  SkillListing,
  User,
  Notification,
} = require('../models');
const ApiError = require('../utils/ApiError');

const SESSION_INCLUDES = [
  {
    model: ExchangeRequest,
    as: 'exchange',
    attributes: ['id', 'reference', 'status', 'senderId', 'receiverId'],
    include: [
      { model: User, as: 'sender', attributes: ['id', 'name'] },
      { model: User, as: 'receiver', attributes: ['id', 'name'] },
      { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
      { model: SkillListing, as: 'offeredSkill', attributes: ['id', 'title'] },
    ],
  },
  { model: User, as: 'creator', attributes: ['id', 'name'] },
];

const notifySafe = async ({ userId, type, title, message, link }) => {
  try {
    await Notification.create({ userId, type, title, message, link, isRead: false });
  } catch (err) {
    console.error('[notification] Failed to create notification:', err.message);
  }
};

// Lists all sessions across exchanges where the user is a participant
const listMySessions = async (userId, { exchangeId } = {}) => {
  const exchangeWhere = {
    [Op.or]: [{ senderId: userId }, { receiverId: userId }],
  };
  if (exchangeId) exchangeWhere.id = Number(exchangeId);

  const myExchanges = await ExchangeRequest.findAll({
    where: exchangeWhere,
    attributes: ['id'],
    raw: true,
  });

  const exchangeIds = myExchanges.map((e) => e.id);
  if (exchangeIds.length === 0) return [];

  return ExchangeSession.findAll({
    where: { exchangeId: { [Op.in]: exchangeIds } },
    include: SESSION_INCLUDES,
    order: [
      ['sessionDate', 'ASC'],
      ['startTime', 'ASC'],
    ],
  });
};

// Schedules a learning session inside an accepted or in-progress exchange
const createSession = async (userId, data) => {
  const exchange = await ExchangeRequest.findByPk(Number(data.exchangeId), {
    include: [
      { model: User, as: 'sender', attributes: ['id', 'name'] },
      { model: User, as: 'receiver', attributes: ['id', 'name'] },
      { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
    ],
  });

  if (!exchange) {
    throw ApiError.notFound('Exchange not found');
  }

  const isParticipant = exchange.senderId === userId || exchange.receiverId === userId;
  if (!isParticipant) {
    throw ApiError.forbidden('Only exchange participants can schedule sessions');
  }

  if (!['ACCEPTED', 'IN_PROGRESS'].includes(exchange.status)) {
    throw ApiError.badRequest('Sessions can only be scheduled for accepted or in-progress exchanges');
  }

  const session = await ExchangeSession.create({
    exchangeId: exchange.id,
    createdBy: userId,
    sessionDate: data.sessionDate,
    startTime: data.startTime,
    endTime: data.endTime,
    format: data.format,
    locationOrLink: data.locationOrLink ? data.locationOrLink.trim() : null,
    agenda: data.agenda ? data.agenda.trim() : null,
    status: 'SCHEDULED',
  });

  // Automatically move an ACCEPTED exchange to IN_PROGRESS on first session
  if (exchange.status === 'ACCEPTED') {
    await exchange.update({ status: 'IN_PROGRESS' });
  }

  const partnerId = exchange.senderId === userId ? exchange.receiverId : exchange.senderId;
  const actorName = exchange.senderId === userId ? exchange.sender?.name : exchange.receiver?.name;

  await notifySafe({
    userId: partnerId,
    type: 'SESSION_SCHEDULED',
    title: 'Learning session scheduled',
    message: `${actorName} scheduled a session for "${exchange.requestedSkill?.title}" on ${data.sessionDate} at ${data.startTime.slice(0, 5)} (${exchange.reference}).`,
    link: `/dashboard/sessions?exchangeId=${exchange.id}`,
  });

  return ExchangeSession.findByPk(session.id, { include: SESSION_INCLUDES });
};

// Updates a session's status to COMPLETED or CANCELLED
const updateSessionStatus = async (sessionId, userId, status) => {
  const session = await ExchangeSession.findByPk(sessionId, {
    include: [
      {
        model: ExchangeRequest,
        as: 'exchange',
        include: [
          { model: User, as: 'sender', attributes: ['id', 'name'] },
          { model: User, as: 'receiver', attributes: ['id', 'name'] },
          { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
        ],
      },
    ],
  });

  if (!session || !session.exchange) {
    throw ApiError.notFound('Session not found');
  }

  const { exchange } = session;
  const isParticipant = exchange.senderId === userId || exchange.receiverId === userId;
  if (!isParticipant) {
    throw ApiError.forbidden('Only exchange participants can update this session');
  }

  if (session.status !== 'SCHEDULED') {
    throw ApiError.badRequest('Only scheduled sessions can be updated');
  }

  await session.update({ status });

  const partnerId = exchange.senderId === userId ? exchange.receiverId : exchange.senderId;
  const actorName = exchange.senderId === userId ? exchange.sender?.name : exchange.receiver?.name;

  await notifySafe({
    userId: partnerId,
    type: status === 'CANCELLED' ? 'SESSION_CANCELLED' : 'SESSION_COMPLETED',
    title: status === 'CANCELLED' ? 'Session cancelled' : 'Session marked completed',
    message: `${actorName} marked the ${session.sessionDate} session for "${exchange.requestedSkill?.title}" as ${status.toLowerCase()}.`,
    link: `/dashboard/sessions?exchangeId=${exchange.id}`,
  });

  return ExchangeSession.findByPk(session.id, { include: SESSION_INCLUDES });
};

// Count of upcoming scheduled sessions for the Dashboard Overview
const countUpcomingSessions = async (userId) => {
  const today = new Date().toISOString().slice(0, 10);
  const myExchanges = await ExchangeRequest.findAll({
    where: {
      [Op.or]: [{ senderId: userId }, { receiverId: userId }],
      status: { [Op.in]: ['ACCEPTED', 'IN_PROGRESS'] },
    },
    attributes: ['id'],
    raw: true,
  });

  const ids = myExchanges.map((e) => e.id);
  if (!ids.length) return 0;

  return ExchangeSession.count({
    where: {
      exchangeId: { [Op.in]: ids },
      status: 'SCHEDULED',
      sessionDate: { [Op.gte]: today },
    },
  });
};

module.exports = {
  listMySessions,
  createSession,
  updateSessionStatus,
  countUpcomingSessions,
};

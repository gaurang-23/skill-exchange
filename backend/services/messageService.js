const { Op } = require('sequelize');
const {
  Message,
  ExchangeRequest,
  SkillListing,
  User,
  UserProfile,
  Notification,
} = require('../models');
const ApiError = require('../utils/ApiError');

// Lists all exchanges the user participates in that can have messages, with last message & unread count
const listConversations = async (userId) => {
  const exchanges = await ExchangeRequest.findAll({
    where: {
      [Op.or]: [{ senderId: userId }, { receiverId: userId }],
    },
    attributes: ['id', 'reference', 'status', 'senderId', 'receiverId', 'updatedAt'],
    include: [
      {
        model: User,
        as: 'sender',
        attributes: ['id', 'name'],
        include: [{ model: UserProfile, as: 'profile', attributes: ['avatarUrl'] }],
      },
      {
        model: User,
        as: 'receiver',
        attributes: ['id', 'name'],
        include: [{ model: UserProfile, as: 'profile', attributes: ['avatarUrl'] }],
      },
      { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
    ],
    order: [['updatedAt', 'DESC']],
  });

  if (exchanges.length === 0) return [];

  const exchangeIds = exchanges.map((e) => e.id);
  const allMessages = await Message.findAll({
    where: { exchangeId: { [Op.in]: exchangeIds } },
    attributes: ['id', 'exchangeId', 'senderId', 'body', 'readAt', 'createdAt'],
    order: [['createdAt', 'DESC']],
    raw: true,
  });

  const lastMessageByExchange = {};
  const unreadByExchange = {};

  allMessages.forEach((msg) => {
    if (!lastMessageByExchange[msg.exchangeId]) {
      lastMessageByExchange[msg.exchangeId] = msg;
    }
    if (msg.senderId !== userId && !msg.readAt) {
      unreadByExchange[msg.exchangeId] = (unreadByExchange[msg.exchangeId] || 0) + 1;
    }
  });

  return exchanges
    .map((ex) => {
      const plain = ex.toJSON();
      const partner = plain.senderId === userId ? plain.receiver : plain.sender;
      return {
        exchangeId: plain.id,
        reference: plain.reference,
        status: plain.status,
        skillTitle: plain.requestedSkill?.title || 'Skill Exchange',
        partner,
        lastMessage: lastMessageByExchange[plain.id] || null,
        unreadCount: unreadByExchange[plain.id] || 0,
        lastActivityAt: lastMessageByExchange[plain.id]?.createdAt || plain.updatedAt,
      };
    })
    .sort((a, b) => new Date(b.lastActivityAt) - new Date(a.lastActivityAt));
};

// Loads messages for a specific exchange in chronological order (participants only)
const getExchangeMessages = async (exchangeId, userId) => {
  const exchange = await ExchangeRequest.findByPk(exchangeId, {
    attributes: ['id', 'reference', 'status', 'senderId', 'receiverId'],
    include: [
      { model: User, as: 'sender', attributes: ['id', 'name'] },
      { model: User, as: 'receiver', attributes: ['id', 'name'] },
      { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
    ],
  });

  if (!exchange) {
    throw ApiError.notFound('Exchange not found');
  }

  if (exchange.senderId !== userId && exchange.receiverId !== userId) {
    throw ApiError.forbidden('You do not have access to this conversation');
  }

  // Mark unread messages from the partner as read
  await Message.update(
    { readAt: new Date() },
    {
      where: {
        exchangeId,
        senderId: { [Op.ne]: userId },
        readAt: null,
      },
    }
  );

  const messages = await Message.findAll({
    where: { exchangeId },
    include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
    order: [['createdAt', 'ASC']],
  });

  return { exchange, messages };
};

// Sends a message inside an exchange (participants only)
const sendMessage = async (exchangeId, userId, bodyText) => {
  const exchange = await ExchangeRequest.findByPk(exchangeId, {
    include: [
      { model: User, as: 'sender', attributes: ['id', 'name'] },
      { model: User, as: 'receiver', attributes: ['id', 'name'] },
      { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
    ],
  });

  if (!exchange) {
    throw ApiError.notFound('Exchange not found');
  }

  if (exchange.senderId !== userId && exchange.receiverId !== userId) {
    throw ApiError.forbidden('Only exchange participants can send messages here');
  }

  if (['REJECTED', 'CANCELLED'].includes(exchange.status)) {
    throw ApiError.badRequest('Cannot send messages on a declined or cancelled exchange');
  }

  const created = await Message.create({
    exchangeId,
    senderId: userId,
    body: bodyText.trim(),
  });

  const partnerId = exchange.senderId === userId ? exchange.receiverId : exchange.senderId;
  const senderName = exchange.senderId === userId ? exchange.sender?.name : exchange.receiver?.name;

  try {
    await Notification.create({
      userId: partnerId,
      type: 'NEW_MESSAGE',
      title: `New message from ${senderName}`,
      message: `${bodyText.trim().slice(0, 120)}${bodyText.trim().length > 120 ? '...' : ''}`,
      link: `/dashboard/messages?exchangeId=${exchange.id}`,
      isRead: false,
    });
  } catch (err) {
    console.error('[notification] Failed to create message notification:', err.message);
  }

  return Message.findByPk(created.id, {
    include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
  });
};

module.exports = { listConversations, getExchangeMessages, sendMessage };

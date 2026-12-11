const { Op } = require('sequelize');
const {
  Review,
  ExchangeRequest,
  SkillListing,
  User,
  UserProfile,
  Notification,
} = require('../models');
const ApiError = require('../utils/ApiError');

const REVIEW_INCLUDES = [
  {
    model: User,
    as: 'reviewer',
    attributes: ['id', 'name'],
    include: [{ model: UserProfile, as: 'profile', attributes: ['avatarUrl'] }],
  },
  {
    model: User,
    as: 'reviewee',
    attributes: ['id', 'name'],
    include: [{ model: UserProfile, as: 'profile', attributes: ['avatarUrl'] }],
  },
  {
    model: ExchangeRequest,
    as: 'exchange',
    attributes: ['id', 'reference'],
    include: [{ model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] }],
  },
];

// Submits a review for a completed exchange (one per participant per exchange)
const createReview = async (reviewerId, { exchangeId, rating, comment }) => {
  const exchange = await ExchangeRequest.findByPk(Number(exchangeId), {
    include: [
      { model: User, as: 'sender', attributes: ['id', 'name'] },
      { model: User, as: 'receiver', attributes: ['id', 'name'] },
      { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
    ],
  });

  if (!exchange) {
    throw ApiError.notFound('Exchange not found');
  }

  const isSender = exchange.senderId === reviewerId;
  const isReceiver = exchange.receiverId === reviewerId;
  if (!isSender && !isReceiver) {
    throw ApiError.forbidden('Only participants of this exchange can submit a review');
  }

  if (exchange.status !== 'COMPLETED') {
    throw ApiError.badRequest('Reviews can only be submitted after an exchange is completed');
  }

  const existing = await Review.findOne({ where: { exchangeId: exchange.id, reviewerId } });
  if (existing) {
    throw ApiError.conflict('You have already reviewed this exchange');
  }

  const revieweeId = isSender ? exchange.receiverId : exchange.senderId;
  const reviewerName = isSender ? exchange.sender?.name : exchange.receiver?.name;

  const created = await Review.create({
    exchangeId: exchange.id,
    reviewerId,
    revieweeId,
    rating: Number(rating),
    comment: comment ? comment.trim() : null,
    status: 'VISIBLE',
  });

  try {
    await Notification.create({
      userId: revieweeId,
      type: 'NEW_REVIEW',
      title: 'You received a new review',
      message: `${reviewerName} rated your exchange for "${exchange.requestedSkill?.title}" ${rating}/5.`,
      link: '/dashboard/reviews',
      isRead: false,
    });
  } catch (err) {
    console.error('[notification] Failed to create review notification:', err.message);
  }

  return Review.findByPk(created.id, { include: REVIEW_INCLUDES });
};

// Public visible reviews for a member profile
const listPublicReviewsForUser = async (userId) => {
  return Review.findAll({
    where: { revieweeId: userId, status: 'VISIBLE' },
    include: REVIEW_INCLUDES,
    order: [['createdAt', 'DESC']],
  });
};

// Dashboard reviews view: received, written, and completed exchanges awaiting a review
const getMyReviewsOverview = async (userId) => {
  const [received, written, completedExchanges] = await Promise.all([
    Review.findAll({
      where: { revieweeId: userId, status: 'VISIBLE' },
      include: REVIEW_INCLUDES,
      order: [['createdAt', 'DESC']],
    }),
    Review.findAll({
      where: { reviewerId: userId },
      include: REVIEW_INCLUDES,
      order: [['createdAt', 'DESC']],
    }),
    ExchangeRequest.findAll({
      where: {
        status: 'COMPLETED',
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
      },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name'] },
        { model: User, as: 'receiver', attributes: ['id', 'name'] },
        { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
      ],
      order: [['completedAt', 'DESC']],
    }),
  ]);

  const reviewedExchangeIds = new Set(written.map((r) => r.exchangeId));
  const pendingReviewExchanges = completedExchanges.filter((ex) => !reviewedExchangeIds.has(ex.id));

  return { received, written, pendingReviewExchanges };
};

module.exports = {
  createReview,
  listPublicReviewsForUser,
  getMyReviewsOverview,
  REVIEW_INCLUDES,
};

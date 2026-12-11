const { Op } = require('sequelize');
const {
  User,
  UserProfile,
  City,
  SkillCategory,
  SkillListing,
  ExchangeRequest,
  Review,
  Report,
} = require('../models');
const ApiError = require('../utils/ApiError');

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Real platform statistics computed from MySQL
const getPlatformStats = async () => {
  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    totalCategories,
    activeListings,
    totalListings,
    totalExchanges,
    pendingExchanges,
    completedExchanges,
    openReports,
    totalReviews,
    recentExchanges,
    recentReports,
  ] = await Promise.all([
    User.count({ where: { role: 'USER' } }),
    User.count({ where: { role: 'USER', status: 'ACTIVE' } }),
    User.count({ where: { role: 'USER', status: 'SUSPENDED' } }),
    SkillCategory.count(),
    SkillListing.count({ where: { status: 'ACTIVE' } }),
    SkillListing.count(),
    ExchangeRequest.count(),
    ExchangeRequest.count({ where: { status: 'PENDING' } }),
    ExchangeRequest.count({ where: { status: 'COMPLETED' } }),
    Report.count({ where: { status: 'OPEN' } }),
    Review.count({ where: { status: 'VISIBLE' } }),
    ExchangeRequest.findAll({
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name'] },
        { model: User, as: 'receiver', attributes: ['id', 'name'] },
        { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 6,
    }),
    Report.findAll({
      where: { status: 'OPEN' },
      include: [
        { model: User, as: 'reporter', attributes: ['id', 'name'] },
        { model: User, as: 'reportedUser', attributes: ['id', 'name'] },
        { model: SkillListing, as: 'skillListing', attributes: ['id', 'title'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 6,
    }),
  ]);

  return {
    counts: {
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalCategories,
      activeListings,
      totalListings,
      totalExchanges,
      pendingExchanges,
      completedExchanges,
      openReports,
      totalReviews,
    },
    recentExchanges,
    recentReports,
  };
};

// --- Users ---

const listUsers = async ({ q, status } = {}) => {
  const where = {};
  if (status && ['ACTIVE', 'SUSPENDED'].includes(status)) where.status = status;
  if (q && q.trim()) {
    const pattern = `%${q.trim()}%`;
    where[Op.or] = [{ name: { [Op.like]: pattern } }, { email: { [Op.like]: pattern } }];
  }

  return User.findAll({
    where,
    include: [
      {
        model: UserProfile,
        as: 'profile',
        attributes: ['cityId'],
        include: [{ model: City, as: 'city', attributes: ['id', 'name'] }],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
};

const updateUserStatus = async (adminId, targetUserId, status) => {
  if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
    throw ApiError.badRequest('Status must be ACTIVE or SUSPENDED');
  }
  if (adminId === targetUserId) {
    throw ApiError.badRequest('You cannot suspend your own administrator account');
  }

  const user = await User.findByPk(targetUserId);
  if (!user) throw ApiError.notFound('User not found');

  await user.update({ status });
  return user;
};

// --- Categories ---

const listAllCategories = async () => {
  return SkillCategory.findAll({ order: [['name', 'ASC']] });
};

const createCategory = async ({ name, description }) => {
  const slug = toSlug(name);
  const existing = await SkillCategory.findOne({ where: { [Op.or]: [{ name: name.trim() }, { slug }] } });
  if (existing) throw ApiError.conflict('A category with this name already exists');

  return SkillCategory.create({
    name: name.trim(),
    slug,
    description: description ? description.trim() : null,
    isActive: true,
  });
};

const updateCategory = async (categoryId, { name, description }) => {
  const category = await SkillCategory.findByPk(categoryId);
  if (!category) throw ApiError.notFound('Category not found');

  const slug = toSlug(name);
  const duplicate = await SkillCategory.findOne({
    where: {
      id: { [Op.ne]: categoryId },
      [Op.or]: [{ name: name.trim() }, { slug }],
    },
  });
  if (duplicate) throw ApiError.conflict('Another category with this name already exists');

  await category.update({
    name: name.trim(),
    slug,
    description: description ? description.trim() : null,
  });
  return category;
};

const toggleCategoryStatus = async (categoryId, isActive) => {
  const category = await SkillCategory.findByPk(categoryId);
  if (!category) throw ApiError.notFound('Category not found');
  await category.update({ isActive: Boolean(isActive) });
  return category;
};

// --- Skill Listings Moderation ---

const listAllSkills = async ({ status, q } = {}) => {
  const where = {};
  if (status && ['ACTIVE', 'INACTIVE', 'REMOVED'].includes(status)) where.status = status;
  if (q && q.trim()) where.title = { [Op.like]: `%${q.trim()}%` };

  return SkillListing.findAll({
    where,
    include: [
      { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
      { model: SkillCategory, as: 'category', attributes: ['id', 'name'] },
      { model: City, as: 'city', attributes: ['id', 'name'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
};

const moderateSkillStatus = async (skillId, status) => {
  if (!['ACTIVE', 'INACTIVE', 'REMOVED'].includes(status)) {
    throw ApiError.badRequest('Status must be ACTIVE, INACTIVE, or REMOVED');
  }
  const listing = await SkillListing.findByPk(skillId);
  if (!listing) throw ApiError.notFound('Skill listing not found');
  await listing.update({ status });
  return listing;
};

// --- Exchanges Monitoring ---

const listAllExchanges = async ({ status } = {}) => {
  const where = {};
  if (status && ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'IN_PROGRESS', 'COMPLETED'].includes(status)) {
    where.status = status;
  }

  return ExchangeRequest.findAll({
    where,
    include: [
      { model: User, as: 'sender', attributes: ['id', 'name'] },
      { model: User, as: 'receiver', attributes: ['id', 'name'] },
      { model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] },
      { model: SkillListing, as: 'offeredSkill', attributes: ['id', 'title'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
};

// --- Reports Moderation ---

const listAllReports = async ({ status } = {}) => {
  const where = {};
  if (status && ['OPEN', 'RESOLVED', 'DISMISSED'].includes(status)) where.status = status;

  return Report.findAll({
    where,
    include: [
      { model: User, as: 'reporter', attributes: ['id', 'name'] },
      { model: User, as: 'reportedUser', attributes: ['id', 'name'] },
      { model: SkillListing, as: 'skillListing', attributes: ['id', 'title'] },
      { model: Review, as: 'review', attributes: ['id', 'rating', 'comment'] },
      { model: User, as: 'resolver', attributes: ['id', 'name'] },
    ],
    order: [['createdAt', 'DESC']],
  });
};

const resolveReport = async (reportId, adminId, { status, adminNote }) => {
  const report = await Report.findByPk(reportId);
  if (!report) throw ApiError.notFound('Report not found');

  await report.update({
    status,
    adminNote: adminNote ? adminNote.trim() : null,
    resolvedBy: status === 'OPEN' ? null : adminId,
    resolvedAt: status === 'OPEN' ? null : new Date(),
  });
  return report;
};

// --- Reviews Moderation ---

const listAllReviews = async ({ status } = {}) => {
  const where = {};
  if (status && ['VISIBLE', 'HIDDEN'].includes(status)) where.status = status;

  return Review.findAll({
    where,
    include: [
      { model: User, as: 'reviewer', attributes: ['id', 'name'] },
      { model: User, as: 'reviewee', attributes: ['id', 'name'] },
      {
        model: ExchangeRequest,
        as: 'exchange',
        attributes: ['id', 'reference'],
        include: [{ model: SkillListing, as: 'requestedSkill', attributes: ['id', 'title'] }],
      },
    ],
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
};

const moderateReviewStatus = async (reviewId, status) => {
  if (!['VISIBLE', 'HIDDEN'].includes(status)) {
    throw ApiError.badRequest('Status must be VISIBLE or HIDDEN');
  }
  const review = await Review.findByPk(reviewId);
  if (!review) throw ApiError.notFound('Review not found');
  await review.update({ status });
  return review;
};

module.exports = {
  getPlatformStats,
  listUsers,
  updateUserStatus,
  listAllCategories,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
  listAllSkills,
  moderateSkillStatus,
  listAllExchanges,
  listAllReports,
  resolveReport,
  listAllReviews,
  moderateReviewStatus,
};

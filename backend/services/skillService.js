const { Op, Sequelize } = require('sequelize');
const {
  SkillListing,
  WantedSkill,
  SkillCategory,
  User,
  UserProfile,
  City,
  Locality,
  Review,
  ExchangeRequest,
} = require('../models');
const ApiError = require('../utils/ApiError');
const getPagination = require('../utils/pagination');

const LISTING_INCLUDES = [
  { model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
  { model: City, as: 'city', attributes: ['id', 'name', 'slug', 'state'] },
  { model: Locality, as: 'locality', attributes: ['id', 'name', 'cityId'] },
  {
    model: User,
    as: 'owner',
    attributes: ['id', 'name'],
    where: { status: 'ACTIVE' },
    include: [
      {
        model: UserProfile,
        as: 'profile',
        attributes: ['avatarUrl', 'headline', 'languages'],
      },
    ],
  },
];

// Computes average rating and review count for a set of user IDs in one SQL query
const getRatingMapForUsers = async (userIds) => {
  if (!userIds.length) return {};

  const rows = await Review.findAll({
    where: { revieweeId: { [Op.in]: userIds }, status: 'VISIBLE' },
    attributes: [
      'revieweeId',
      [Sequelize.fn('AVG', Sequelize.col('rating')), 'averageRating'],
      [Sequelize.fn('COUNT', Sequelize.col('id')), 'reviewCount'],
    ],
    group: ['reviewee_id'],
    raw: true,
  });

  const map = {};
  rows.forEach((r) => {
    map[r.revieweeId] = {
      averageRating: r.averageRating ? Number(Number(r.averageRating).toFixed(1)) : null,
      reviewCount: Number(r.reviewCount) || 0,
    };
  });
  return map;
};

const attachRatingsToListings = async (listings) => {
  const ownerIds = [...new Set(listings.map((item) => item.userId))];
  const ratingMap = await getRatingMapForUsers(ownerIds);

  return listings.map((item) => {
    const plain = typeof item.toJSON === 'function' ? item.toJSON() : { ...item };
    const stats = ratingMap[plain.userId] || { averageRating: null, reviewCount: 0 };
    plain.ownerRating = stats.averageRating;
    plain.ownerReviewCount = stats.reviewCount;
    return plain;
  });
};

// Validates category, city, and locality references for an offered skill
const validateListingReferences = async ({ categoryId, teachingFormat, cityId, localityId }) => {
  const category = await SkillCategory.findByPk(categoryId);
  if (!category || !category.isActive) {
    throw ApiError.badRequest('Selected skill category does not exist or is inactive');
  }

  let parsedCityId = cityId ? Number(cityId) : null;
  let parsedLocalityId = localityId ? Number(localityId) : null;

  if ((teachingFormat === 'IN_PERSON' || teachingFormat === 'BOTH') && !parsedCityId) {
    throw ApiError.badRequest('City is required for in-person or hybrid skill listings');
  }

  if (parsedCityId) {
    const city = await City.findByPk(parsedCityId);
    if (!city) throw ApiError.badRequest('Selected city does not exist');
  } else {
    parsedLocalityId = null;
  }

  if (parsedLocalityId) {
    const locality = await Locality.findByPk(parsedLocalityId);
    if (!locality) throw ApiError.badRequest('Selected locality does not exist');
    if (parsedCityId && locality.cityId !== parsedCityId) {
      throw ApiError.badRequest('Selected locality does not belong to the selected city');
    }
  }

  return { parsedCityId, parsedLocalityId };
};

// Public discovery endpoint with backend search, filtering, sorting, and pagination
const listPublicSkills = async (query) => {
  const { page, limit, offset } = getPagination(query, 12, 50);
  const andConditions = [{ status: 'ACTIVE' }];

  // Keyword search on title and description
  if (query.q && query.q.trim()) {
    const pattern = `%${query.q.trim()}%`;
    andConditions.push({
      [Op.or]: [{ title: { [Op.like]: pattern } }, { description: { [Op.like]: pattern } }],
    });
  }

  // Category filter (accepts numeric id or slug)
  if (query.category && query.category.trim()) {
    const rawCat = query.category.trim();
    if (/^\d+$/.test(rawCat)) {
      andConditions.push({ categoryId: Number(rawCat) });
    } else {
      const cat = await SkillCategory.findOne({ where: { slug: rawCat } });
      if (!cat) {
        return { rows: [], count: 0, page, limit };
      }
      andConditions.push({ categoryId: cat.id });
    }
  }

  if (query.level && query.level.trim()) {
    andConditions.push({ experienceLevel: query.level.trim().toUpperCase() });
  }

  if (query.format && query.format.trim()) {
    andConditions.push({ teachingFormat: query.format.trim().toUpperCase() });
  }

  if (query.language && query.language.trim()) {
    andConditions.push({ language: { [Op.like]: `%${query.language.trim()}%` } });
  }

  // City & locality filter, optionally including online-only listings from any city
  const includeOnline = query.includeOnline !== 'false';
  let resolvedCityId = null;
  if (query.city && query.city.trim() && query.city.trim() !== 'all') {
    const rawCity = query.city.trim();
    if (/^\d+$/.test(rawCity)) {
      resolvedCityId = Number(rawCity);
    } else {
      const city = await City.findOne({ where: { slug: rawCity } });
      if (!city) {
        return { rows: [], count: 0, page, limit };
      }
      resolvedCityId = city.id;
    }
  }

  const resolvedLocalityId =
    query.locality && /^\d+$/.test(String(query.locality)) ? Number(query.locality) : null;

  if (resolvedCityId) {
    const localCondition = resolvedLocalityId
      ? { cityId: resolvedCityId, localityId: resolvedLocalityId }
      : { cityId: resolvedCityId };

    if (includeOnline && query.format?.toUpperCase() !== 'IN_PERSON') {
      andConditions.push({
        [Op.or]: [localCondition, { teachingFormat: 'ONLINE' }],
      });
    } else {
      andConditions.push(localCondition);
    }
  } else if (resolvedLocalityId) {
    andConditions.push({ localityId: resolvedLocalityId });
  }

  // Minimum user rating filter computed via SQL subquery on visible reviews
  const minRating = parseFloat(query.minRating);
  if (!Number.isNaN(minRating) && minRating > 0 && minRating <= 5) {
    andConditions.push(
      Sequelize.literal(
        `COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.reviewee_id = SkillListing.user_id AND r.status = 'VISIBLE'), 0) >= ${Number(
          minRating
        )}`
      )
    );
  }

  // Sorting
  let order = [['createdAt', 'DESC']];
  switch (query.sort) {
    case 'oldest':
      order = [['createdAt', 'ASC']];
      break;
    case 'title_asc':
      order = [['title', 'ASC']];
      break;
    case 'rating_desc':
      order = [
        [
          Sequelize.literal(
            "COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.reviewee_id = SkillListing.user_id AND r.status = 'VISIBLE'), 0)"
          ),
          'DESC',
        ],
        ['createdAt', 'DESC'],
      ];
      break;
    default:
      order = [['createdAt', 'DESC']];
  }

  const { rows, count } = await SkillListing.findAndCountAll({
    where: { [Op.and]: andConditions },
    include: LISTING_INCLUDES,
    order,
    limit,
    offset,
    distinct: true,
  });

  const enriched = await attachRatingsToListings(rows);
  return { rows: enriched, count, page, limit };
};

// Public detail for a single offered skill listing
const getSkillById = async (id) => {
  const listing = await SkillListing.findOne({
    where: { id, status: 'ACTIVE' },
    include: [
      { model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: City, as: 'city', attributes: ['id', 'name', 'slug', 'state'] },
      { model: Locality, as: 'locality', attributes: ['id', 'name', 'cityId'] },
      {
        model: User,
        as: 'owner',
        attributes: ['id', 'name', 'createdAt'],
        where: { status: 'ACTIVE' },
        include: [
          {
            model: UserProfile,
            as: 'profile',
            attributes: ['avatarUrl', 'headline', 'bio', 'languages', 'preferredFormat'],
            include: [
              { model: City, as: 'city', attributes: ['id', 'name', 'slug', 'state'] },
              { model: Locality, as: 'locality', attributes: ['id', 'name'] },
            ],
          },
        ],
      },
    ],
  });

  if (!listing) {
    throw ApiError.notFound('Skill listing not found');
  }

  const [enriched] = await attachRatingsToListings([listing]);
  return enriched;
};

// --- Logged-in user's own offered skills ---

const listMyOfferedSkills = async (userId) => {
  return SkillListing.findAll({
    where: { userId, status: { [Op.ne]: 'REMOVED' } },
    include: [
      { model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: City, as: 'city', attributes: ['id', 'name', 'slug', 'state'] },
      { model: Locality, as: 'locality', attributes: ['id', 'name'] },
    ],
    order: [['createdAt', 'DESC']],
  });
};

const createOfferedSkill = async (userId, data) => {
  const { parsedCityId, parsedLocalityId } = await validateListingReferences(data);

  const created = await SkillListing.create({
    userId,
    categoryId: Number(data.categoryId),
    title: data.title.trim(),
    description: data.description.trim(),
    experienceLevel: data.experienceLevel,
    teachingFormat: data.teachingFormat,
    language: data.language.trim(),
    cityId: parsedCityId,
    localityId: parsedLocalityId,
    availability: Array.isArray(data.availability) ? [...new Set(data.availability)] : [],
    availabilityNote: data.availabilityNote ? data.availabilityNote.trim() : null,
    imageUrl: data.imageUrl ? data.imageUrl.trim() : null,
    portfolioUrl: data.portfolioUrl ? data.portfolioUrl.trim() : null,
    status: 'ACTIVE',
  });

  return SkillListing.findByPk(created.id, {
    include: [
      { model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: City, as: 'city', attributes: ['id', 'name', 'slug', 'state'] },
      { model: Locality, as: 'locality', attributes: ['id', 'name'] },
    ],
  });
};

const updateOfferedSkill = async (userId, listingId, data) => {
  const listing = await SkillListing.findByPk(listingId);
  if (!listing || listing.status === 'REMOVED') {
    throw ApiError.notFound('Skill listing not found');
  }
  if (listing.userId !== userId) {
    throw ApiError.forbidden('You can only edit your own skill listings');
  }

  const { parsedCityId, parsedLocalityId } = await validateListingReferences(data);

  await listing.update({
    categoryId: Number(data.categoryId),
    title: data.title.trim(),
    description: data.description.trim(),
    experienceLevel: data.experienceLevel,
    teachingFormat: data.teachingFormat,
    language: data.language.trim(),
    cityId: parsedCityId,
    localityId: parsedLocalityId,
    availability: Array.isArray(data.availability) ? [...new Set(data.availability)] : [],
    availabilityNote: data.availabilityNote ? data.availabilityNote.trim() : null,
    imageUrl: data.imageUrl ? data.imageUrl.trim() : null,
    portfolioUrl: data.portfolioUrl ? data.portfolioUrl.trim() : null,
  });

  return SkillListing.findByPk(listing.id, {
    include: [
      { model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: City, as: 'city', attributes: ['id', 'name', 'slug', 'state'] },
      { model: Locality, as: 'locality', attributes: ['id', 'name'] },
    ],
  });
};

const updateOfferedSkillStatus = async (userId, listingId, status) => {
  const listing = await SkillListing.findByPk(listingId);
  if (!listing || listing.status === 'REMOVED') {
    throw ApiError.notFound('Skill listing not found');
  }
  if (listing.userId !== userId) {
    throw ApiError.forbidden('You can only update your own skill listings');
  }

  await listing.update({ status });
  return listing;
};

const deleteOfferedSkill = async (userId, listingId) => {
  const listing = await SkillListing.findByPk(listingId);
  if (!listing || listing.status === 'REMOVED') {
    throw ApiError.notFound('Skill listing not found');
  }
  if (listing.userId !== userId) {
    throw ApiError.forbidden('You can only delete your own skill listings');
  }

  // Never delete a listing that is part of exchange history; deactivate it instead
  const linkedExchange = await ExchangeRequest.findOne({
    where: {
      [Op.or]: [{ requestedSkillId: listingId }, { offeredSkillId: listingId }],
    },
  });

  if (linkedExchange) {
    await listing.update({ status: 'INACTIVE' });
    return { deactivatedOnly: true };
  }

  await listing.destroy();
  return { deactivatedOnly: false };
};

// --- Logged-in user's own wanted skills ---

const listMyWantedSkills = async (userId) => {
  return WantedSkill.findAll({
    where: { userId },
    include: [{ model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
    order: [['createdAt', 'DESC']],
  });
};

const createWantedSkill = async (userId, data) => {
  const category = await SkillCategory.findByPk(data.categoryId);
  if (!category || !category.isActive) {
    throw ApiError.badRequest('Selected skill category does not exist or is inactive');
  }

  const created = await WantedSkill.create({
    userId,
    categoryId: Number(data.categoryId),
    title: data.title.trim(),
    preferredFormat: data.preferredFormat || 'BOTH',
    notes: data.notes ? data.notes.trim() : null,
    isActive: true,
  });

  return WantedSkill.findByPk(created.id, {
    include: [{ model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
  });
};

const updateWantedSkill = async (userId, wantedId, data) => {
  const wanted = await WantedSkill.findByPk(wantedId);
  if (!wanted) {
    throw ApiError.notFound('Wanted skill not found');
  }
  if (wanted.userId !== userId) {
    throw ApiError.forbidden('You can only edit your own wanted skills');
  }

  const category = await SkillCategory.findByPk(data.categoryId);
  if (!category || !category.isActive) {
    throw ApiError.badRequest('Selected skill category does not exist or is inactive');
  }

  await wanted.update({
    categoryId: Number(data.categoryId),
    title: data.title.trim(),
    preferredFormat: data.preferredFormat || 'BOTH',
    notes: data.notes ? data.notes.trim() : null,
  });

  return WantedSkill.findByPk(wanted.id, {
    include: [{ model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
  });
};

const deleteWantedSkill = async (userId, wantedId) => {
  const wanted = await WantedSkill.findByPk(wantedId);
  if (!wanted) {
    throw ApiError.notFound('Wanted skill not found');
  }
  if (wanted.userId !== userId) {
    throw ApiError.forbidden('You can only delete your own wanted skills');
  }

  await wanted.destroy();
};

module.exports = {
  listPublicSkills,
  getSkillById,
  listMyOfferedSkills,
  createOfferedSkill,
  updateOfferedSkill,
  updateOfferedSkillStatus,
  deleteOfferedSkill,
  listMyWantedSkills,
  createWantedSkill,
  updateWantedSkill,
  deleteWantedSkill,
  getRatingMapForUsers,
};

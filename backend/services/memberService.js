const { Op, Sequelize } = require('sequelize');
const {
  sequelize,
  User,
  UserProfile,
  City,
  Locality,
  SkillListing,
  WantedSkill,
  SkillCategory,
  ExchangeRequest,
} = require('../models');
const getPagination = require('../utils/pagination');
const { getRatingMapForUsers } = require('./skillService');
const { resolveCity } = require('./locationService');

// Counts completed exchanges for a list of users in a single grouped query
const getCompletedExchangeMap = async (userIds) => {
  if (!userIds.length) return {};

  const rows = await ExchangeRequest.findAll({
    where: {
      status: 'COMPLETED',
      [Op.or]: [{ senderId: { [Op.in]: userIds } }, { receiverId: { [Op.in]: userIds } }],
    },
    attributes: ['senderId', 'receiverId'],
    raw: true,
  });

  const map = {};
  rows.forEach((row) => {
    if (userIds.includes(row.senderId)) map[row.senderId] = (map[row.senderId] || 0) + 1;
    if (userIds.includes(row.receiverId)) map[row.receiverId] = (map[row.receiverId] || 0) + 1;
  });
  return map;
};

// Public member discovery with backend filtering, sorting and pagination.
// The frontend sends the selected browsing city (Wardha by default).
const listMembers = async (query, currentUserId = null) => {
  const { page, limit, offset } = getPagination(query, 12, 50);

  const city = await resolveCity(query.city);
  if (city === undefined) {
    return { rows: [], count: 0, page, limit };
  }

  const userWhere = { role: 'USER', status: 'ACTIVE' };
  const andConditions = [];

  // Do not show the logged-in user in their own discovery list
  if (currentUserId) {
    userWhere.id = { [Op.ne]: currentUserId };
  }

  const profileWhere = {};
  if (city) profileWhere.cityId = city.id;
  if (query.locality && /^\d+$/.test(String(query.locality))) {
    profileWhere.localityId = Number(query.locality);
  }

  // Search by member name or by the title of a skill they teach
  if (query.q && query.q.trim()) {
    const term = query.q.trim();
    const escaped = sequelize.escape(`%${term}%`);
    andConditions.push({
      [Op.or]: [
        { name: { [Op.like]: `%${term}%` } },
        Sequelize.literal(
          `EXISTS (SELECT 1 FROM skill_listings sl WHERE sl.user_id = User.id AND sl.status = 'ACTIVE' AND sl.title LIKE ${escaped})`
        ),
      ],
    });
  }

  // Members who teach at least one active skill in the chosen category
  if (query.category && query.category.trim()) {
    const raw = query.category.trim();
    const category = /^\d+$/.test(raw)
      ? await SkillCategory.findByPk(Number(raw))
      : await SkillCategory.findOne({ where: { slug: raw } });
    if (!category) return { rows: [], count: 0, page, limit };

    andConditions.push(
      Sequelize.literal(
        `EXISTS (SELECT 1 FROM skill_listings sl WHERE sl.user_id = User.id AND sl.status = 'ACTIVE' AND sl.category_id = ${Number(
          category.id
        )})`
      )
    );
  }

  // Preferred teaching format on the profile (BOTH is compatible with everything)
  if (query.format && ['ONLINE', 'IN_PERSON'].includes(query.format.toUpperCase())) {
    profileWhere.preferredFormat = { [Op.in]: [query.format.toUpperCase(), 'BOTH'] };
  } else if (query.format && query.format.toUpperCase() === 'BOTH') {
    profileWhere.preferredFormat = 'BOTH';
  }

  // Only members who offer at least one skill (default) unless explicitly disabled
  if (query.withSkillsOnly !== 'false') {
    andConditions.push(
      Sequelize.literal(
        "EXISTS (SELECT 1 FROM skill_listings sl WHERE sl.user_id = User.id AND sl.status = 'ACTIVE')"
      )
    );
  }

  if (andConditions.length) userWhere[Op.and] = andConditions;

  const ratingSql =
    "COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.reviewee_id = User.id AND r.status = 'VISIBLE'), 0)";

  let order;
  switch (query.sort) {
    case 'name_asc':
      order = [['name', 'ASC']];
      break;
    case 'newest':
      order = [['createdAt', 'DESC']];
      break;
    default:
      order = [
        [Sequelize.literal(ratingSql), 'DESC'],
        ['createdAt', 'DESC'],
      ];
  }

  const { rows, count } = await User.findAndCountAll({
    where: userWhere,
    attributes: ['id', 'name', 'createdAt'],
    include: [
      {
        model: UserProfile,
        as: 'profile',
        required: true,
        where: profileWhere,
        attributes: ['avatarUrl', 'headline', 'bio', 'languages', 'preferredFormat', 'cityId', 'localityId'],
        include: [
          { model: City, as: 'city', attributes: ['id', 'name', 'slug', 'state'] },
          { model: Locality, as: 'locality', attributes: ['id', 'name'] },
        ],
      },
    ],
    order,
    limit,
    offset,
    distinct: true,
    subQuery: false,
  });

  const userIds = rows.map((u) => u.id);

  // Load skills, ratings and exchange counts for only the members on this page
  const [offered, wanted, ratingMap, completedMap] = await Promise.all([
    userIds.length
      ? SkillListing.findAll({
          where: { userId: { [Op.in]: userIds }, status: 'ACTIVE' },
          attributes: ['id', 'userId', 'title', 'experienceLevel', 'teachingFormat'],
          order: [['createdAt', 'DESC']],
        })
      : [],
    userIds.length
      ? WantedSkill.findAll({
          where: { userId: { [Op.in]: userIds }, isActive: true },
          attributes: ['id', 'userId', 'title'],
          order: [['createdAt', 'DESC']],
        })
      : [],
    getRatingMapForUsers(userIds),
    getCompletedExchangeMap(userIds),
  ]);

  const members = rows.map((user) => {
    const plain = user.toJSON();
    plain.offeredSkills = offered.filter((s) => s.userId === user.id).map((s) => s.toJSON());
    plain.wantedSkills = wanted.filter((w) => w.userId === user.id).map((w) => w.toJSON());
    plain.averageRating = ratingMap[user.id]?.averageRating ?? null;
    plain.reviewCount = ratingMap[user.id]?.reviewCount ?? 0;
    plain.completedExchanges = completedMap[user.id] || 0;
    return plain;
  });

  return { rows: members, count, page, limit };
};

module.exports = { listMembers, getCompletedExchangeMap };

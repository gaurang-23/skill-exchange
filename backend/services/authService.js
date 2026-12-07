const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { sequelize, User, UserProfile, City, Locality } = require('../models');
const ApiError = require('../utils/ApiError');
const { DEFAULT_CITY_SLUG } = require('../utils/constants');

const SALT_ROUNDS = 10;

// Includes the user's profile and location details in auth responses
const PROFILE_INCLUDE = [
  {
    model: UserProfile,
    as: 'profile',
    include: [
      { model: City, as: 'city', attributes: ['id', 'name', 'slug', 'state'] },
      { model: Locality, as: 'locality', attributes: ['id', 'name', 'cityId'] },
    ],
  },
];

const signToken = (user) => {
  if (!env.jwt.secret) {
    throw new ApiError(500, 'JWT_SECRET is not configured on the server');
  }
  return jwt.sign({ sub: user.id }, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
};

const getUserWithProfile = async (userId) => {
  return User.findByPk(userId, { include: PROFILE_INCLUDE });
};

const register = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await User.findOne({ where: { email: normalizedEmail } });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Default new profiles to Wardha if cities have been seeded
  const defaultCity = await City.findOne({ where: { slug: DEFAULT_CITY_SLUG } });

  const user = await sequelize.transaction(async (transaction) => {
    const createdUser = await User.create(
      {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'USER',
        status: 'ACTIVE',
      },
      { transaction }
    );

    await UserProfile.create(
      {
        userId: createdUser.id,
        cityId: defaultCity ? defaultCity.id : null,
        languages: ['English'],
        preferredFormat: 'BOTH',
        availability: [],
      },
      { transaction }
    );

    return createdUser;
  });

  const fullUser = await getUserWithProfile(user.id);
  const token = signToken(user);

  return { user: fullUser, token };
};

const login = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  // Explicitly use the withPassword scope so passwordHash is available for comparison
  const user = await User.scope('withPassword').findOne({ where: { email: normalizedEmail } });
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (user.status !== 'ACTIVE') {
    throw ApiError.forbidden('Your account is suspended. Please contact an administrator.');
  }

  await user.update({ lastLoginAt: new Date() });

  const fullUser = await getUserWithProfile(user.id);
  const token = signToken(user);

  return { user: fullUser, token };
};

const getMe = async (userId) => {
  const user = await getUserWithProfile(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }
  return user;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.scope('withPassword').findByPk(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await user.update({ passwordHash });
};

module.exports = { register, login, getMe, changePassword, PROFILE_INCLUDE };

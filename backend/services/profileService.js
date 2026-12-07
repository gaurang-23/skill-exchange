const { User, UserProfile, City, Locality } = require('../models');
const ApiError = require('../utils/ApiError');
const { PROFILE_INCLUDE } = require('./authService');

// Loads the logged-in user's account and profile (creates an empty profile if missing)
const getMyProfile = async (userId) => {
  let user = await User.findByPk(userId, { include: PROFILE_INCLUDE });
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  if (!user.profile) {
    await UserProfile.create({
      userId: user.id,
      languages: ['English'],
      preferredFormat: 'BOTH',
      availability: [],
    });
    user = await User.findByPk(userId, { include: PROFILE_INCLUDE });
  }

  return user;
};

// Updates the logged-in user's own name and profile fields
const updateMyProfile = async (userId, data) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  let [profile] = await UserProfile.findOrCreate({
    where: { userId },
    defaults: { languages: ['English'], preferredFormat: 'BOTH', availability: [] },
  });

  // Validate city and locality relationship when provided
  let nextCityId = data.cityId !== undefined ? (data.cityId ? Number(data.cityId) : null) : profile.cityId;
  let nextLocalityId =
    data.localityId !== undefined ? (data.localityId ? Number(data.localityId) : null) : profile.localityId;

  if (nextCityId !== null) {
    const city = await City.findByPk(nextCityId);
    if (!city) {
      throw ApiError.badRequest('Selected city does not exist');
    }
  } else {
    // Clearing the city also clears the locality
    nextLocalityId = null;
  }

  if (nextLocalityId !== null) {
    const locality = await Locality.findByPk(nextLocalityId);
    if (!locality) {
      throw ApiError.badRequest('Selected locality does not exist');
    }
    if (nextCityId !== null && locality.cityId !== nextCityId) {
      throw ApiError.badRequest('Selected locality does not belong to the selected city');
    }
  }

  if (data.name !== undefined) {
    await user.update({ name: data.name.trim() });
  }

  const profileUpdates = {
    cityId: nextCityId,
    localityId: nextLocalityId,
  };

  if (data.headline !== undefined) profileUpdates.headline = data.headline ? data.headline.trim() : null;
  if (data.bio !== undefined) profileUpdates.bio = data.bio ? data.bio.trim() : null;
  if (data.avatarUrl !== undefined) profileUpdates.avatarUrl = data.avatarUrl ? data.avatarUrl.trim() : null;
  if (data.preferredFormat !== undefined) profileUpdates.preferredFormat = data.preferredFormat;
  if (data.learningPreferences !== undefined) {
    profileUpdates.learningPreferences = data.learningPreferences ? data.learningPreferences.trim() : null;
  }

  if (data.languages !== undefined) {
    // Deduplicate and drop empty entries
    const cleaned = [...new Set(data.languages.map((l) => l.trim()).filter(Boolean))];
    profileUpdates.languages = cleaned;
  }

  if (data.availability !== undefined) {
    profileUpdates.availability = [...new Set(data.availability)];
  }

  await profile.update(profileUpdates);

  return User.findByPk(userId, { include: PROFILE_INCLUDE });
};

// Public profile view (never exposes email or private account fields)
const getPublicProfile = async (userId) => {
  const user = await User.findOne({
    where: { id: userId, status: 'ACTIVE' },
    attributes: ['id', 'name', 'createdAt'],
    include: PROFILE_INCLUDE,
  });

  if (!user) {
    throw ApiError.notFound('Member profile not found');
  }

  return user;
};

module.exports = { getMyProfile, updateMyProfile, getPublicProfile };

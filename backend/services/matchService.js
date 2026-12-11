const { Op } = require('sequelize');
const {
  User,
  UserProfile,
  City,
  Locality,
  SkillListing,
  WantedSkill,
  SkillCategory,
} = require('../models');
const { getRatingMapForUsers } = require('./skillService');
const { getCompletedExchangeMap } = require('./memberService');
const { resolveCity } = require('./locationService');

/*
  Rule-based skill matching (no AI, no external services).

  For every active listing that could teach one of my wanted skills,
  points are added for each rule it satisfies:

    Teaches a skill I want (title words match)     40
    Teaches in a category I want (category only)   25
    Owner wants a skill I teach                    20
    Compatible teaching format                     10
    In my selected city, or taught online          10
    Shared language                                10
    Overlapping availability slot                   5
    Rated 4+ or has completed exchanges             5

  Listings are sorted by total score and each rule that matched
  is returned as a plain-English reason.
*/

const STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'from', 'into', 'basics', 'basic', 'learn', 'learning',
  'beginner', 'beginners', 'intro', 'introduction', 'course', 'class', 'classes', 'skills', 'skill',
]);

// Splits a title into meaningful lowercase words, e.g. "Core Java & OOP" -> ["core", "java", "oop"]
const toKeywords = (text = '') =>
  text
    .toLowerCase()
    .split(/[^a-z0-9+#]+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));

const sharesKeyword = (a, b) => {
  const wordsA = toKeywords(a);
  const wordsB = new Set(toKeywords(b));
  return wordsA.some((word) => wordsB.has(word));
};

const formatsCompatible = (a, b) => a === 'BOTH' || b === 'BOTH' || a === b;

const getMatchesForUser = async (userId, { city: rawCity, limit = 10 } = {}) => {
  const me = await User.findByPk(userId, {
    attributes: ['id', 'name'],
    include: [
      { model: UserProfile, as: 'profile' },
      { model: WantedSkill, as: 'wantedSkills', where: { isActive: true }, required: false },
      { model: SkillListing, as: 'offeredSkills', where: { status: 'ACTIVE' }, required: false },
    ],
  });

  const wantedSkills = me?.wantedSkills || [];
  if (!me || wantedSkills.length === 0) {
    return { matches: [], reason: 'NO_WANTED_SKILLS' };
  }

  const profile = me.profile || {};
  const myOffered = me.offeredSkills || [];
  const myLanguages = (profile.languages || []).map((l) => l.toLowerCase());
  const myAvailability = profile.availability || [];
  const myFormat = profile.preferredFormat || 'BOTH';

  // City used for the "Available in your selected city" rule
  const selectedCity = await resolveCity(rawCity);
  const selectedCityId = selectedCity ? selectedCity.id : profile.cityId || null;

  // Candidate listings: same category as any wanted skill, or title shares a keyword
  const wantedCategoryIds = [...new Set(wantedSkills.map((w) => w.categoryId))];
  const keywordConditions = [...new Set(wantedSkills.flatMap((w) => toKeywords(w.title)))].map((word) => ({
    title: { [Op.like]: `%${word}%` },
  }));

  const candidates = await SkillListing.findAll({
    where: {
      status: 'ACTIVE',
      userId: { [Op.ne]: userId },
      [Op.or]: [{ categoryId: { [Op.in]: wantedCategoryIds } }, ...keywordConditions],
    },
    include: [
      { model: SkillCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: City, as: 'city', attributes: ['id', 'name', 'slug'] },
      { model: Locality, as: 'locality', attributes: ['id', 'name'] },
      {
        model: User,
        as: 'owner',
        attributes: ['id', 'name'],
        where: { status: 'ACTIVE', role: 'USER' },
        include: [
          { model: UserProfile, as: 'profile', attributes: ['avatarUrl', 'headline'] },
          { model: WantedSkill, as: 'wantedSkills', where: { isActive: true }, required: false },
        ],
      },
    ],
    limit: 200,
  });

  const ownerIds = [...new Set(candidates.map((c) => c.userId))];
  const [ratingMap, completedMap] = await Promise.all([
    getRatingMapForUsers(ownerIds),
    getCompletedExchangeMap(ownerIds),
  ]);

  const scored = candidates.map((listing) => {
    let score = 0;
    const reasons = [];

    // Rule 1: does it teach something I want?
    const titleMatch = wantedSkills.find((w) => sharesKeyword(w.title, listing.title));
    const categoryMatch = wantedSkills.find((w) => w.categoryId === listing.categoryId);
    if (titleMatch) {
      score += 40;
      reasons.push(`Offers a skill you want to learn (${titleMatch.title}).`);
    } else if (categoryMatch) {
      score += 25;
      reasons.push(`Teaches in a category you want to learn (${listing.category?.name}).`);
    }

    // Rule 2: does the owner want something I teach? (a true two-way exchange)
    const ownerWanted = listing.owner?.wantedSkills || [];
    const reciprocal = myOffered.find((mine) =>
      ownerWanted.some((theirs) => sharesKeyword(theirs.title, mine.title) || theirs.categoryId === mine.categoryId)
    );
    if (reciprocal) {
      score += 20;
      reasons.push(`Wants to learn a skill you offer (${reciprocal.title}).`);
    }

    // Rule 3: teaching format
    if (formatsCompatible(myFormat, listing.teachingFormat)) {
      score += 10;
      reasons.push('Offers your preferred teaching format.');
    }

    // Rule 4: location
    if (selectedCityId && listing.cityId === selectedCityId) {
      score += 10;
      reasons.push('Available in your selected city.');
    } else if (listing.teachingFormat === 'ONLINE' || listing.teachingFormat === 'BOTH') {
      score += listing.teachingFormat === 'ONLINE' ? 10 : 5;
      reasons.push('Teaches online, so distance is not a problem.');
    }

    // Rule 5: language
    if (listing.language && myLanguages.includes(listing.language.toLowerCase())) {
      score += 10;
      reasons.push('Matches your preferred language.');
    }

    // Rule 6: availability overlap
    const listingSlots = listing.availability || [];
    if (myAvailability.some((slot) => listingSlots.includes(slot))) {
      score += 5;
      reasons.push('Available at times that suit you.');
    }

    // Rule 7: trust signals
    const rating = ratingMap[listing.userId]?.averageRating ?? null;
    const completed = completedMap[listing.userId] || 0;
    if ((rating && rating >= 4) || completed > 0) {
      score += 5;
      reasons.push(rating && rating >= 4 ? 'Highly rated by other members.' : 'Has completed exchanges before.');
    }

    const plain = listing.toJSON();
    delete plain.owner.wantedSkills;

    return {
      score,
      reasons,
      teachesWanted: Boolean(titleMatch || categoryMatch),
      listing: { ...plain, ownerRating: rating, ownerReviewCount: ratingMap[listing.userId]?.reviewCount ?? 0 },
    };
  });

  // Keep only listings that actually teach something I want, best first
  const matches = scored
    .filter((item) => item.teachesWanted)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(Number(limit) || 10, 30))
    .map(({ teachesWanted, ...rest }) => rest);

  return { matches, reason: matches.length ? null : 'NO_MATCHES' };
};

module.exports = { getMatchesForUser, toKeywords, sharesKeyword };

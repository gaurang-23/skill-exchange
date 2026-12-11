const { Report } = require('../models');
const ApiError = require('../utils/ApiError');

// Submits a moderation report from a logged-in user
const createReport = async (reporterId, { reportedUserId, skillListingId, reviewId, reason, details }) => {
  if (!reportedUserId && !skillListingId && !reviewId) {
    throw ApiError.badRequest('A report must reference a user, a skill listing, or a review');
  }

  if (reportedUserId && Number(reportedUserId) === reporterId) {
    throw ApiError.badRequest('You cannot report yourself');
  }

  return Report.create({
    reporterId,
    reportedUserId: reportedUserId ? Number(reportedUserId) : null,
    skillListingId: skillListingId ? Number(skillListingId) : null,
    reviewId: reviewId ? Number(reviewId) : null,
    reason: reason.trim(),
    details: details ? details.trim() : null,
    status: 'OPEN',
  });
};

module.exports = { createReport };

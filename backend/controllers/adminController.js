const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const adminService = require('../services/adminService');

const parseId = (raw, label = 'ID') => {
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id) || id < 1) throw ApiError.badRequest(`Invalid ${label}`);
  return id;
};

const getStats = asyncHandler(async (req, res) => {
  const data = await adminService.getPlatformStats();
  sendSuccess(res, { message: 'Platform statistics fetched', data });
});

const listUsers = asyncHandler(async (req, res) => {
  const users = await adminService.listUsers(req.query);
  sendSuccess(res, { message: 'Users fetched', data: { users } });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const userId = parseId(req.params.id, 'user ID');
  const user = await adminService.updateUserStatus(req.user.id, userId, req.body.status);
  sendSuccess(res, { message: `User marked as ${user.status}`, data: { user } });
});

const listCategories = asyncHandler(async (req, res) => {
  const categories = await adminService.listAllCategories();
  sendSuccess(res, { message: 'Categories fetched', data: { categories } });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await adminService.createCategory(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Category created', data: { category } });
});

const updateCategory = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'category ID');
  const category = await adminService.updateCategory(id, req.body);
  sendSuccess(res, { message: 'Category updated', data: { category } });
});

const toggleCategoryStatus = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'category ID');
  const category = await adminService.toggleCategoryStatus(id, req.body.isActive);
  sendSuccess(res, { message: 'Category status updated', data: { category } });
});

const listSkills = asyncHandler(async (req, res) => {
  const skills = await adminService.listAllSkills(req.query);
  sendSuccess(res, { message: 'Skill listings fetched', data: { skills } });
});

const moderateSkillStatus = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'skill ID');
  const skill = await adminService.moderateSkillStatus(id, req.body.status);
  sendSuccess(res, { message: `Skill listing marked as ${skill.status}`, data: { skill } });
});

const listExchanges = asyncHandler(async (req, res) => {
  const exchanges = await adminService.listAllExchanges(req.query);
  sendSuccess(res, { message: 'Exchanges fetched', data: { exchanges } });
});

const listReports = asyncHandler(async (req, res) => {
  const reports = await adminService.listAllReports(req.query);
  sendSuccess(res, { message: 'Reports fetched', data: { reports } });
});

const resolveReport = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'report ID');
  const report = await adminService.resolveReport(id, req.user.id, req.body);
  sendSuccess(res, { message: `Report marked as ${report.status}`, data: { report } });
});

const listReviews = asyncHandler(async (req, res) => {
  const reviews = await adminService.listAllReviews(req.query);
  sendSuccess(res, { message: 'Reviews fetched', data: { reviews } });
});

const moderateReviewStatus = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'review ID');
  const review = await adminService.moderateReviewStatus(id, req.body.status);
  sendSuccess(res, { message: `Review marked as ${review.status}`, data: { review } });
});

module.exports = {
  getStats,
  listUsers,
  updateUserStatus,
  listCategories,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
  listSkills,
  moderateSkillStatus,
  listExchanges,
  listReports,
  resolveReport,
  listReviews,
  moderateReviewStatus,
};

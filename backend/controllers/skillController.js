const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendPaginated } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const skillService = require('../services/skillService');

const parseId = (raw, label = 'ID') => {
  const id = parseInt(raw, 10);
  if (!Number.isInteger(id) || id < 1) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }
  return id;
};

// GET /api/v1/skills
const listPublicSkills = asyncHandler(async (req, res) => {
  const result = await skillService.listPublicSkills(req.query);
  sendPaginated(res, {
    message: 'Skill listings fetched',
    ...result,
  });
});

// GET /api/v1/skills/:id
const getSkillById = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'skill ID');
  const skill = await skillService.getSkillById(id);
  sendSuccess(res, {
    message: 'Skill details fetched',
    data: { skill },
  });
});

// GET /api/v1/skills/me/offered
const listMyOfferedSkills = asyncHandler(async (req, res) => {
  const skills = await skillService.listMyOfferedSkills(req.user.id);
  sendSuccess(res, {
    message: 'Your offered skills fetched',
    data: { skills },
  });
});

// POST /api/v1/skills
const createOfferedSkill = asyncHandler(async (req, res) => {
  const skill = await skillService.createOfferedSkill(req.user.id, req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Skill listing created successfully',
    data: { skill },
  });
});

// PUT /api/v1/skills/:id
const updateOfferedSkill = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'skill ID');
  const skill = await skillService.updateOfferedSkill(req.user.id, id, req.body);
  sendSuccess(res, {
    message: 'Skill listing updated successfully',
    data: { skill },
  });
});

// PATCH /api/v1/skills/:id/status
const updateOfferedSkillStatus = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'skill ID');
  const skill = await skillService.updateOfferedSkillStatus(req.user.id, id, req.body.status);
  sendSuccess(res, {
    message: `Skill listing marked as ${skill.status}`,
    data: { skill },
  });
});

// DELETE /api/v1/skills/:id
const deleteOfferedSkill = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'skill ID');
  const result = await skillService.deleteOfferedSkill(req.user.id, id);
  sendSuccess(res, {
    message: result.deactivatedOnly
      ? 'This skill is linked to existing exchanges, so it was deactivated instead of deleted'
      : 'Skill listing deleted successfully',
    data: result,
  });
});

// GET /api/v1/skills/me/wanted
const listMyWantedSkills = asyncHandler(async (req, res) => {
  const wantedSkills = await skillService.listMyWantedSkills(req.user.id);
  sendSuccess(res, {
    message: 'Your wanted skills fetched',
    data: { wantedSkills },
  });
});

// POST /api/v1/skills/wanted
const createWantedSkill = asyncHandler(async (req, res) => {
  const wantedSkill = await skillService.createWantedSkill(req.user.id, req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Wanted skill added successfully',
    data: { wantedSkill },
  });
});

// PUT /api/v1/skills/wanted/:id
const updateWantedSkill = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'wanted skill ID');
  const wantedSkill = await skillService.updateWantedSkill(req.user.id, id, req.body);
  sendSuccess(res, {
    message: 'Wanted skill updated successfully',
    data: { wantedSkill },
  });
});

// DELETE /api/v1/skills/wanted/:id
const deleteWantedSkill = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'wanted skill ID');
  await skillService.deleteWantedSkill(req.user.id, id);
  sendSuccess(res, {
    message: 'Wanted skill removed successfully',
    data: null,
  });
});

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
};

const express = require('express');
const skillController = require('../controllers/skillController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  offeredSkillValidator,
  statusValidator,
  wantedSkillValidator,
} = require('../validators/skillValidator');

const router = express.Router();

// Authenticated user's own offered & wanted skills (placed before /:id)
router.get('/me/offered', authenticate, skillController.listMyOfferedSkills);
router.get('/me/wanted', authenticate, skillController.listMyWantedSkills);

router.post('/wanted', authenticate, wantedSkillValidator, validate, skillController.createWantedSkill);
router.put('/wanted/:id', authenticate, wantedSkillValidator, validate, skillController.updateWantedSkill);
router.delete('/wanted/:id', authenticate, skillController.deleteWantedSkill);

// Public skill discovery & details
router.get('/', skillController.listPublicSkills);
router.get('/:id', skillController.getSkillById);

// Authenticated offered skill mutations (ownership enforced in skillService)
router.post('/', authenticate, offeredSkillValidator, validate, skillController.createOfferedSkill);
router.put('/:id', authenticate, offeredSkillValidator, validate, skillController.updateOfferedSkill);
router.patch('/:id/status', authenticate, statusValidator, validate, skillController.updateOfferedSkillStatus);
router.delete('/:id', authenticate, skillController.deleteOfferedSkill);

module.exports = router;

const { Sequelize } = require('sequelize');
const { SkillCategory, SkillListing } = require('../models');

// Lists all active skill categories along with the number of active listings in each.
const listCategories = async ({ includeInactive = false } = {}) => {
  const where = includeInactive ? {} : { isActive: true };

  const categories = await SkillCategory.findAll({
    where,
    attributes: [
      'id',
      'name',
      'slug',
      'description',
      'isActive',
      [
        Sequelize.literal(
          "(SELECT COUNT(*) FROM skill_listings sl WHERE sl.category_id = SkillCategory.id AND sl.status = 'ACTIVE')"
        ),
        'activeListingCount',
      ],
    ],
    order: [['name', 'ASC']],
  });

  return categories.map((cat) => {
    const plain = cat.toJSON();
    plain.activeListingCount = Number(plain.activeListingCount) || 0;
    return plain;
  });
};

module.exports = { listCategories };

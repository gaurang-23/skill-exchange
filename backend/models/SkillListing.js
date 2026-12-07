const { Model, DataTypes } = require('sequelize');
const { EXPERIENCE_LEVELS, TEACHING_FORMATS, LISTING_STATUSES } = require('../utils/constants');

// A skill a user can TEACH. This is what appears on "Browse Skills".
// (Combines the suggested Skill + UserOfferedSkill tables into one clear table.)
module.exports = (sequelize) => {
  class SkillListing extends Model {
    static associate(models) {
      SkillListing.belongsTo(models.User, { foreignKey: 'userId', as: 'owner' });
      SkillListing.belongsTo(models.SkillCategory, { foreignKey: 'categoryId', as: 'category' });
      SkillListing.belongsTo(models.City, { foreignKey: 'cityId', as: 'city' });
      SkillListing.belongsTo(models.Locality, { foreignKey: 'localityId', as: 'locality' });
    }
  }

  SkillListing.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      categoryId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      title: { type: DataTypes.STRING(120), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      experienceLevel: { type: DataTypes.ENUM(...EXPERIENCE_LEVELS), allowNull: false },
      teachingFormat: { type: DataTypes.ENUM(...TEACHING_FORMATS), allowNull: false },
      language: { type: DataTypes.STRING(50), allowNull: false },
      cityId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true }, // optional for online-only listings
      localityId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      availability: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
      availabilityNote: { type: DataTypes.STRING(255), allowNull: true },
      imageUrl: { type: DataTypes.STRING(500), allowNull: true },
      imageFileId: { type: DataTypes.STRING(150), allowNull: true },
      portfolioUrl: { type: DataTypes.STRING(500), allowNull: true },
      status: { type: DataTypes.ENUM(...LISTING_STATUSES), allowNull: false, defaultValue: 'ACTIVE' },
    },
    { sequelize, modelName: 'SkillListing', tableName: 'skill_listings', underscored: true }
  );

  return SkillListing;
};

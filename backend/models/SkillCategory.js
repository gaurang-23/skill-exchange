const { Model, DataTypes } = require('sequelize');

// Category for grouping skills (Web Development, Music, Cooking, ...).
module.exports = (sequelize) => {
  class SkillCategory extends Model {
    static associate(models) {
      SkillCategory.hasMany(models.SkillListing, { foreignKey: 'categoryId', as: 'listings' });
      SkillCategory.hasMany(models.WantedSkill, { foreignKey: 'categoryId', as: 'wantedSkills' });
    }
  }

  SkillCategory.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      description: { type: DataTypes.STRING(255), allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { sequelize, modelName: 'SkillCategory', tableName: 'skill_categories', underscored: true }
  );

  return SkillCategory;
};

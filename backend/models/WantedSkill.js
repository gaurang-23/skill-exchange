const { Model, DataTypes } = require('sequelize');
const { TEACHING_FORMATS } = require('../utils/constants');

// A skill a user wants to LEARN. Used for profiles and rule-based matching.
module.exports = (sequelize) => {
  class WantedSkill extends Model {
    static associate(models) {
      WantedSkill.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      WantedSkill.belongsTo(models.SkillCategory, { foreignKey: 'categoryId', as: 'category' });
    }
  }

  WantedSkill.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      categoryId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      title: { type: DataTypes.STRING(120), allowNull: false },
      preferredFormat: { type: DataTypes.ENUM(...TEACHING_FORMATS), allowNull: false, defaultValue: 'BOTH' },
      notes: { type: DataTypes.STRING(255), allowNull: true },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      modelName: 'WantedSkill',
      tableName: 'wanted_skills',
      underscored: true,
      indexes: [{ unique: true, fields: ['user_id', 'title'] }],
    }
  );

  return WantedSkill;
};

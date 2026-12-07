const { Model, DataTypes } = require('sequelize');
const { REPORT_STATUSES } = require('../utils/constants');

// A report raised by a user about another user, a skill listing or a review.
// At least one target column is filled; admins review and resolve reports.
module.exports = (sequelize) => {
  class Report extends Model {
    static associate(models) {
      Report.belongsTo(models.User, { foreignKey: 'reporterId', as: 'reporter' });
      Report.belongsTo(models.User, { foreignKey: 'reportedUserId', as: 'reportedUser' });
      Report.belongsTo(models.SkillListing, { foreignKey: 'skillListingId', as: 'skillListing' });
      Report.belongsTo(models.Review, { foreignKey: 'reviewId', as: 'review' });
      Report.belongsTo(models.User, { foreignKey: 'resolvedBy', as: 'resolver' });
    }
  }

  Report.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      reporterId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      reportedUserId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      skillListingId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      reviewId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      reason: { type: DataTypes.STRING(120), allowNull: false },
      details: { type: DataTypes.TEXT, allowNull: true },
      status: { type: DataTypes.ENUM(...REPORT_STATUSES), allowNull: false, defaultValue: 'OPEN' },
      adminNote: { type: DataTypes.STRING(500), allowNull: true },
      resolvedBy: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      resolvedAt: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, modelName: 'Report', tableName: 'reports', underscored: true }
  );

  return Report;
};

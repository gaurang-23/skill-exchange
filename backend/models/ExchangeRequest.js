const { Model, DataTypes } = require('sequelize');
const { EXCHANGE_STATUSES, TEACHING_FORMATS } = require('../utils/constants');

// A request from one user (sender) to learn a skill from another user (receiver),
// optionally offering one of the sender's own skills in return.
module.exports = (sequelize) => {
  class ExchangeRequest extends Model {
    static associate(models) {
      ExchangeRequest.belongsTo(models.User, { foreignKey: 'senderId', as: 'sender' });
      ExchangeRequest.belongsTo(models.User, { foreignKey: 'receiverId', as: 'receiver' });
      ExchangeRequest.belongsTo(models.SkillListing, { foreignKey: 'requestedSkillId', as: 'requestedSkill' });
      ExchangeRequest.belongsTo(models.SkillListing, { foreignKey: 'offeredSkillId', as: 'offeredSkill' });
      ExchangeRequest.hasMany(models.ExchangeSession, { foreignKey: 'exchangeId', as: 'sessions' });
      ExchangeRequest.hasMany(models.Message, { foreignKey: 'exchangeId', as: 'messages' });
      ExchangeRequest.hasMany(models.Review, { foreignKey: 'exchangeId', as: 'reviews' });
    }
  }

  ExchangeRequest.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      reference: { type: DataTypes.STRING(20), allowNull: false, unique: true }, // e.g. SEP-2026-4F7K2Q
      senderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      receiverId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      requestedSkillId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      offeredSkillId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      message: { type: DataTypes.TEXT, allowNull: true },
      preferredFormat: { type: DataTypes.ENUM(...TEACHING_FORMATS), allowNull: false },
      preferredSchedule: { type: DataTypes.STRING(255), allowNull: true },
      status: { type: DataTypes.ENUM(...EXCHANGE_STATUSES), allowNull: false, defaultValue: 'PENDING' },
      senderCompleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      receiverCompleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      respondedAt: { type: DataTypes.DATE, allowNull: true },
      completedAt: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, modelName: 'ExchangeRequest', tableName: 'exchange_requests', underscored: true }
  );

  return ExchangeRequest;
};

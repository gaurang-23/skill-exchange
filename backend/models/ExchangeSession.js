const { Model, DataTypes } = require('sequelize');
const { SESSION_STATUSES, TEACHING_FORMATS } = require('../utils/constants');

// A scheduled learning session that belongs to an accepted exchange.
module.exports = (sequelize) => {
  class ExchangeSession extends Model {
    static associate(models) {
      ExchangeSession.belongsTo(models.ExchangeRequest, { foreignKey: 'exchangeId', as: 'exchange' });
      ExchangeSession.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    }
  }

  ExchangeSession.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      exchangeId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      createdBy: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      sessionDate: { type: DataTypes.DATEONLY, allowNull: false },
      startTime: { type: DataTypes.TIME, allowNull: false },
      endTime: { type: DataTypes.TIME, allowNull: false },
      format: { type: DataTypes.ENUM(...TEACHING_FORMATS), allowNull: false },
      locationOrLink: { type: DataTypes.STRING(255), allowNull: true },
      agenda: { type: DataTypes.STRING(255), allowNull: true },
      status: { type: DataTypes.ENUM(...SESSION_STATUSES), allowNull: false, defaultValue: 'SCHEDULED' },
    },
    { sequelize, modelName: 'ExchangeSession', tableName: 'exchange_sessions', underscored: true }
  );

  return ExchangeSession;
};

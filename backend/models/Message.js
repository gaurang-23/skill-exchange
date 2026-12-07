const { Model, DataTypes } = require('sequelize');

// A message between the two participants of an exchange.
module.exports = (sequelize) => {
  class Message extends Model {
    static associate(models) {
      Message.belongsTo(models.ExchangeRequest, { foreignKey: 'exchangeId', as: 'exchange' });
      Message.belongsTo(models.User, { foreignKey: 'senderId', as: 'sender' });
    }
  }

  Message.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      exchangeId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      senderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      body: { type: DataTypes.TEXT, allowNull: false },
      readAt: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, modelName: 'Message', tableName: 'messages', underscored: true }
  );

  return Message;
};

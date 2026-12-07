const { Model, DataTypes } = require('sequelize');

// In-app notification for a user (new request, request accepted, new message, ...).
module.exports = (sequelize) => {
  class Notification extends Model {
    static associate(models) {
      Notification.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    }
  }

  Notification.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      type: { type: DataTypes.STRING(40), allowNull: false }, // e.g. EXCHANGE_REQUESTED
      title: { type: DataTypes.STRING(150), allowNull: false },
      message: { type: DataTypes.STRING(500), allowNull: false },
      link: { type: DataTypes.STRING(255), allowNull: true }, // frontend path to open
      isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { sequelize, modelName: 'Notification', tableName: 'notifications', underscored: true }
  );

  return Notification;
};

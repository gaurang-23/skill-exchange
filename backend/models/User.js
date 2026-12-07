const { Model, DataTypes } = require('sequelize');
const { ROLES, USER_STATUSES } = require('../utils/constants');

// Login account. Personal details live in UserProfile (one-to-one).
module.exports = (sequelize) => {
  class User extends Model {
    static associate(models) {
      User.hasOne(models.UserProfile, { foreignKey: 'userId', as: 'profile' });
      User.hasMany(models.SkillListing, { foreignKey: 'userId', as: 'offeredSkills' });
      User.hasMany(models.WantedSkill, { foreignKey: 'userId', as: 'wantedSkills' });
      User.hasMany(models.ExchangeRequest, { foreignKey: 'senderId', as: 'sentExchanges' });
      User.hasMany(models.ExchangeRequest, { foreignKey: 'receiverId', as: 'receivedExchanges' });
      User.hasMany(models.Review, { foreignKey: 'reviewerId', as: 'reviewsWritten' });
      User.hasMany(models.Review, { foreignKey: 'revieweeId', as: 'reviewsReceived' });
      User.hasMany(models.Notification, { foreignKey: 'userId', as: 'notifications' });
    }

    // Never send the password hash to the client
    toJSON() {
      const values = { ...this.get() };
      delete values.passwordHash;
      return values;
    }
  }

  User.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      passwordHash: { type: DataTypes.STRING(255), allowNull: false },
      role: { type: DataTypes.ENUM(...ROLES), allowNull: false, defaultValue: 'USER' },
      status: { type: DataTypes.ENUM(...USER_STATUSES), allowNull: false, defaultValue: 'ACTIVE' },
      lastLoginAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      underscored: true,
      // Exclude the hash from normal queries; use User.scope('withPassword') at login
      defaultScope: { attributes: { exclude: ['passwordHash'] } },
      scopes: { withPassword: { attributes: { include: ['passwordHash'] } } },
    }
  );

  return User;
};

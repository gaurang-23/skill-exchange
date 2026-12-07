const { Model, DataTypes } = require('sequelize');
const { TEACHING_FORMATS } = require('../utils/constants');

// Public profile details for a user (one-to-one with users).
module.exports = (sequelize) => {
  class UserProfile extends Model {
    static associate(models) {
      UserProfile.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      UserProfile.belongsTo(models.City, { foreignKey: 'cityId', as: 'city' });
      UserProfile.belongsTo(models.Locality, { foreignKey: 'localityId', as: 'locality' });
    }
  }

  UserProfile.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true },
      avatarUrl: { type: DataTypes.STRING(500), allowNull: true },
      avatarFileId: { type: DataTypes.STRING(150), allowNull: true }, // ImageKit file id (for replace/delete)
      headline: { type: DataTypes.STRING(150), allowNull: true },
      bio: { type: DataTypes.TEXT, allowNull: true },
      cityId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      localityId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      languages: { type: DataTypes.JSON, allowNull: false, defaultValue: [] }, // e.g. ["Marathi", "Hindi"]
      preferredFormat: { type: DataTypes.ENUM(...TEACHING_FORMATS), allowNull: false, defaultValue: 'BOTH' },
      availability: { type: DataTypes.JSON, allowNull: false, defaultValue: [] }, // AVAILABILITY_SLOTS values
      learningPreferences: { type: DataTypes.TEXT, allowNull: true },
    },
    { sequelize, modelName: 'UserProfile', tableName: 'user_profiles', underscored: true }
  );

  return UserProfile;
};

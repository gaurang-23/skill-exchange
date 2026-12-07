const { Model, DataTypes } = require('sequelize');

// A city users can browse (Wardha, Nagpur, Pune, ...). Stored in MySQL so
// the location selector is not hardcoded in React.
module.exports = (sequelize) => {
  class City extends Model {
    static associate(models) {
      City.hasMany(models.Locality, { foreignKey: 'cityId', as: 'localities' });
      City.hasMany(models.UserProfile, { foreignKey: 'cityId', as: 'profiles' });
      City.hasMany(models.SkillListing, { foreignKey: 'cityId', as: 'listings' });
    }
  }

  City.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(80), allowNull: false },
      slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      state: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Maharashtra' },
      isDefault: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { sequelize, modelName: 'City', tableName: 'cities', underscored: true }
  );

  return City;
};

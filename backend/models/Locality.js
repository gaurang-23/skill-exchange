const { Model, DataTypes } = require('sequelize');

// A neighbourhood/area inside a city (e.g. Ramnagar in Wardha).
module.exports = (sequelize) => {
  class Locality extends Model {
    static associate(models) {
      Locality.belongsTo(models.City, { foreignKey: 'cityId', as: 'city' });
    }
  }

  Locality.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      cityId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      name: { type: DataTypes.STRING(100), allowNull: false },
    },
    {
      sequelize,
      modelName: 'Locality',
      tableName: 'localities',
      underscored: true,
      indexes: [{ unique: true, fields: ['city_id', 'name'] }],
    }
  );

  return Locality;
};

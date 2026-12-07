const { Model, DataTypes } = require('sequelize');
const { REVIEW_STATUSES } = require('../utils/constants');

// A rating left by one participant for the other after a completed exchange.
module.exports = (sequelize) => {
  class Review extends Model {
    static associate(models) {
      Review.belongsTo(models.ExchangeRequest, { foreignKey: 'exchangeId', as: 'exchange' });
      Review.belongsTo(models.User, { foreignKey: 'reviewerId', as: 'reviewer' });
      Review.belongsTo(models.User, { foreignKey: 'revieweeId', as: 'reviewee' });
    }
  }

  Review.init(
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      exchangeId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      reviewerId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      revieweeId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      rating: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, validate: { min: 1, max: 5 } },
      comment: { type: DataTypes.TEXT, allowNull: true },
      status: { type: DataTypes.ENUM(...REVIEW_STATUSES), allowNull: false, defaultValue: 'VISIBLE' },
    },
    {
      sequelize,
      modelName: 'Review',
      tableName: 'reviews',
      underscored: true,
      // one review per person per exchange
      indexes: [{ unique: true, fields: ['exchange_id', 'reviewer_id'] }],
    }
  );

  return Review;
};

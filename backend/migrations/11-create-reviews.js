'use strict';

/** Reviews left after completed exchanges. One review per reviewer per exchange. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const userFk = {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    };

    await queryInterface.createTable('reviews', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      exchange_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'exchange_requests', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      reviewer_id: userFk,
      reviewee_id: userFk,
      rating: { type: Sequelize.TINYINT.UNSIGNED, allowNull: false },
      comment: { type: Sequelize.TEXT, allowNull: true },
      status: { type: Sequelize.ENUM('VISIBLE', 'HIDDEN'), allowNull: false, defaultValue: 'VISIBLE' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('reviews', ['exchange_id', 'reviewer_id'], {
      unique: true,
      name: 'reviews_exchange_reviewer_unique',
    });
    await queryInterface.addIndex('reviews', ['reviewee_id', 'status'], { name: 'reviews_reviewee_status_idx' });

    // MySQL 8.0.16+ enforces CHECK constraints
    await queryInterface.sequelize.query(
      'ALTER TABLE reviews ADD CONSTRAINT reviews_rating_range CHECK (rating BETWEEN 1 AND 5)'
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('reviews');
  },
};

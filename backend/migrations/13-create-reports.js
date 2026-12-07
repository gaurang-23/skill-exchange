'use strict';

/** Moderation reports about users, listings or reviews. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const optionalFk = (table) => ({
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: table, key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.createTable('reports', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      reporter_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      reported_user_id: optionalFk('users'),
      skill_listing_id: optionalFk('skill_listings'),
      review_id: optionalFk('reviews'),
      reason: { type: Sequelize.STRING(120), allowNull: false },
      details: { type: Sequelize.TEXT, allowNull: true },
      status: {
        type: Sequelize.ENUM('OPEN', 'RESOLVED', 'DISMISSED'),
        allowNull: false,
        defaultValue: 'OPEN',
      },
      admin_note: { type: Sequelize.STRING(500), allowNull: true },
      resolved_by: optionalFk('users'),
      resolved_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('reports', ['status'], { name: 'reports_status_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('reports');
  },
};

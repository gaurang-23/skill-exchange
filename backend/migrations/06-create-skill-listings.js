'use strict';

/**
 * Skills a user can teach. Listings are deactivated (status) instead of deleted
 * once they are used in an exchange, so exchange history is never broken.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('skill_listings', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      category_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'skill_categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      title: { type: Sequelize.STRING(120), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false },
      experience_level: {
        type: Sequelize.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'),
        allowNull: false,
      },
      teaching_format: { type: Sequelize.ENUM('ONLINE', 'IN_PERSON', 'BOTH'), allowNull: false },
      language: { type: Sequelize.STRING(50), allowNull: false },
      city_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'cities', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      locality_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'localities', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      availability: { type: Sequelize.JSON, allowNull: false },
      availability_note: { type: Sequelize.STRING(255), allowNull: true },
      image_url: { type: Sequelize.STRING(500), allowNull: true },
      image_file_id: { type: Sequelize.STRING(150), allowNull: true },
      portfolio_url: { type: Sequelize.STRING(500), allowNull: true },
      status: {
        type: Sequelize.ENUM('ACTIVE', 'INACTIVE', 'REMOVED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    // Indexes for the most common Browse Skills filters
    await queryInterface.addIndex('skill_listings', ['status', 'city_id', 'locality_id'], {
      name: 'skill_listings_status_location_idx',
    });
    await queryInterface.addIndex('skill_listings', ['category_id'], { name: 'skill_listings_category_idx' });
    await queryInterface.addIndex('skill_listings', ['user_id'], { name: 'skill_listings_user_idx' });
    await queryInterface.addIndex('skill_listings', ['title'], { name: 'skill_listings_title_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('skill_listings');
  },
};

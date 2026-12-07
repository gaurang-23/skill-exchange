'use strict';

/** Public profile for each user (one-to-one). */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_profiles', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        unique: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE', // profile has no meaning without its user
      },
      avatar_url: { type: Sequelize.STRING(500), allowNull: true },
      avatar_file_id: { type: Sequelize.STRING(150), allowNull: true },
      headline: { type: Sequelize.STRING(150), allowNull: true },
      bio: { type: Sequelize.TEXT, allowNull: true },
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
      languages: { type: Sequelize.JSON, allowNull: false },
      preferred_format: {
        type: Sequelize.ENUM('ONLINE', 'IN_PERSON', 'BOTH'),
        allowNull: false,
        defaultValue: 'BOTH',
      },
      availability: { type: Sequelize.JSON, allowNull: false },
      learning_preferences: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('user_profiles', ['city_id', 'locality_id'], {
      name: 'user_profiles_location_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('user_profiles');
  },
};

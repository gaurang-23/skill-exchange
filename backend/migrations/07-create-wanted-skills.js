'use strict';

/** Skills a user wants to learn. */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wanted_skills', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      category_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'skill_categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      title: { type: Sequelize.STRING(120), allowNull: false },
      preferred_format: {
        type: Sequelize.ENUM('ONLINE', 'IN_PERSON', 'BOTH'),
        allowNull: false,
        defaultValue: 'BOTH',
      },
      notes: { type: Sequelize.STRING(255), allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('wanted_skills', ['user_id', 'title'], {
      unique: true,
      name: 'wanted_skills_user_title_unique',
    });
    await queryInterface.addIndex('wanted_skills', ['category_id'], { name: 'wanted_skills_category_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('wanted_skills');
  },
};

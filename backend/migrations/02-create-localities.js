'use strict';

/** Localities (areas) within a city. */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('localities', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      city_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'cities', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      name: { type: Sequelize.STRING(100), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('localities', ['city_id', 'name'], {
      unique: true,
      name: 'localities_city_name_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('localities');
  },
};

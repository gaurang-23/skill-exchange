'use strict';

/** Learning sessions scheduled inside an accepted exchange. */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('exchange_sessions', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      exchange_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'exchange_requests', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      created_by: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      session_date: { type: Sequelize.DATEONLY, allowNull: false },
      start_time: { type: Sequelize.TIME, allowNull: false },
      end_time: { type: Sequelize.TIME, allowNull: false },
      format: { type: Sequelize.ENUM('ONLINE', 'IN_PERSON', 'BOTH'), allowNull: false },
      location_or_link: { type: Sequelize.STRING(255), allowNull: true },
      agenda: { type: Sequelize.STRING(255), allowNull: true },
      status: {
        type: Sequelize.ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'SCHEDULED',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('exchange_sessions', ['exchange_id', 'session_date'], {
      name: 'exchange_sessions_exchange_date_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('exchange_sessions');
  },
};

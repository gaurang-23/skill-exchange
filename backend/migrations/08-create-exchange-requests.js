'use strict';

/** Exchange requests between two users. Never deleted - status changes instead. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const userFk = {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    };

    await queryInterface.createTable('exchange_requests', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      reference: { type: Sequelize.STRING(20), allowNull: false, unique: true },
      sender_id: userFk,
      receiver_id: userFk,
      requested_skill_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'skill_listings', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      offered_skill_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'skill_listings', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      message: { type: Sequelize.TEXT, allowNull: true },
      preferred_format: { type: Sequelize.ENUM('ONLINE', 'IN_PERSON', 'BOTH'), allowNull: false },
      preferred_schedule: { type: Sequelize.STRING(255), allowNull: true },
      status: {
        type: Sequelize.ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'IN_PROGRESS', 'COMPLETED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      sender_completed: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      receiver_completed: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      responded_at: { type: Sequelize.DATE, allowNull: true },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('exchange_requests', ['sender_id', 'status'], {
      name: 'exchange_requests_sender_status_idx',
    });
    await queryInterface.addIndex('exchange_requests', ['receiver_id', 'status'], {
      name: 'exchange_requests_receiver_status_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('exchange_requests');
  },
};

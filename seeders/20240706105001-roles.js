"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      "roles",
      [
        {
          role: "user",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          role: "admin",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          role: "employee",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {
        validate: true,
        ignoreDuplicates: true,
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("roles", null, {});
  },
};

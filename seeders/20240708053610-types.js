"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      "types",
      [
        {
          type: "normal",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          type: "spicy",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          type: "cold",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          type: "with ice",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          type: "veg",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          type: "non-veg",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          type: "vegan",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("types", null, {});
  },
};

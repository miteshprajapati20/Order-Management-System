"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      "users",
      [
        {
          first_name: "admin",
          last_name: "admin",
          phone_no: 1234567890,
          email: "admin@gmail.com",
          password: "$2b$10$rBDmEtLo6jzCR2u6ONx4pOWnvoBX1ihvvY5M0g4FXgikC33Ht4wuW",
          role_id: 2,
          is_active: true,
          activation_key: crypto.randomUUID(),
          address: "ahmedabad",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("users", null, {});
  },
};

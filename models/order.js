"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class order extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association between order and order_item
      order.hasMany(models.order_item, { foreignKey: "order_id" });
      // define association between order and user
      order.belongsTo(models.user, { foreignKey: "user_id" });
      // define association between order and table
      order.belongsTo(models.table, { foreignKey: "table_id" });
      // define association between order and notification
      order.hasMany(models.notification, { foreignKey: "order_id" });
    }
  }
  order.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      table_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "tables",
          key: "id",
        },
      },
      total: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      start_time: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      complete_time: {
        type: DataTypes.DATE,
      },
      status: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
      },
      updated_at: {
        allowNull: false,
        type: DataTypes.DATE,
      },
      deleted_at: {
        type: DataTypes.DATE,
      },
    },
    {
      sequelize,
      modelName: "order",
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );
  return order;
};

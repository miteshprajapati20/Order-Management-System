"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class order_item extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association between order_item and order
      order_item.belongsTo(models.order, { foreignKey: "orderId" });
      // define association between order_item and category_item
      order_item.belongsTo(models.category_item, { foreignKey: "item_id" });
      // define association between order_item and type
      order_item.belongsTo(models.type, { foreignKey: "type_id" });
      // define association between order_item and assets
      order_item.belongsTo(models.assets, {
        foreignKey: "item_id",
        as: "assets",
      });
    }
  }
  order_item.init(
    {
      order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "orders",
          key: "id",
        },
      },
      item_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "category_items",
          key: "id",
        },
      },
      type_id: {
        type: DataTypes.INTEGER,
        references: {
          model: "types",
          key: "id",
        },
      },
      quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        allowNull: false,
      },
      price: {
        type: DataTypes.INTEGER,
        allowNull: false,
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
      modelName: "order_item",
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );
  return order_item;
};

"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class assets extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association with category_item
      assets.belongsTo(models.category_item, {
        foreignKey: "item_id",
      });
      assets.hasMany(models.order_item, { as:"assets" });
    }
  }
  assets.init(
    {
      item_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "category_items",
          key: "id",
        },
      },
      url: {
        type: DataTypes.STRING,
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
      modelName: "assets",
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );
  return assets;
};

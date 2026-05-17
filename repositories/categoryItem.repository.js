const { Op } = require("sequelize");
const db = require("../models/index");
const { getTypesByCategoryId } = require("./types.repository");
const { category, category_item, assets, type, order_item, order } = db;

exports.getCategoryItemById = async (id) => {
  try {
    const menuItem = await category_item.findByPk(id, {
      attributes: [
        "id",
        "name",
        "description",
        "price",
        "is_available",
        [db.Sequelize.col("category.name"), "category_name"],
        [db.Sequelize.col("assets.url"), "url"],
      ],
      include: [
        {
          model: category,
          attributes: [],
          as: "category",
        },
        {
          model: assets,
          attributes: [],
          order: [["created_at", "DESC"]],
        },
        {
          model: type,
          as: "types",
        },
      ],
    });

    return menuItem;
  } catch (error) {
    throw error;
  }
};

exports.createCategoryItem = async (details) => {
  try {
    const newMenuItem = await category_item.create(details);
    return newMenuItem;
  } catch (error) {
    throw error;
  }
};

exports.updateCategoryItem = async (id, details) => {
  try {
    const menuItem = await category_item.findByPk(id);
    if (!menuItem) return null;
    await menuItem.update(details);
    return menuItem;
  } catch (error) {
    throw error;
  }
};

exports.deleteCategoryItem = async (id) => {
  try {
    const menuItem = await category_item.findByPk(id);
    if (!menuItem) return null;
    await menuItem.destroy();
    return true;
  } catch (error) {
    throw error;
  }
};

exports.getAllCategoryItemsByCategory = async (categoryId) => {
  try {
    const menuItems = await category_item.findAll({
      where: { category_id: categoryId },
      include: [
        {
          model: assets,
          as: "assets",
          limit: 1,
          order: [["created_at", "DESC"]],
        },
      ],
    });
    return menuItems;
  } catch (error) {
    throw error;
  }
};

exports.createAssets = async (itemId, url) => {
  try {
    const images = await assets.create({ item_id: itemId, url: url });
    return images;
  } catch (error) {
    throw error;
  }
};

exports.getTopItem = async () => {
  try {
    const topItems = await order_item.findAll({
      attributes: [
        "item_id",
        [
          db.Sequelize.fn("SUM", db.Sequelize.col("quantity")),
          "total_quantity",
        ],
      ],
      group: ["item_id"],
      order: [[db.Sequelize.literal("total_quantity"), "DESC"]],
      include: [
        {
          model: category_item,
          attributes: [
            "name",
            "price",
            "is_available",
            "category_id",
            "description",
          ],
          required: true,
        },
        {
          model: assets,
          as: "assets",
          attributes: ["url"],
          order: [["created_at", "DESC"]],
        },
      ],
      limit: 5,
    });

    const items = await Promise.all(
      topItems.map(async (item) => {
        const types = await getTypesByCategoryId(item.dataValues.item_id);

        return {
          id: item.dataValues.item_id,
          name: item.dataValues.category_item.name,
          price: item.dataValues.category_item.price,
          description: item.dataValues.category_item.description,
          is_available: item.dataValues.category_item.is_available,
          category_id: item.dataValues.category_item.category_id,
          total_quantity: item.dataValues.total_quantity,
          url: item.dataValues.assets.url,
          types: types.types,
        };
      })
    );

    return items;
  } catch (error) {
    throw error;
  }
};

exports.getInitialTopItem = async () => {
  try {
    const topItems = await category_item.findAll({
      attributes: [
        "id",
        "name",
        "price",
        "is_available",
        "category_id",
        "description",
      ],
      include: [
        {
          model: assets,
          as: "assets",
          attributes: ["url"],
          order: [["created_at", "DESC"]],
        },
        {
          model: type,
          as: "types",
        },
      ],
      limit: 5,
    });
    const items = await Promise.all(
      topItems.map(async (item) => ({
        id: item.dataValues.id,
        name: item.dataValues.name,
        price: item.dataValues.price,
        description: item.dataValues.description,
        is_available: item.dataValues.is_available,
        category_id: item.dataValues.category_id,
        url: item.dataValues.assets[0].url,
        types: item.dataValues.types.map((type) => ({
          id: type.id,
          type: type.type,
        })),
      }))
    );

    return items;
  } catch (error) {
    throw error;
  }
};

exports.getAllCategoryItems = async () => {
  try {
    const result = await category_item.findAll({
      attributes: [
        "id",
        [db.Sequelize.col("category.name"), "category_name"],
        "name",
        "description",
        "price",
        "is_available",
      ],
      include: [
        {
          model: category,
          key: "category_id",
          attributes: [],
          required: true,
        },
        {
          model: type,
          as: "types",
        },
      ],
      order: [["id", "ASC"]],
    });

    return result;
  } catch (error) {
    throw error;
  }
};

exports.getSearchedData = async (search) => {
  try {
    const availableTerm = [
      { term: "true", value: 1 },
      { term: "false", value: 0 },
    ];

    const matchingAvailableValues = availableTerm
      .filter((status) =>
        status.term.toLowerCase().includes(search.toLowerCase())
      )
      .map((status) => status.value);

    const result = await category_item.findAll({
      where: {
        [Op.or]: [
          db.Sequelize.literal(`category_item.name LIKE '%${search}%'`),
          matchingAvailableValues.length > 0 &&
            db.Sequelize.literal(
              `category_item.is_available IN (${matchingAvailableValues})`
            ),
          db.Sequelize.literal(`category_item.id LIKE '%${search}%'`),
          db.Sequelize.literal(`category_item.price LIKE '%${search}%'`),
          db.Sequelize.where(db.Sequelize.col("category.name"), {
            [Op.like]: `%${search}%`,
          }),
        ],
      },
      attributes: [
        "id",
        [db.Sequelize.col("category.name"), "category_name"],
        "name",
        "description",
        "price",
        "is_available",
      ],
      include: [
        {
          model: category,
          attributes: [],
          required: true,
        },
        {
          model: type,
          as: "types",
        },
      ],
      order: [["id", "ASC"]],
    });

    return result;
  } catch (error) {
    throw error;
  }
};

const db = require("../models/index");
const { category, category_item, assets, type } = db;

exports.getCategoryById = async (id) => {
  try {
    const categoryItem = await category.findByPk(id);
    return categoryItem;
  } catch (error) {
    throw error;
  }
};

exports.createCategory = async (details) => {
  try {
    const newCategory = await category.create(details);
    return newCategory;
  } catch (error) {
    throw error;
  }
};

exports.updateCategory = async (id, details) => {
  try {
    const categoryItem = await category.findByPk(id);
    if (!categoryItem) return null;
    await categoryItem.update(details);
    return categoryItem;
  } catch (error) {
    throw error;
  }
};

exports.deleteCategory = async (id) => {
  try {
    const categoryItem = await category.findByPk(id);
    if (!categoryItem) return null;
    await categoryItem.destroy();
    return true;
  } catch (error) {
    throw error;
  }
};

exports.getAllCategories = async () => {
  try {
    const categories = await category.findAll({
      include: [
        {
          model: category_item,
          key: "category_id",
          include: [
            {
              model: assets,
              key: "item_id",
              limit: 1,
              order: [["created_at", "DESC"]],
            },
            {
              model: type,
              as: "types",
            },
          ],
        },
      ],
    });
    return categories;
  } catch (error) {
    throw error;
  }
};

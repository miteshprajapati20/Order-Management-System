const db = require("../models/index");
const { type, category_item, item_has_type } = db;

exports.getTypesByCategoryId = async (id) => {
  try {
    const res = await category_item.findOne({
      include: [
        {
          model: type,
          as: "types",
        },
      ],
      where: { id: id },
    });
    const types = res.dataValues.types.map((type) => ({
      id: type.id,
      type: type.type,
    }));
    const data = { item_id: res.dataValues.id, types: types };

    return data;
  } catch (error) {
    throw error;
  }
};

exports.getTypes = async () => {
  try {
    const res = await type.findAll({ attributes: ["id", "type"] });
    return res;
  } catch (error) {
    throw error;
  }
};

exports.createCategoryTypes = async (id, types) => {
  const t = await db.sequelize.transaction();
  try {
    const itemTypes = types.map((type) => ({
      item_id: id,
      type_id: type.value,
    }));
    const res = await item_has_type.bulkCreate(itemTypes, { transaction: t });
    await t.commit();
    return res;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

exports.updateCategoryTypes = async (itemId, types) => {
  const t = await db.sequelize.transaction();
  try {
    const itemTypes = await item_has_type.findAll({
      where: { item_id: itemId },
      transaction: t,
    });
    const itemTypesIds = itemTypes.map((itemType) => itemType.type_id);

    const typesIds = types.map((type) => type.value);

    const missingTypes = itemTypesIds.filter(
      (type) => !typesIds.includes(type)
    );

    const newTypes = typesIds.filter(
      (type) => !missingTypes.includes(type) && !itemTypesIds.includes(type)
    );

    const res = await Promise.all([
      item_has_type.destroy({
        where: { item_id: itemId, type_id: missingTypes },
        transaction: t,
      }),
      item_has_type.bulkCreate(
        newTypes.map((type) => ({
          item_id: itemId,
          type_id: type,
        })),
        { transaction: t }
      ),
    ]);
    await t.commit();

    return res;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

exports.createType = async (newType) => {
  try {
    const res = await type.create({
      type: newType,
    });
    return res;
  } catch (error) {
    throw error;
  }
};

exports.getTypeById = async (id) => {
  try {
    const res = await type.findOne({
      where: { id: id },
    });
    return res;
  } catch (error) {
    throw error;
  }
};

exports.updateType = async (id, detail) => {
  try {
    const res = await type.update({ type: detail }, { where: { id: id } });
    return res;
  } catch (error) {
    throw error;
  }
};

exports.deleteTypes = async (id) => {
  try {
    const res = await type.destroy({
      where: { id: id },
    });
    return res;
  } catch (error) {
    throw error;
  }
};

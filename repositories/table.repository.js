const db = require("../models/index");
const { table } = db;

exports.createTable = async (tableDetails) => {
  try {
    return await table.create(tableDetails);
  } catch (error) {
    throw error;
  }
};

exports.getTableById = async (id) => {
  try {
    return await table.findByPk(id);
  } catch (error) {
    throw error;
  }
};

exports.updateTable = async (id, updateDetails) => {
  try {
    const updatedTable = await table.update(updateDetails, {
      where: { id },
    });
    return updatedTable;
  } catch (error) {
    throw error;
  }
};

exports.deleteTable = async (id) => {
  try {
    const deleted = await table.destroy({
      where: { id },
    });
    return deleted;
  } catch (error) {
    throw error;
  }
};

exports.getAllTables = async () => {
  try {
    const tables = await table.findAll();
    return tables;
  } catch (error) {
    throw error;
  }
};

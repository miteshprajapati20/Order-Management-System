const db = require("../models/index");
const { user, profile_pictures } = db;

exports.getUserById = async (id) => {
  try {
    const res = await user.findByPk(id);

    return res;
  } catch (error) {
    throw error;
  }
};

exports.getUserByRoleId = async (roles) => {
  try {
    const res = await user.findAll({ where: { role_id: roles } });

    return res;
  } catch (error) {
    throw error;
  }
};

exports.getUserByEmail = async (email) => {
  try {
    const res = await user.findOne({ where: { email: email }, raw: true });

    return res;
  } catch (error) {
    throw error;
  }
};

exports.createUser = async (details) => {
  try {
    const res = await user.create(details);

    return res;
  } catch (error) {
    throw error;
  }
};

exports.getUserProfile = async (userId) => {
  try {
    const res = await profile_pictures.findOne({
      where: { user_id: userId, is_active: 1 },
    });
    return res;
  } catch (error) {
    throw error;
  }
};

exports.getUserByActivationKey = async (key) => {
  try {
    const res = await user.findOne({ where: { activation_key: key } });
    return res;
  } catch (error) {
    throw error;
  }
};

exports.updateUser = async (id, details) => {
  try {
    const userItem = await user.findByPk(id);
    if (!userItem) return null;
    await userItem.update(details);

    return userItem;
  } catch (error) {
    throw error;
  }
};

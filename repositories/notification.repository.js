const db = require("../models/index");
const { notification } = db;

exports.createNotification = async (notificationDetails) => {
  try {
    return await notification.create(notificationDetails);
  } catch (error) {
    throw error;
  }
};
exports.getNotificationByUserId = async (userId) => {
  try {
    return await notification.findAll({
      where: { reciever_id: userId },
      order: [["created_at", "DESC"]],
    });
  } catch (error) {
    throw error;
  }
};

exports.readNotification = async (userId) => {
  try {
    const userNotification = await notification.update(
      { read: true },
      { where: { reciever_id: userId } }
    );
    return userNotification;
  } catch (error) {
    throw error;
  }
};

exports.clearNotificationOfUser = async (userId) => {
  try {

    const userNotification = await notification.destroy({
      where: { reciever_id: userId, read: true },
    });

    return userNotification;
  } catch (error) {
    throw error;
  }
};

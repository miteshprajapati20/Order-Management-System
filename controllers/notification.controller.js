const { ApiError } = require("../helpers/ApiError.helper");
const { ApiResponse } = require("../helpers/ApiResponse.helper");
const { asyncHandler } = require("../helpers/asyncHandler.helper");
const {
  getNotificationByUserId,
  readNotification,
  clearNotificationOfUser,
} = require("../repositories/notification.repository");

exports.getNotificationsOfUser = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  if (Number(userId) !== req.user.id) {
    throw new ApiError(403, "Access denied");
  }
  const notifications = await getNotificationByUserId(userId);
  return res.json(
    new ApiResponse(200, notifications, "Notifications retrieved successfully")
  );
});

exports.readNotificationOfUser = asyncHandler(async (req, res) => {
  const userId = Number(req.query.userId);

  const updated = await readNotification(userId);
  if (!updated[0]) {
    throw new ApiError(404, "Notification not found");
  }
  const notifications = await getNotificationByUserId(userId);
  return res.json(
    new ApiResponse(
      200,
      notifications,
      "Notification marked as read successfully"
    )
  );
});

exports.clearNotificationOfUser = asyncHandler(async (req, res) => {
  const userId = Number(req.query.userId);

  const deleted = await clearNotificationOfUser(userId);
  if (!deleted) {
    throw new ApiError(404, "Notification not found");
  }
  const notifications = await getNotificationByUserId(userId);
  return res.json(
    new ApiResponse(
      200,
      notifications,
      "Notification cleared successfully"
    )
  );
});

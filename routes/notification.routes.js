const express = require("express")
const { getNotificationsOfUser, readNotificationOfUser, clearNotificationOfUser } = require("../controllers/notification.controller");
const { auth } = require("../middlewares/auth.middleware");
const router = express.Router()


router.route("/user/read").get(auth,readNotificationOfUser)
router.route("/user/clear").get(auth,clearNotificationOfUser)
router.route("/user/:id").get(auth,getNotificationsOfUser);

module.exports = router

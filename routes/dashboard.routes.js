const express = require("express");
const router = express.Router();
const {
  getOrderCountByFilter,
  getTrendingItem,
  getRevenueByFilter,
} = require("../controllers/dashboard.controller");
const { auth } = require("../middlewares/auth.middleware");
const { checkPermission } = require("../middlewares/permission.middleware");

router.route("/getOrderData").get(auth,checkPermission(["ADMIN.READ"]),getOrderCountByFilter)
router.route("/getTrendingItem").get(auth,checkPermission(["ADMIN.READ"]),getTrendingItem)
router.route("/getRevenueData").get(auth,checkPermission(["ADMIN.READ"]),getRevenueByFilter)

module.exports = router;

const express = require("express");
const router = express.Router();
const authRouter = require("./auth.routes");
const categoryRouter = require("./category.routes");
const categoryItemRoutes = require("./categoryItem.routes");
const orderRouter = require("./order.routes");
const tableRouter = require("./table.routes");
const dashboardRouter = require("./dashboard.routes");
const typesRouter = require("./types.routes");
const notificationRouter = require("./notification.routes");

router.use("/", authRouter);
router.use("/categories", categoryRouter);
router.use("/category-items", categoryItemRoutes);
router.use("/orders", orderRouter);
router.use("/tables", tableRouter);
router.use("/dashboard", dashboardRouter);
router.use("/types", typesRouter);
router.use("/notifications", notificationRouter);

module.exports = router;

const express = require("express");
const router = express.Router();
const { validateData } = require("../middlewares/validation.middleware");
const {
  createOrderSchema,
  updateOrderSchema,
} = require("../validations/order.validation");
const {
  createOrder,
  getOrderById,
  updateOrder,
  deleteOrder,
  getAllOrders,
  getOrdersOfUser,
  getSearchedOrderOfAdmin,
  getSearchedOrderOfUser,
} = require("../controllers/order.controller");
const { auth } = require("../middlewares/auth.middleware");
const { checkPermission } = require("../middlewares/permission.middleware");

router
  .route("/")
  .post(
    auth,
    checkPermission(["USER.WRITE", "ADMIN.WRITE"]),
    validateData(createOrderSchema),
    createOrder
  );

router.route("/").get(auth, checkPermission(["ADMIN.READ"]), getAllOrders);
router.route("/order").get(auth, checkPermission(["ADMIN.READ"]), getSearchedOrderOfAdmin);
router.route("/user/order").get(auth, checkPermission(["USER.READ"]), getSearchedOrderOfUser);

router
  .route("/:id")
  .get(auth, checkPermission(["USER.READ", "ADMIN.READ"]), getOrderById);

router
  .route("/:id")
  .put(
    auth,
    checkPermission(["USER.EDIT", "ADMIN.EDIT"]),
    validateData(updateOrderSchema),
    updateOrder
  );

router
  .route("/:id")
  .delete(auth, checkPermission(["USER.DELETE", "ADMIN.DELETE"]), deleteOrder);

router.route("/user/:id").get(auth,checkPermission(["USER.READ"]),getOrdersOfUser) 

module.exports = router;

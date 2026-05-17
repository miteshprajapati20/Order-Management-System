const express = require("express");
const router = express.Router();
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controllers/category.controller");
const { auth } = require("../middlewares/auth.middleware");
const { checkPermission } = require("../middlewares/permission.middleware");

router.route("/").post(auth, checkPermission(["ADMIN.WRITE"]), createCategory);

router
  .route("/")
  .get(getAllCategories);

router
  .route("/:id")
  .get(getCategoryById);

router.route("/:id").put(auth, checkPermission(["ADMIN.EDIT"]), updateCategory);

router
  .route("/:id")
  .delete(auth, checkPermission(["ADMIN.DELETE"]), deleteCategory);

module.exports = router;

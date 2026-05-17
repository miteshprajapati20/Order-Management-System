const express = require("express");
const router = express.Router();
const { validateData } = require("../middlewares/validation.middleware");
const {
  createTableSchema,
  updateTableSchema,
} = require("../validations/table.validation");
const {
  createTable,
  getTableById,
  updateTable,
  deleteTable,
  getAllTables,
} = require("../controllers/table.controller");
const { auth } = require("../middlewares/auth.middleware");
const { checkPermission } = require("../middlewares/permission.middleware");

router
  .route("/")
  .post(
    auth,
    checkPermission(["ADMIN.WRITE"]),
    validateData(createTableSchema),
    createTable
  );

router
  .route("/")
  .get(auth, checkPermission(["USER.READ", "ADMIN.READ"]), getAllTables);

router
  .route("/:id")
  .get(auth, checkPermission(["USER.READ", "ADMIN.READ"]), getTableById);

router
  .route("/:id")
  .put(
    auth,
    checkPermission(["ADMIN.EDIT"]),
    validateData(updateTableSchema),
    updateTable
  );

router
  .route("/:id")
  .delete(auth, checkPermission(["ADMIN.DELETE"]), deleteTable);

module.exports = router;

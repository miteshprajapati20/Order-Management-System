const express = require("express");
const {
  getTypesByCategoryId,
  getTypes,
  createType,
  getTypeById,
  updateType,
  deleteType,
} = require("../controllers/types.controller");
const { auth } = require("../middlewares/auth.middleware");
const { checkPermission } = require("../middlewares/permission.middleware");
const router = express.Router();

router
  .route("/")
  .get(getTypesByCategoryId)
  .post(auth, checkPermission(["ADMIN.WRITE"]), createType);
router.route("/all").get(getTypes);
router
  .route("/:id")
  .get(auth, checkPermission(["ADMIN.READ"]), getTypeById)
  .put(auth, checkPermission(["ADMIN.EDIT"]), updateType)
  .delete(auth, checkPermission(["ADMIN.DELETE"]), deleteType);

module.exports = router;

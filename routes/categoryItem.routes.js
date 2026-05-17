const express = require("express");
const router = express.Router();
const {
  createCategoryItem,
  getAllCategoryItemsByCategory,
  getCategoryItemById,
  updateCategoryItem,
  deleteCategoryItem,
  getTopItem,
  getAllCategoryItems,
  getSearchedData,
} = require("../controllers/categoryItem.controller");
const { validateData } = require("../middlewares/validation.middleware");
const {
  createCategoryItemSchema,
  updateCategoryItemSchema,
} = require("../validations/categoryItem.validation");
const { auth } = require("../middlewares/auth.middleware");
const { checkPermission } = require("../middlewares/permission.middleware");
const { upload } = require("../middlewares/multer.middleware");
router
  .route("/")
  .post(
    auth,
    upload.single("productImage"),
    checkPermission(["ADMIN.WRITE"]),
    validateData(createCategoryItemSchema),
    createCategoryItem
  ).get(getAllCategoryItems)

router.route("/product").get(auth,checkPermission(['ADMIN.READ']),getSearchedData )  

router
  .route("/category/:categoryId")
  .get(
    getAllCategoryItemsByCategory
  );

router.route("/topItem").get(getTopItem);

router
  .route("/:id")
  .get(getCategoryItemById);

router
  .route("/:id")
  .put(
    auth,
    upload.single("productImage"),
    checkPermission(["ADMIN.EDIT"]),
    validateData(updateCategoryItemSchema),
    updateCategoryItem
  );

router
  .route("/:id")
  .delete(auth, checkPermission(["ADMIN.DELETE"]), deleteCategoryItem);

module.exports = router;

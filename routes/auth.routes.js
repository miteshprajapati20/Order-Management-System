const express = require("express");
const router = express.Router();
const { upload } = require("../middlewares/multer.middleware");
const { validateData } = require("../middlewares/validation.middleware");
const {
  registerUserSchema,
  loginUserSchema,
  resetPasswordSchema,
} = require("../validations/auth.validation");
const {
  registerUser,
  loginUser,
  currUser,
  logout,
  forgotPassword,
  resetPassword,
} = require("../controllers/auth.controller");
const { auth } = require("../middlewares/auth.middleware");
router
  .route("/register")
  .post(
    upload.single("avatar"),
    validateData(registerUserSchema),
    registerUser
  );

router.route("/login").post(validateData(loginUserSchema), loginUser);
router.route("/currUser").get(auth, currUser);
router.route("/logout").get(auth, logout);
router.route("/forgot-password").post(forgotPassword);
router.route("/reset-password").post(validateData(resetPasswordSchema),resetPassword);

module.exports = router;

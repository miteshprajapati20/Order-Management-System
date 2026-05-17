const { asyncHandler } = require("../helpers/asyncHandler.helper");
const { ApiError } = require("../helpers/ApiError.helper");
const { ApiResponse } = require("../helpers/ApiResponse.helper");
const {
  getUserByEmail,
  createUser,
  getUserProfile,
  getUserByActivationKey,
  updateUser,
} = require("../repositories/user.repository");
const { uploadImageToCloudinary } = require("../services/cloudinary.service");
const db = require("../models/index");
const { profile_pictures } = db;
const bcrypt = require("bcrypt");
const JWT = require("jsonwebtoken");
const mailSender = require("../services/mailSender.service");
const { resetPasswordTemplate } = require("../Templates/forgotPassword");
require("dotenv").config();

exports.registerUser = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password,
    phoneNo,
    address,
    confirmPassword,
  } = req.body;

  if (password !== confirmPassword) {
    throw new ApiError(400, "Password and Confirm Password doesn't match !");
  }

  const existedUser = await getUserByEmail(email);

  if (existedUser) {
    throw new ApiError(409, "User with email already exists");
  }

  const avatarLocalPath = req.file?.path;
  //const coverImageLocalPath = req.files?.coverImage[0]?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  const avatar = await uploadImageToCloudinary(avatarLocalPath);

  if (!avatar) {
    throw new ApiError(400, "Avatar file is required");
  }

  const activationKey = crypto.randomUUID();
  let salt = bcrypt.genSaltSync(10);
  const hashedPassword = await bcrypt.hashSync(password, salt);
  const user = await createUser({
    first_name: firstName,
    last_name: lastName,
    email: email,
    password: hashedPassword,
    phone_no: phoneNo,
    address: address,
    activation_key: activationKey,
    is_active: 1,
  });

  user.profile = avatar.secure_url;

  await profile_pictures.create({ user_id: user.id, url: avatar.secure_url });

  if (!res) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }

  return res
    .status(201)
    .json(new ApiResponse(200, user, "User registered Successfully"));
});

exports.loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await getUserByEmail(email);

  if (!user || !user.is_active) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compareSync(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const resp = await getUserProfile(user.id);
  let profile = "";
  if (resp) {
    profile = resp.url;
  }
  const payload = {
    id: user.id,
    email: user.email,
    roleId: user.role_id,
  };

  const token = await JWT.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

  const {
    password: _,
    activation_key,
    created_at,
    updated_at,
    deleted_at,
    ...userDetail
  } = user;

  return res
    .status(200)
    .cookie("token", token, { maxAge: 4 * 24 * 60 * 60 * 1000, httpOnly: true })
    .json(
      new ApiResponse(200, { userDetail, profile, token }, "Login successful")
    );
});

exports.getUser = asyncHandler(async (req, res) => {
  const id = req.user.id;

  const user = await getUserById(id);

  if (!user) {
    throw new ApiError(400, "User not found");
  }

  return res.status(200).json(new ApiResponse(200, user));
});

exports.currUser = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, null));
});

exports.logout = asyncHandler((req, res) => {
  res.clearCookie("token");
  return res.status(200).json(new ApiResponse(200, null));
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await getUserByEmail(email);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const resetKey = crypto.randomUUID();
  const updated_user = await updateUser(user.id, { activation_key: resetKey });
  // send mail using nodemon
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetKey}`;

  await mailSender(
    user.email,
    "Reset Password",
    resetPasswordTemplate(`${user.first_name} ${user.last_name}`, resetUrl)
  );

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Mail sent successfully"));
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { password, confirmPassword } = req.body;
  const resetKey = req.query.token;

  if (password !== confirmPassword) {
    throw new ApiError(400, "Password and Confirm Password doesn't match!");
  }

  const user = await getUserByActivationKey(resetKey);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  let salt = bcrypt.genSaltSync(10);
  const hashedPassword = await bcrypt.hashSync(password, salt);
  const updated_user = await updateUser(user.id, {
    password: hashedPassword,
    activation_key: crypto.randomUUID(),
  });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password reset successfully"));
});

const { ApiError } = require("../helpers/ApiError.helper");
const { ApiResponse } = require("../helpers/ApiResponse.helper");
const { asyncHandler } = require("../helpers/asyncHandler.helper");
const {
  getTypesByCategoryId,
  getTypes,
  createType,
  getTypeById,
  updateType,
  deleteTypes,
} = require("../repositories/types.repository");

exports.getTypesByCategoryId = asyncHandler(async (req, res) => {
  const id = req.query.itemId;
  const data = await getTypesByCategoryId(id);

  return res.json(new ApiResponse(200, data, "Types By Category"));
});

exports.getTypes = asyncHandler(async (req, res) => {
  const data = await getTypes();

  return res.json(new ApiResponse(200, data, "Types By Category"));
});

exports.createType = asyncHandler(async (req, res) => {
  const { type } = req.body;
  if (!type) {
    throw new ApiError(404, "Please provie type name");
  }

  const newType = await createType(type);
  return res.json(new ApiResponse(200, newType, "Type Created"));
});

exports.getTypeById = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const data = await getTypeById(id);
  return res.json(new ApiResponse(200, data, "Type By Id"));
});

exports.updateType = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const { type } = req.body;

  if (!type) {
    throw new ApiError(404, "Please provie type name");
  }
  const data = await getTypeById(id);
  if (!data) {
    throw new ApiError(404, "Type not found");
  }
  const updated = await updateType(id, type);
  if (!updated) {
    throw new ApiError(404, "Type not found");
  }

  const updatedType = await getTypeById(id);

  return res.json(new ApiResponse(200, updatedType, "Type Updated"));
});

exports.deleteType = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const data = await getTypeById(id);
  if (!data) {
    throw new ApiError(404, "Type not found");
  }
  const deleted = await deleteTypes(id);
  if (!deleted) {
    throw new ApiError(404, "Type not found");
  }

  return res.json(new ApiResponse(200, null, "Type Deleted"));
});

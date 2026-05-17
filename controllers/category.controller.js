const { asyncHandler } = require("../helpers/asyncHandler.helper");
const { ApiError } = require("../helpers/ApiError.helper");
const { ApiResponse } = require("../helpers/ApiResponse.helper");
const {
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllCategories,
} = require("../repositories/category.repository");

// Create Category
exports.createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name.trim()) {
    throw new ApiError(400, "Please Provide Category Name");
  }

  const newCategory = await createCategory({ name });

  return res
    .status(201)
    .json(new ApiResponse(201, newCategory, "Category created successfully"));
});

// Get All Categories
exports.getAllCategories = asyncHandler(async (req, res) => {
  const categories = await getAllCategories();

  return res.json(
    new ApiResponse(200, categories, "Categories retrieved successfully")
  );
});

// Get Category
exports.getCategoryById = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const category = await getCategoryById(id);

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  return res.json(
    new ApiResponse(200, category, "Category retrieved successfully")
  );
});

// Update Category
exports.updateCategory = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const { name } = req.body;

  if (!name.trim()) {
    throw new ApiError(400, "Please Provide Category Name");
  }

  const updatedCategory = await updateCategory(id, { name });

  if (!updatedCategory) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  return res.json(
    new ApiResponse(200, updatedCategory, "Category updated successfully")
  );
});

// Delete Category
exports.deleteCategory = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const deleted = await deleteCategory(id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  return res.json(new ApiResponse(200, null, "Category deleted successfully"));
});

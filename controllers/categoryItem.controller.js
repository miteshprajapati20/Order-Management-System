const { asyncHandler } = require("../helpers/asyncHandler.helper");
const { ApiError } = require("../helpers/ApiError.helper");
const { ApiResponse } = require("../helpers/ApiResponse.helper");
const {
  getCategoryItemById,
  createCategoryItem,
  updateCategoryItem,
  deleteCategoryItem,
  getAllCategoryItemsByCategory,
  createAssets,
  getTopItem,
  getAllCategoryItems,
  getTrendingItem,
  getInitialTopItem,
  getSearchedData,
} = require("../repositories/categoryItem.repository");
const { uploadImageToCloudinary } = require("../services/cloudinary.service");
const {
  createCategoryTypes,
  updateCategoryTypes,
} = require("../repositories/types.repository");
const { getAllCategories } = require("../repositories/category.repository");

// Create Menu Item
exports.createCategoryItem = asyncHandler(async (req, res) => {
  const { name, description, price, categoryId, isAvailable, types } = req.body;
  let itemTypes;
  if (Array.isArray(JSON.parse(types))) {
    itemTypes = JSON.parse(types);
  }
  const itemImage = req.file?.path;

  if (!itemImage) {
    throw new ApiError(400, "Please upload item image");
  }

  //upload images on cloudinary
  const itemImagesUrl = await uploadImageToCloudinary(itemImage);

  const newMenuItem = await createCategoryItem({
    name,
    description,
    price: Number(price),
    category_id: categoryId,
    is_available: isAvailable || true,
  });

  const allImages = await createAssets(
    newMenuItem.id,
    itemImagesUrl.secure_url
  );

  if (Array.isArray(JSON.parse(types))) {
    const ItemTypes = createCategoryTypes(newMenuItem.id, itemTypes);
  }

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        newMenuItem: newMenuItem.dataValues,
        imageUrl: itemImagesUrl.secure_url,
      },
      "Menu item created successfully"
    )
  );
});

// Get All Menu Items by Category
exports.getAllCategoryItemsByCategory = asyncHandler(async (req, res) => {
  const categoryId = req.params.categoryId;
  const menuItems = await getAllCategoryItemsByCategory(categoryId);

  return res.json(
    new ApiResponse(200, menuItems, "Menu items retrieved successfully")
  );
});

// Get Menu Item By ID
exports.getCategoryItemById = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const menuItem = await getCategoryItemById(id);

  if (!menuItem) {
    throw new ApiError(404, "Menu item not found");
  }

  const data = {
    ...menuItem.dataValues,
    types: menuItem.dataValues.types.map((type) => ({
      id: type.id,
      type: type.type,
    })),
  };

  return res.json(
    new ApiResponse(200, data, "Menu item retrieved successfully")
  );
});

// Update Menu Item
exports.updateCategoryItem = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const {
    name,
    description,
    price,
    categoryId,
    isAvailable,
    url: prevUrl,
    types,
  } = req.body;
  let url;
  const itemTypes = JSON.parse(types);

  if (req.file && req?.file?.path) {
    url = await uploadImageToCloudinary(req.file.path);
    await createAssets(id, url.secure_url);
  }

  const updatedMenuItem = await updateCategoryItem(id, {
    name,
    description,
    price,
    category_id: categoryId,
    is_available: isAvailable,
  });

  if (!updatedMenuItem) {
    throw new ApiError(404, "Menu item not found");
  }

  const updatedTypes = await updateCategoryTypes(id, itemTypes);

  const data = {
    ...updatedMenuItem.dataValues,
    url: url ? url.secure_url : prevUrl,
    types: updatedTypes,
  };

  return res.json(new ApiResponse(200, data, "Menu item updated successfully"));
});

// Delete Menu Item
exports.deleteCategoryItem = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const deleted = await deleteCategoryItem(id);

  if (!deleted) {
    throw new ApiError(404, "Menu item not found");
  }

  return res.json(new ApiResponse(200, null, "Menu item deleted successfully"));
});

exports.getTopItem = asyncHandler(async (req, res) => {
  const topItem = await getTopItem();

  if (!topItem) {
    throw new ApiError(404, "Top item not found");
  }

  if (!topItem.length) {
    const items = await getInitialTopItem();
    return res.json(
      new ApiResponse(200, items, "Top Item retrieved successfully")
    );
  }

  return res.json(
    new ApiResponse(200, topItem, "Top Item retrieved successfully")
  );
});

exports.getAllCategoryItems = asyncHandler(async (req, res) => {
  const categoryItems = await getAllCategoryItems();

  return res.json(
    new ApiResponse(200, categoryItems, "Category Items retrieved successfully")
  );
});

exports.getSearchedData = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const searchedItems = await getSearchedData(search);

  return res.json(
    new ApiResponse(200, searchedItems, "Searched items retrieved successfully")
  );
});

const { asyncHandler } = require("../helpers/asyncHandler.helper");
const { ApiError } = require("../helpers/ApiError.helper");
const { ApiResponse } = require("../helpers/ApiResponse.helper");
const {
  getTableById,
  createTable,
  updateTable,
  deleteTable,
  getAllTables,
} = require("../repositories/table.repository");

// Create Table
exports.createTable = asyncHandler(async (req, res) => {
  const { tableNo, capacity } = req.body;

  const newTable = await createTable({
    table_no: tableNo,
    capacity,
    is_available: true,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, newTable, "Table created successfully"));
});

// Get All Tables
exports.getAllTables = asyncHandler(async (req, res) => {
  const tables = await getAllTables();

  return res.json(
    new ApiResponse(200, tables, "Tables retrieved successfully")
  );
});

// Get Table By ID
exports.getTableById = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const table = await getTableById(id);

  if (!table) {
    throw new ApiError(404, "Table not found");
  }

  return res.json(new ApiResponse(200, table, "Table retrieved successfully"));
});

// Update Table
exports.updateTable = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const { tableNo, capacity, isAvailable } = req.body;

  const updatedTable = await updateTable(id, {
    table_no: tableNo,
    capacity,
    is_available: isAvailable,
  });

  if (!updatedTable[0]) {
    throw new ApiError(404, "Table not found");
  }

  const updated = await getTableById(id);

  return res.json(
    new ApiResponse(200, updated, "Table updated successfully")
  );
});

// Delete Table
exports.deleteTable = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const deleted = await deleteTable(id);

  if (!deleted) {
    throw new ApiError(404, "Table not found");
  }

  return res.json(new ApiResponse(200, null, "Table deleted successfully"));
});

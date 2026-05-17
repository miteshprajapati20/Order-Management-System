const { ApiResponse } = require("../helpers/ApiResponse.helper");
const { asyncHandler } = require("../helpers/asyncHandler.helper");
const { getOrderCountByFilter, getTrendingItem, getRevenueByFilter } = require("../repositories/dashboard.repository");

// admin route
exports.getOrderCountByFilter = asyncHandler(async(req,res)=>{
  const data = await getOrderCountByFilter(req.query.filter);

  return res.json(new ApiResponse(200, data, "Order Count By Month"));
})

exports.getTrendingItem = asyncHandler(async(req,res)=>{
  const data = await getTrendingItem();

  return res.json(new ApiResponse(200, data, "Trending Item"));
})

exports.getRevenueByFilter = asyncHandler(async(req,res)=>{
  const data = await getRevenueByFilter(req.query.filter);

  return res.json(new ApiResponse(200, data, "Trending Item"));
})
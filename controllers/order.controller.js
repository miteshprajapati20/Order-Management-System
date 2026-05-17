const { asyncHandler } = require("../helpers/asyncHandler.helper");
const { ApiError } = require("../helpers/ApiError.helper");
const { ApiResponse } = require("../helpers/ApiResponse.helper");
const {
  createOrder,
  getOrderById,
  updateOrder,
  deleteOrder,
  getAllOrders,
  getOrdersByUser,
  getSearchedOrderOfAdmin,
} = require("../repositories/order.repository");
const db = require("../models");
const {
  createNotification,
} = require("../repositories/notification.repository");
const { getUserByRoleId } = require("../repositories/user.repository");

// Create Order
exports.createOrder = asyncHandler(async (req, res) => {
  const { userId, tableId, total, orderItems } = req.body;

  const newOrder = await createOrder(
    {
      user_id: userId,
      table_id: tableId,
      total,
      start_time: new Date(),
    },
    orderItems
  );

  const tableReserved = await db.table.update(
    { is_available: false },
    { where: { id: tableId } }
  );

  return res
    .status(201)
    .json(new ApiResponse(201, newOrder, "Order created successfully"));
});

// Get All Orders
exports.getAllOrders = asyncHandler(async (req, res) => {
  const orders = await getAllOrders();

  return res.json(
    new ApiResponse(200, orders, "Orders retrieved successfully")
  );
});

// Get Order By ID
exports.getOrderById = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const order = await getOrderById(id);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return res.json(new ApiResponse(200, order, "Order retrieved successfully"));
});

// Update Order
exports.updateOrder = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const { status, orderItems } = req.body;

  let data = { status };
  const completeTime = status === "1" ? new Date() : null;

  if (orderItems && orderItems.length) {
    const total = orderItems.reduce((acc, item) => acc + item.price, 0);
    data.total = total;
  }

  data.complete_time = completeTime;

  const updatedOrder = await updateOrder(id, data, orderItems);

  if (!updatedOrder) {
    throw new ApiError(404, "Order not found");
  }

  const updated = await getOrderById(id);

  if (req.user.roleId === 2 || req.user.roleId === 3) {
    let msg = "";

    if (Number(status) === 1) {
      msg = `Your Order has been completed. Enjoy your meal!`;
    }
    if (Number(status) === -1) {
      msg = `Your Order has been cancelled. Please try again later.`;
    }
    if (Number(status) === 0) {
      msg = `Your Order status has been updated!`;
    }

    await createNotification({
      sender_id: req.user.id,
      reciever_id: updated.dataValues.user_id,
      order_id: updated.dataValues.id,
      message: msg,
      type: 1,
    });
  } else if (req.user.roleId === 1) {
    const users = await getUserByRoleId([2, 3]);

    const notification = await Promise.all(
      users.map(async (user) => {
        return await createNotification({
          sender_id: req.user.id,
          reciever_id: user.dataValues.id,
          order_id: updated.dataValues.id,
          message: `Order #${updated.dataValues.id} status has been updated!`,
          type: 3,
        });
      })
    );
  }

  return res.json(new ApiResponse(200, updated, "Order updated successfully"));
});

// Delete Order
exports.deleteOrder = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const order = await getOrderById(id);
  if (!order) {
    throw new ApiError(404, "Order not found");
  }
  const tableReserved = await db.table.update(
    { is_available: true },
    { where: { id: order.table_id } }
  );
  const deleted = await deleteOrder(id);

  if (!deleted) {
    throw new ApiError(404, "Order not found");
  }

  return res.json(new ApiResponse(200, null, "Order deleted successfully"));
});

exports.getOrdersOfUser = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const orders = await getOrdersByUser(userId);
  return res.json(
    new ApiResponse(200, orders, "Orders retrieved successfully")
  );
});

exports.getSearchedOrderOfAdmin = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const orders = await getSearchedOrderOfAdmin(search);
  return res.json(
    new ApiResponse(200, orders, "Searched orders retrieved successfully")
  );
});

exports.getSearchedOrderOfUser = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const userId = req.user.id;
  let orders;

  if (search.trim()) {
    orders = await getSearchedOrderOfUser(search, userId);
  } else {
    orders = await getAllOrders();
  }
  return res.json(
    new ApiResponse(200, orders, "Searched orders retrieved successfully")
  );
});

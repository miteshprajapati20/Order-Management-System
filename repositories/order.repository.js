const { Op } = require("sequelize");
const db = require("../models/index");
const { order, order_item, table, category_item, type, assets } = db;

exports.createOrder = async (orderDetails, orderItems) => {
  const t = await db.sequelize.transaction();
  try {
    const newOrder = await order.create(orderDetails, { transaction: t });
    const orderItemsWithOrderId = orderItems.map((item) => ({
      ...item,
      order_id: newOrder.id,
    }));
    await order_item.bulkCreate(orderItemsWithOrderId, { transaction: t });
    await t.commit();
    return newOrder;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

exports.getOrderById = async (id) => {
  try {
    const res = await order.findByPk(id, {
      include: [
        {
          model: order_item,
          attributes: [
            "id",
            "order_id",
            "item_id",
            "type_id",
            "quantity",
            "price",
          ],
          include: [
            {
              model: category_item,
            },
            {
              model: type,
            },
          ],
        },
        {
          model: table,
        },
      ],
    });

    return res;
  } catch (error) {
    console.error("Error fetching order:", error);
    throw error;
  }
};

exports.updateOrder = async (id, updateDetails, newOrderItems) => {
  const t = await db.sequelize.transaction();

  try {
    const orderDetails = await order.findOne({ where: { id: id } });

    if (!orderDetails) {
      await t.rollback();
      throw new Error("Order Not found");
    }

    const updatedOrder = await order.update(updateDetails, {
      where: { id },
      transaction: t,
    });

    if (!updatedOrder[0]) {
      await t.rollback();
      throw new Error("Order Not found");
    }

    if (newOrderItems && newOrderItems.length > 0) {
      const existingOrderItems = await order_item.findAll({
        attributes: ["order_id", "item_id", "id"],
        where: { order_id: id },
        transaction: t,
      });

      const existingOrderItemsId = existingOrderItems.map((item) => item.id);
      const newOrderItemsId = newOrderItems.map((item) => Number(item.id));

      // Delete order items that are not in the newOrderItems array
      for (const item of existingOrderItems) {
        if (!newOrderItemsId.includes(item.id)) {
          await order_item.destroy({
            where: { id: item.id },
            transaction: t,
          });
        }
      }

      // Insert or update order items
      for (const item of newOrderItems) {
        if (item.type_id === "-") {
          item.type_id = null;
        }

        if (existingOrderItemsId.includes(Number(item.id))) {
          await order_item.update(item, {
            where: { id: item.id },
            transaction: t,
          });
        } else {
          item.order_id = id;
          await order_item.create(item, {
            transaction: t,
          });
        }
      }
    }
    if (updateDetails.status === "1" || updateDetails.status === "-1") {
      console.log(updateDetails)
      const tableUpdate = await table.update(
        { is_available: true },
        { where: { id: orderDetails.table_id } },
        { transaction: t }
      );
    }

    await t.commit();
    return updatedOrder;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

exports.deleteOrder = async (id) => {
  try {
    const deleted = await order.destroy({
      where: { id },
    });
    return deleted;
  } catch (error) {
    throw error;
  }
};

exports.getAllOrders = async () => {
  try {
    const orders = await order.findAll({
      attributes: [
        "id",
        "status",
        "total",
        "table_id",
        "user_id",
        "start_time",
        "complete_time",
        "created_at",
      ],
      include: [
        {
          model: order_item,
          attributes: [
            "id",
            "order_id",
            "item_id",
            "type_id",
            "quantity",
            "price",
          ],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    return orders;
  } catch (error) {
    throw error;
  }
};

exports.getOrdersByUser = async (userId) => {
  try {
    const orders = await order.findAll({
      include: [
        {
          model: order_item,
          attributes: [
            "id",
            "order_id",
            "item_id",
            "type_id",
            "quantity",
            "price",
          ],
        },
      ],
      where: { user_id: userId },
      order: [["created_at", "DESC"]],
    });

    return orders;
  } catch (error) {
    throw error;
  }
};

exports.getSearchedOrderOfAdmin = async (search) => {
  try {
    const statusTerms = [
      { term: "pending", value: 0 },
      { term: "completed", value: 1 },
      { term: "cancelled", value: -1 },
    ];

    const matchingStatusValues = statusTerms
      .filter((status) =>
        status.term.toLowerCase().includes(search.toLowerCase())
      )
      .map((status) => status.value);

    const orders = await order.findAll({
      where: {
        [Op.or]: {
          id: {
            [Op.like]: `%${search}%`,
          },
          total: {
            [Op.like]: `%${search}%`,
          },
          table_id: {
            [Op.like]: `%${search}%`,
          },
          user_id: {
            [Op.like]: `%${search}%`,
          },
          status: {
            [Op.in]: matchingStatusValues,
          },
        },
      },
      attributes: [
        "id",
        "status",
        "total",
        "table_id",
        "user_id",
        "start_time",
        "complete_time",
        "created_at",
      ],
      include: [
        {
          model: order_item,
          attributes: [
            "id",
            "order_id",
            "item_id",
            "type_id",
            "quantity",
            "price",
          ],
        },
      ],
      order: [["created_at", "DESC"]],
    });
    const data = [...orders];
    const searchResult = data.map((order) => ({
      id: order.dataValues.id,
      total: order.dataValues.total,
      table_id: order.dataValues.table_id,
      user_id: order.dataValues.user_id,
      start_time: new Date(order.dataValues.start_time).toLocaleTimeString(),
      date: new Date(order.dataValues.start_time).toLocaleDateString(),
      complete_time: order.dataValues.complete_time
        ? new Date(order.dataValues.complete_time).toLocaleTimeString()
        : "Not Completed",
      status_str:
        order.dataValues.status === -1
          ? "Cancelled"
          : order.status === 0
          ? "Pending"
          : order.status === 1
          ? "Completed"
          : "",
    }));
    return searchResult;
  } catch (error) {
    throw error;
  }
};

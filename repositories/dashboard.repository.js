const db = require("../models/index");
const { fn, col } = require("sequelize");
const { order, order_item, category_item } = db;

exports.getOrderCountByFilter = async (filter) => {
  try {
    let formattedResults;
    if (filter === "month") {
      const results = await order.findAll({
        attributes: [
          [fn("DATE_FORMAT", col("created_at"), "%Y-%m"), "month"],
          [fn("COUNT", col("id")), "order_count"],
        ],
        group: [fn("DATE_FORMAT", col("created_at"), "%Y-%m")],
        order: [[fn("DATE_FORMAT", col("created_at"), "%Y-%m"), "ASC"]],
      });
      formattedResults = results.map((result) => ({
        data: result.dataValues.month,
        order_count: result.dataValues.order_count,
      }));
    } else if (filter === "week") {
      const results = await order.findAll({
        attributes: [
          [fn("DATE_FORMAT", col("created_at"), "%Y-%U"), "week"],
          [fn("COUNT", col("id")), "order_count"],
        ],
        group: [fn("DATE_FORMAT", col("created_at"), "%Y-%U")],
        order: [[fn("DATE_FORMAT", col("created_at"), "%Y-%U"), "ASC"]],
      });
      formattedResults = results.map((result) => ({
        data: result.dataValues.week,
        order_count: result.dataValues.order_count,
      }));
    } else if (filter === "year") {
      const results = await order.findAll({
        attributes: [
          [fn("DATE_FORMAT", col("created_at"), "%Y"), "year"],
          [fn("COUNT", col("id")), "order_count"],
        ],
        group: [fn("DATE_FORMAT", col("created_at"), "%Y")],
        order: [[fn("DATE_FORMAT", col("created_at"), "%Y"), "ASC"]],
      });
      formattedResults = results.map((result) => ({
        data: result.dataValues.year,
        order_count: result.dataValues.order_count,
      }));
    }

    return formattedResults;
  } catch (error) {
    throw error;
  }
};

exports.getTrendingItem = async () => {
  try {
    const topItems = await order_item.findAll({
      attributes: [
        "item_id",
        [
          db.Sequelize.fn("SUM", db.Sequelize.col("quantity")),
          "total_quantity",
        ],
      ],
      group: ["item_id"],
      order: [[db.Sequelize.literal("total_quantity"), "DESC"]],
      include: [
        {
          model: category_item,
          attributes: ["name", "price"],
          required: true,
        },
      ],
      limit: 5,
    });

    const items = topItems.map((item) => ({
      item_id: item.dataValues.item_id,
      name: item.dataValues.category_item.name,
      price: item.dataValues.category_item.price,
      total_quantity: item.dataValues.total_quantity,
    }));

    return items;
  } catch (error) {
    throw error;
  }
};

// monthly revenue for the chart
exports.getRevenueByFilter = async (filter) => {
  try {
    let formattedResults;
    if (filter === "month") {
      const results = await order.findAll({
        attributes: [
          [
            db.Sequelize.fn(
              "date_format",
              db.Sequelize.col("created_at"),
              "%Y-%m"
            ),
            "month",
          ],
          [db.Sequelize.fn("sum", db.Sequelize.col("total")), "total_amount"],
        ],
        where: { status: 1 },
        group: ["month"],
        order: [[db.Sequelize.literal("month"), "ASC"]],
      });
      formattedResults = results.map((result) => ({
        data: result.dataValues.month,
        revenue: result.dataValues.total_amount,
      }));
    } else if (filter === "week") {
      const results = await order.findAll({
        attributes: [
          [
            db.Sequelize.fn(
              "date_format",
              db.Sequelize.col("created_at"),
              "%Y-%U"
            ),
            "week",
          ],
          [db.Sequelize.fn("sum", db.Sequelize.col("total")), "total_amount"],
        ],
        where: { status: 1 },
        group: ["week"],
        order: [[db.Sequelize.literal("week"), "ASC"]],
      });

      formattedResults = results.map((result) => ({
        data: result.dataValues.week,
        revenue: result.dataValues.total_amount,
      }));
    } else if (filter === "year") {
      const results = await order.findAll({
        attributes: [
          [
            db.Sequelize.fn(
              "date_format",
              db.Sequelize.col("created_at"),
              "%Y"
            ),
            "year",
          ],
          [db.Sequelize.fn("sum", db.Sequelize.col("total")), "total_amount"],
        ],
        where: { status: 1 },
        group: ["year"],
        order: [[db.Sequelize.literal("year"), "ASC"]],
      });
      formattedResults = results.map((result) => ({
        data: result.dataValues.year,
        revenue: result.dataValues.total_amount,
      }));
    }
    return formattedResults;
  } catch (error) {
    throw error;
  }
};

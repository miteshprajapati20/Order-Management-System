const express = require("express");
const app = express();
require("dotenv").config();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const router = require("./routes/index.routes");
const { cloudinaryConnect } = require("./config/cloudinary");
const PORT = process.env.PORT || 8000;
const { Server } = require("socket.io");
const db = require("./models");
const { Op } = require("sequelize");
const { getOrderById } = require("./repositories/order.repository");
const { updateTable } = require("./repositories/table.repository");
const {
  createNotification,
  getNotificationByUserId,
} = require("./repositories/notification.repository");

const server = app.listen(PORT, () => {
  console.log("=================================");
  console.log(`🚀 App listening on the port ${PORT}`);
  console.log("=================================");
});

// socket configuration
const io = new Server(server);

io.on("connection", (socket) => {
  let req = socket.handshake;
  let url = req.headers.referer;
  let time = new Date(req.time).toLocaleString();
  let fullURL = `${time} : SOCKET :  ${url} \n`;
  const intervals = [];
  socket.on("check_permission", async (orderId) => {
    const order = await getOrderById(orderId);

    if (!order) {
      socket.emit("permission", {
        allowed: false,
        message: "Order not found",
      });
      return;
    }

    const startTime = new Date(order.start_time);
    const currentTime = new Date();
    const diffInMinutes = (currentTime - startTime) / (1000 * 60);

    if (diffInMinutes <= 5) {
      socket.emit("permission", { allowed: true });
    } else {
      socket.emit("permission", {
        allowed: false,
        message: "Edit window has passed",
      });
    }
  });

  socket.on("send_notification_to_restaurant", async (id) => {
    const order = await getOrderById(id);

    const users = await db.user.findAll({
      where: { role_id: { [Op.in]: [2, 3] } },
    });
    socket.broadcast.emit("fetchOrders");
    const notifications = await Promise.all(
      users.map(async (user) => {
        const notification = await createNotification({
          sender_id: order.dataValues.user_id,
          reciever_id: user.dataValues.id,
          order_id: order.dataValues.id,
          message: `New order #${order.id} has been placed`,
          type: 0,
        });
        return notification;
      })
    );

    const update = async () => {
      await updateTable(order.dataValues.table_id, { is_available: true });
    };

    const checkStatus = async () => {
      const order = await getOrderById(id);

      if (order.status === 0) {
        const notifications = await Promise.all(
          users.map(async (user) => {
            const notification = await createNotification({
              sender_id: order.dataValues.user_id,
              reciever_id: user.dataValues.id,
              order_id: order.dataValues.id,
              message: `Warning! order #${order.id} has not been prepared`,
              type: 3,
            });
            return notification;
          })
        );
        notifications.forEach((notification) => {
          socket.broadcast.emit(
            `fetchNotificationOfUser-${notification.dataValues.reciever_id}`
          );
        });
      }else{
        update();
      }
    };

    setTimeout(() => {
      checkStatus()
      socket.broadcast.emit("fetchTables");
    }, 1800000);

    notifications.forEach((notification) => {
      socket.broadcast.emit(
        `fetchNotificationOfUser-${notification.dataValues.reciever_id}`
      );
    });
  });

  socket.on("fetchAllTables", () => {
    setTimeout(() => {
      socket.broadcast.emit("fetchTables");
    }, 1000);
  });

  socket.on("fetchNotifications", (id) => {
    const notificationInterval = setInterval(() => {
      socket.broadcast.emit(`fetchNotificationOfUser-${id}`);
    }, 60 * 1000);
    intervals.push(notificationInterval);
  });

  socket.on("sendNotificationToUser", async (orderId) => {
    const order = await getOrderById(orderId);
    if (!order) {
      return;
    }
    const user = await db.user.findByPk(order.dataValues.user_id);
    if (!user) {
      return;
    }
    socket.broadcast.emit("fetchTables");
    socket.broadcast.emit(`fetchNotificationOfUser-${user.dataValues.id}`);
  });

  socket.on("fetchOrder", (orderId) => {
    socket.broadcast.emit("fetchOrders");
    socket.broadcast.emit(`fetchOrder-${orderId}`);
  });

  socket.on("fetchProduct", (id) => {
    socket.broadcast.emit(`fetchAllProducts`);
    socket.broadcast.emit(`fetchProduct-${id}`);
  });

  socket.on("fetchProducts", () => {
    socket.broadcast.emit(`fetchAllProducts`);
  });

  socket.emit("message", "hello connected");

  socket.on("disconnect", () => {
    intervals.forEach((interval) => {
      clearInterval(interval);
    });
    console.log("A user disconnected");
  });
});

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static("public"));
app.use(
  cors({
    origin: ["http://192.168.22.79:3000", "http://localhost:3000"],
    credentials: true,
  })
);

app.use("/", router);

cloudinaryConnect();

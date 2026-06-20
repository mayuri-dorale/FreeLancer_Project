require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const http = require("http");
const { Server } = require("socket.io");
const Message =require("./models/Message");
const Notification = require("./models/Notification");

const Conversation = require("./models/Conversation");

connectDB();

const server = http.createServer(app);
const io = require("socket.io")(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "http://10.255.174.93:8080",
      "https://tanstack-start-app.freelance-marketplace-app.workers.dev",
    ],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Make io available globally if needed
app.set("io", io);
const users = {};

io.on("connection", (socket) => {

  console.log(
    "User Connected:",
    socket.id
  );
  socket.on(
  "registerUser",
  (userId) => {

    users[userId] =
      socket.id;

    console.log(
      "Registered User:",
      userId,
      socket.id
    );
  }
);

  socket.on(
    "joinConversation",
    (conversationId) => {

      socket.join(
        conversationId
      );

      console.log(
        `Joined room ${conversationId}`
      );
    }
  );

  // =====================
  // SEND MESSAGE
  // =====================

 socket.on(
  "sendMessage",
  async (data) => {

    try {

      console.log(
        "MESSAGE RECEIVED:",
        data
      );

      const msg =
        await Message.create({
          conversation:
            data.conversation,
          sender:
            data.sender,
          text:
            data.text,
        });

      const populatedMsg =
  await Message.findById(
    msg._id
  ).populate(
    "sender",
    "firstName lastName"
  );
 

// Save notification in DB
const conversation =
  await Conversation.findById(
    data.conversation
  );

const receiverId =
  conversation.client.toString() ===
  data.sender

    ? conversation.freelancer.toString()

    : conversation.client.toString();
const receiverSocket =
  users[receiverId];

await Notification.create({
  user:
    receiverId,

  title:
    "New Message",

  message:
    populatedMsg.text,

  type:
    "chat",
});

// Real-time chat message
io.to(
  data.conversation
).emit(
  "receiveMessage",
  populatedMsg
);

// Real-time notification
if (receiverSocket) {

  io.to(
    receiverSocket
  ).emit(
    "newNotification",
    {
      conversationId:
        data.conversation,

      sender:
        populatedMsg.sender,

      text:
        populatedMsg.text,

      type:
        "message",
    }
  );

}
    } catch (error) {

      console.log(
        "Message Error:",
        error
      );

    }

  }
  
  
);


socket.on(
  "disconnect",
  () => {

    for (
      const userId
      in users
    ) {

      if (
        users[userId] ===
        socket.id
      ) {

        delete users[userId];

      }

    }

    console.log(
      "User Disconnected"
    );

  }
);
});

const PORT =
  process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});
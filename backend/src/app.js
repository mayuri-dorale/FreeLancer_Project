const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const proposalRoutes =require("./routes/proposalRoutes");
const chatRoutes =require("./routes/chatRoutes");
const notificationRoutes =require("./routes/notificationRoutes");
const reviewRoutes =require("./routes/reviewRoutes");
const paymentRoutes =require("./routes/paymentRoutes");
const userRoutes =require("./routes/userRoutes");
const dashboardRoutes =require(  "./routes/dashboardRoutes");

const app = express();


// MIDDLEWARE
app.use(cors({
  origin: true,
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

app.use(morgan("dev"));


// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/proposals",proposalRoutes);
app.use("/api/chat",chatRoutes);
app.use("/api/notifications",notificationRoutes);
app.use("/api/reviews",  reviewRoutes);
app.use("/api/payments",paymentRoutes);
app.use("/api/users",userRoutes);
app.use("/api/dashboard",dashboardRoutes);

app.get("/", (req, res) => {
  res.send("Freelance Marketplace API Running");
});

module.exports = app;
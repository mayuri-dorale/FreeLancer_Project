const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");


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


app.get("/", (req, res) => {
  res.send("Freelance Marketplace API Running");
});

module.exports = app;
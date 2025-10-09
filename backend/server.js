const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB setup
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/colivio")
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    console.log("Server will continue running without database connection");
  });

mongoose.connection.on("connected", () => {
  console.log("MongoDB connected");
});
mongoose.connection.on("error", (err) => {
  console.error("MongoDB connection error:", err.message);
});

// ✅ Seller Login
const sellerAuthRoutes = require("./routes/sellerAuth");
app.use("/api/seller", sellerAuthRoutes);

const userRoutes = require("./routes/userRoutes");
app.use("/api/user/profile-data", userRoutes);

const userAuthRoutes = require("./routes/userAuth");
app.use("/api/user", userAuthRoutes);

const technicianAuthRoutes = require("./routes/technicianAuth");
app.use("/api/technician", technicianAuthRoutes);

const roommateRoutes = require("./routes/roommateRoutes");
app.use("/api/omnidium", roommateRoutes);

// Test endpoint
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is working!", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

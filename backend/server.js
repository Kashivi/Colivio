const express = require("express");
const cors = require("cors");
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
    // Load (or train) the roommate-matching model from stored feedback.
    return require("./services/matchModel")
      .initMatchModel()
      .catch((err) => console.warn("Match model init failed, using prior weights:", err.message));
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

const userAuthRoutes = require("./routes/userAuth");
app.use("/api/user", userAuthRoutes);

const technicianAuthRoutes = require("./routes/technicianAuth");
app.use("/api/technician", technicianAuthRoutes);

const roommateRoutes = require("./routes/roommateRoutes");
app.use("/api/omnidium", roommateRoutes);

// Resource APIs (all require a valid JWT; see middleware/auth.js)
app.use("/api/profiles", require("./routes/profileRoutes"));
app.use("/api/listings", require("./routes/listingRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));
app.use("/api/maintenance", require("./routes/maintenanceRoutes"));
app.use("/api/match-feedback", require("./routes/matchFeedbackRoutes"));
app.use("/api/matches", require("./routes/matchRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Test endpoint
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is working!", timestamp: new Date().toISOString() });
});

// Must be registered after all routes
app.use(require("./middleware/errorHandler"));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

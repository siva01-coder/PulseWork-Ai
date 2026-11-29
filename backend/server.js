
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to InternTrack API!",
  });
});

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "InternTrack backend is running successfully!",
    server: "Node.js + Express",
  });
});

// Sample tasks API
app.get("/api/tasks", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Tasks retrieved successfully",
    tasks: [
      {
        id: 1,
        title: "Build React Dashboard",
        status: "In Progress",
        priority: "High",
      },
      {
        id: 2,
        title: "Configure Axios",
        status: "Completed",
        priority: "Medium",
      },
    ],
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Global Express error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`InternTrack server running on http://localhost:${PORT}`);
});

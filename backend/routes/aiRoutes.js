const express = require("express");
const rateLimit = require("express-rate-limit");
const { protect } = require("../middleware/authMiddleware");
const {
  summarizeTask,
  chat,
} = require("../controllers/aiController");

const router = express.Router();

const summaryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => req.user.id,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "AI summary rate limit exceeded. Please wait 15 minutes before trying again.",
    });
  },
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => req.user.id,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many AI messages. Please wait a moment and try again.",
    });
  },
});

router.post("/summarize-task", protect, summaryLimiter, summarizeTask);
router.post("/chat", protect, chatLimiter, chat);

module.exports = router;

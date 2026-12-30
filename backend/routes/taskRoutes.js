
const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");
const { protect, authorize } = require("../middleware/authMiddleware");

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

router.use(protect);

// CREATE TASK
router.post("/", upload.single("attachment"), createTask);

// READ ALL TASKS
router.get("/", getTasks);

// READ SINGLE TASK
router.get("/:id", getTaskById);

// UPDATE TASK
router.put("/:id", upload.single("attachment"), updateTask);

// DELETE TASK
router.delete("/:id", authorize("Admin"), deleteTask);

module.exports = router;

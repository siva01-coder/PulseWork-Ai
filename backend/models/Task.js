
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: [3, "Title must contain at least 3 characters"],
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Task description is required"],
      trim: true,
      minlength: 10,
      maxlength: 500,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Frontend",
        "Backend",
        "Database",
        "Documentation",
        "Testing",
      ],
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["To Do", "In Progress", "Completed"],
      default: "To Do",
    },

    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    attachment: {
      url: {
        type: String,
        default: null,
      },
      publicId: {
        type: String,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Task", taskSchema);

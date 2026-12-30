
const Task = require("../models/Task");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

// Upload image buffer to Cloudinary
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "interntrack/tasks",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(file.buffer);
  });
};

// Delete image from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });

  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error("Unable to delete image from Cloudinary.");
  }
};

// CREATE TASK
exports.createTask = async (req, res, next) => {
  let uploadedImage = null;

  try {
    const {
      title,
      description,
      category,
      priority,
      status,
      dueDate,
      assignedTo,
    } = req.body;

    let assignedUserId = assignedTo || null;

    if (req.user.role === "Member") {
      assignedUserId = req.user.id;
    }

    if (assignedUserId) {
      const userExists = await User.findById(assignedUserId);

      if (!userExists) {
        return res.status(404).json({
          success: false,
          message: "Assigned user not found",
        });
      }
    }

    // Upload attachment if provided
    if (req.file) {
      uploadedImage = await uploadToCloudinary(req.file);
    }

    const task = await Task.create({
      title,
      description,
      category,
      priority,
      status,
      dueDate,
      assignedTo: assignedUserId,
      attachment: uploadedImage || undefined,
    });

    await task.populate("assignedTo", "name email role");

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    // Remove uploaded image if database creation fails
    if (uploadedImage?.publicId) {
      try {
        await deleteFromCloudinary(uploadedImage.publicId);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError.message);
      }
    }

    next(error);
  }
};

// READ ALL TASKS
exports.getTasks = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "Admin"
        ? {}
        : { assignedTo: req.user.id };

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// READ SINGLE TASK
exports.getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email role");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (
      req.user.role === "Member" &&
      task.assignedTo?._id?.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this task.",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE TASK
exports.updateTask = async (req, res, next) => {
  let newImage = null;

  try {
    const allowedFields = [
      "title",
      "description",
      "category",
      "priority",
      "status",
      "dueDate",
      "assignedTo",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      req.user.role === "Member" &&
      Object.prototype.hasOwnProperty.call(updates, "assignedTo")
    ) {
      return res.status(403).json({
        success: false,
        message: "Members cannot assign tasks to other users.",
      });
    }

    if (
      Object.prototype.hasOwnProperty.call(updates, "assignedTo") &&
      updates.assignedTo
    ) {
      const userExists = await User.findById(updates.assignedTo);

      if (!userExists) {
        return res.status(404).json({
          success: false,
          message: "Assigned user not found",
        });
      }
    }

    const existingTask = await Task.findById(req.params.id);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (
      req.user.role === "Member" &&
      existingTask.assignedTo?.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this task.",
      });
    }

    // Upload replacement image
    if (req.file) {
      newImage = await uploadToCloudinary(req.file);
      updates.attachment = newImage;
    }

    const oldPublicId = existingTask.attachment?.publicId;

    try {
      Object.assign(existingTask, updates);
      await existingTask.save();
    } catch (saveError) {
      if (newImage?.publicId) {
        try {
          await deleteFromCloudinary(newImage.publicId);
        } catch (cleanupError) {
          console.error("New image cleanup failed:", cleanupError.message);
        }
      }

      throw saveError;
    }

    // Remove old image only after successful database update
    if (newImage && oldPublicId) {
      try {
        await deleteFromCloudinary(oldPublicId);
      } catch (cleanupError) {
        console.error("Old image cleanup failed:", cleanupError.message);
      }
    }

    await existingTask.populate("assignedTo", "name email role");

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: existingTask,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE TASK
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    // Delete associated image from Cloudinary
    if (task.attachment?.publicId) {
      try {
        await deleteFromCloudinary(task.attachment.publicId);
      } catch (cleanupError) {
        console.error("Cloudinary deletion failed:", cleanupError.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

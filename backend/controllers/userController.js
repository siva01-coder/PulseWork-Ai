
const crypto = require("crypto");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const matchesInviteCode = (submitted, expected) => {
  if (typeof submitted !== "string" || typeof expected !== "string") return false;
  const a = Buffer.from(submitted.trim(), "utf8");
  const b = Buffer.from(expected.trim(), "utf8");
  return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b);
};

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role === "Admin" ? "Admin" : "Member",
  department: user.department,
  isActive: user.isActive,
});

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, department, role, adminCode } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    let assignedRole = "Member";
    if (role === "Admin") {
      const configuredCode = process.env.ADMIN_REGISTRATION_CODE?.trim();
      if (!configuredCode) {
        return res.status(403).json({
          success: false,
          message: "Admin registration is disabled on this server.",
        });
      }
      if (typeof adminCode !== "string" || !adminCode.trim()) {
        return res.status(400).json({
          success: false,
          message: "Admin invite code is required to register as an Admin.",
        });
      }
      if (!matchesInviteCode(adminCode, configuredCode)) {
        return res.status(403).json({
          success: false,
          message: "Invalid admin invite code.",
        });
      }
      assignedRole = "Admin";
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      department,
      role: assignedRole,
    });
    const token = signToken(user);

    res.status(201).json({
      success: true,
      token,
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !user.password || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: "This account is inactive.",
      });
    }

    res.status(200).json({
      success: true,
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: publicUser(req.user.user),
  });
};

// CREATE USER
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, role, department } = req.body;
    if (!req.body.password) {
      return res.status(400).json({
        success: false,
        message: "Password is required.",
      });
    }
    if (req.body.password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: email?.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const user = await User.create({
      name,
      email,
      password: req.body.password,
      role: role === "Admin" ? "Admin" : "Member",
      department,
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// READ ALL USERS
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// READ SINGLE USER
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE USER
exports.updateUser = async (req, res, next) => {
  try {
    const allowedFields = [
      "name",
      "email",
      "role",
      "password",
      "department",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.role !== undefined) {
      updates.role = updates.role === "Admin" ? "Admin" : "Member";
    }
    if (updates.password !== undefined) {
      if (updates.password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters.",
        });
      }
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    Object.assign(user, updates);
    await user.save();

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE USER
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

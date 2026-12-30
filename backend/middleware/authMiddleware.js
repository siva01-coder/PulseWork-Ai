const jwt = require("jsonwebtoken");
const User = require("../models/User");

const normalizedRole = (role) =>
  role === "Admin" ? "Admin" : "Member";

exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    req.user = {
      id: user._id.toString(),
      role: normalizedRole(user.role),
      user,
    };
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }
};

exports.authorize = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to perform this action.",
    });
  }
  next();
};

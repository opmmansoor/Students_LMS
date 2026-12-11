
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// Safe user response: never return password or password hash
const formatUser = (user) => ({
  id: user._id,
  username: user.username,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

// Check whether another active admin exists
const hasAnotherActiveAdmin = async (userId) => {
  return User.exists({
    _id: { $ne: userId },
    role: "admin",
    isActive: true,
  });
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username?.trim() || !password) {
      return res.status(400).json({
        message: "Username and password are required",
      });
    }

    const user = await User.findOne({
      username: username.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid username or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account is inactive. Contact admin.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid username or password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};

// ADMIN: GET ALL USERS
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Users fetched successfully",
      count: users.length,
      users: users.map(formatUser),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch users",
      error: error.message,
    });
  }
};

// ADMIN: CREATE USER
export const createUser = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    if (!username?.trim() || !password) {
      return res.status(400).json({
        message: "Username and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    if (role && !["admin", "staff"].includes(role)) {
      return res.status(400).json({
        message: "Invalid user role",
      });
    }

    const normalizedUsername = username.trim().toLowerCase();

    const existingUser = await User.findOne({
      username: normalizedUsername,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Username already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      username: normalizedUsername,
      password: hashedPassword,
      role: role || "staff",
    });

    return res.status(201).json({
      message: "Authorized user created successfully",
      user: formatUser(newUser),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Username already exists",
      });
    }

    return res.status(500).json({
      message: "Unable to create user",
      error: error.message,
    });
  }
};

// ADMIN: UPDATE USERNAME OR ROLE
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, role } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (username !== undefined) {
      if (!username.trim()) {
        return res.status(400).json({
          message: "Username cannot be empty",
        });
      }

      const normalizedUsername = username.trim().toLowerCase();

      const existingUser = await User.findOne({
        username: normalizedUsername,
        _id: { $ne: id },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Username already exists",
        });
      }

      user.username = normalizedUsername;
    }

    if (role !== undefined) {
      if (!["admin", "staff"].includes(role)) {
        return res.status(400).json({
          message: "Invalid user role",
        });
      }

      // Prevent changing your own admin role
      if (
        String(req.user._id) === String(user._id) &&
        role !== user.role
      ) {
        return res.status(403).json({
          message: "You cannot change your own role",
        });
      }

      // Do not remove the last active admin
      if (
        user.role === "admin" &&
        role === "staff" &&
        user.isActive &&
        !(await hasAnotherActiveAdmin(user._id))
      ) {
        return res.status(400).json({
          message: "Cannot remove the last active administrator",
        });
      }

      user.role = role;
    }

    await user.save();

    return res.status(200).json({
      message: "User updated successfully",
      user: formatUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Username already exists",
      });
    }

    return res.status(500).json({
      message: "Unable to update user",
      error: error.message,
    });
  }
};

// ADMIN: ACTIVATE OR DEACTIVATE USER
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (
      String(req.user._id) === String(user._id) &&
      !isActive
    ) {
      return res.status(403).json({
        message: "You cannot deactivate your own account",
      });
    }

    if (
      user.role === "admin" &&
      user.isActive &&
      !isActive &&
      !(await hasAnotherActiveAdmin(user._id))
    ) {
      return res.status(400).json({
        message: "Cannot deactivate the last active administrator",
      });
    }

    user.isActive = isActive;
    await user.save();

    return res.status(200).json({
      message: `User ${isActive ? "activated" : "deactivated"} successfully`,
      user: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update user status",
      error: error.message,
    });
  }
};

// ADMIN: RESET ANOTHER USER'S PASSWORD
export const resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    if (String(req.user._id) === String(id)) {
      return res.status(403).json({
        message: "Use the admin account recovery process for your own account",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.password = await bcrypt.hash(password, 12);
    await user.save();

    return res.status(200).json({
      message: "User password reset successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to reset password",
      error: error.message,
    });
  }
};

// ADMIN: DELETE USER
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (String(req.user._id) === String(id)) {
      return res.status(403).json({
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (
      user.role === "admin" &&
      user.isActive &&
      !(await hasAnotherActiveAdmin(user._id))
    ) {
      return res.status(400).json({
        message: "Cannot delete the last active administrator",
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to delete user",
      error: error.message,
    });
  }
};

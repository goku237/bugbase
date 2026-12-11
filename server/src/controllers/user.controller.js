import User from "../models/user.model.js";
import Bug from "../models/bug.model.js";


/**
 * GET ALL USERS (Admin)
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

/**
 * GET USER BY ID (Admin)
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

/**
 * UPDATE USER ROLE (Admin)
 */
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!["admin", "developer", "reporter"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role"
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User role updated",
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE USER (Admin)
 */
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: "User deleted"
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [reported, assigned] = await Promise.all([
      Bug.countDocuments({ createdBy: userId }),
      Bug.countDocuments({ assignedTo: userId })
    ]);

    res.json({
      success: true,
      stats: {
        reportedBugs: reported,
        assignedBugs: assigned
      }
    });
  } catch (error) {
    next(error);
  }
};
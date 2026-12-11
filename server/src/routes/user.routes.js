import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import roleMiddleware from "../middlewares/role.middleware.js";
import {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
  getDashboardStats
} from "../controllers/user.controller.js";

const router = express.Router();

/**
 * List users — all authenticated (for assignee pickers)
 */
router.get(
  "/",
  authMiddleware,
  getAllUsers
);

router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  getUserById
);

router.put(
  "/:id/role",
  authMiddleware,
  roleMiddleware("admin"),
  updateUserRole
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteUser
);

router.get(
  "/dashboard/stats",
  authMiddleware,
  getDashboardStats
);

export default router;

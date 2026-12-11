import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import roleMiddleware from "../middlewares/role.middleware.js";
import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember
} from "../controllers/project.controller.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin", "developer"),
  createProject
);

router.get("/", authMiddleware, getAllProjects);

router.get("/:id", authMiddleware, getProjectById);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "developer"),
  updateProject
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteProject
);

router.post(
  "/:id/members",
  authMiddleware,
  roleMiddleware("admin", "developer"),
  addMember
);

router.delete(
  "/:id/members",
  authMiddleware,
  roleMiddleware("admin", "developer"),
  removeMember
);

export default router;

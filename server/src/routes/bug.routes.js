import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import roleMiddleware from "../middlewares/role.middleware.js";
import {
  createBug,
  getAllBugs,
  getBugById,
  updateBug,
  deleteBug,
  getBugStats
} from "../controllers/bug.controller.js";

import {
  createBugValidator,
  updateBugValidator,
  listBugsValidator
} from "../validators/bug.validator.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin", "developer", "reporter"),
  createBugValidator,
  createBug
);

router.get(
  "/stats/summary",
  authMiddleware,
  getBugStats
);

router.get(
  "/",
  authMiddleware,
  listBugsValidator,
  getAllBugs
);

router.get(
  "/:id",
  authMiddleware,
  getBugById
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "developer"),
  updateBugValidator,
  updateBug
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "developer"),
  deleteBug
);

export default router;

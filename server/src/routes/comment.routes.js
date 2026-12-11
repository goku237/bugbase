import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  addComment,
  getCommentsByBug
} from "../controllers/comment.controller.js";
import { commentValidator } from "../validators/comment.validator.js";

const router = express.Router();

router.post(
  "/:bugId",
  authMiddleware,
  commentValidator,
  addComment
);

router.get(
  "/:bugId",
  authMiddleware,
  getCommentsByBug
);

export default router;

import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import upload from "../config/multer.js";
import {
  addAttachment,
  getAttachmentsByBug,
  downloadAttachment
} from "../controllers/attachment.controller.js";

const router = express.Router();

/**
 * Download attachment file (public — files are stored in GridFS with unguessable IDs)
 */
router.get("/file/:id", downloadAttachment);

/**
 * Upload attachment
 */
router.post(
  "/:bugId",
  authMiddleware,
  upload.single("file"),
  addAttachment
);

/**
 * Get attachments
 */
router.get(
  "/:bugId",
  authMiddleware,
  getAttachmentsByBug
);

export default router;

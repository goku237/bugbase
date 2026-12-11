import mongoose from "mongoose";
import Attachment from "../models/attachment.model.js";
import auditLogger from "../utils/auditLogger.js";

let bucket;
const getBucket = () => {
  if (!bucket) {
    bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: "uploads"
    });
  }
  return bucket;
};

/**
 * ADD ATTACHMENT (STORED IN MONGODB GRIDFS — WORKS ON SERVERLESS)
 */
export const addAttachment = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const fileId = new mongoose.Types.ObjectId();

    await new Promise((resolve, reject) => {
      const uploadStream = getBucket().openUploadStreamWithId(
        fileId,
        req.file.originalname,
        { contentType: req.file.mimetype }
      );
      uploadStream.on("finish", resolve);
      uploadStream.on("error", reject);
      uploadStream.end(req.file.buffer);
    });

    const attachment = await Attachment.create({
      bug: req.params.bugId,
      uploadedBy: req.user.id,
      filename: req.file.originalname,
      fileUrl: `/api/attachments/file/${fileId}`,
      fileType: req.file.mimetype
    });

    // Audit log
    await auditLogger({
      action: "ADD_ATTACHMENT",
      entity: "Bug",
      entityId: req.params.bugId,
      performedBy: req.user.id,
      meta: {
        filename: req.file.originalname,
        size: req.file.size
      }
    });

    res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully",
      attachment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET ATTACHMENTS BY BUG
 */
export const getAttachmentsByBug = async (req, res, next) => {
  try {
    const attachments = await Attachment.find({ bug: req.params.bugId })
      .populate("uploadedBy", "name email role");

    res.json({
      success: true,
      attachments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DOWNLOAD ATTACHMENT FILE FROM GRIDFS
 */
export const downloadAttachment = async (req, res, next) => {
  try {
    const attachment = await Attachment.findById(req.params.id);
    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found"
      });
    }

    const downloadStream = getBucket().openDownloadStream(
      new mongoose.Types.ObjectId(req.params.id)
    );

    downloadStream.on("error", (error) => {
      if (error.code === "ENOENT") {
        return res.status(404).json({
          success: false,
          message: "File not found"
        });
      }
      next(error);
    });

    res.setHeader("Content-Type", attachment.fileType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(attachment.filename)}"`
    );

    downloadStream.pipe(res);
  } catch (error) {
    next(error);
  }
};

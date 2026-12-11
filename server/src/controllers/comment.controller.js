import { validationResult } from "express-validator";
import Comment from "../models/comment.model.js";
import auditLogger from "../utils/auditLogger.js";

/**
 * ADD COMMENT
 * Roles: Admin, Developer, Reporter
 */
export const addComment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const comment = await Comment.create({
      bug: req.params.bugId,
      user: req.user.id,
      message: req.body.message
    });

    // 🔒 Audit log
    await auditLogger({
      action: "ADD_COMMENT",
      entity: "Bug",
      entityId: req.params.bugId,
      performedBy: req.user.id,
      meta: {
        commentLength: req.body.message.length
      }
    });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET COMMENTS BY BUG
 * Roles: Admin, Developer, Reporter
 */
export const getCommentsByBug = async (req, res, next) => {
  try {
    const comments = await Comment.find({ bug: req.params.bugId })
      .populate("user", "name email role")
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      comments
    });
  } catch (error) {
    next(error);
  }
};

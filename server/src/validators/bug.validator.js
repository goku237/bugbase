import { body, query } from "express-validator";

export const createBugValidator = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("type")
    .optional()
    .isIn(["bug", "feature", "task"])
    .withMessage("Invalid type"),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "critical"])
    .withMessage("Invalid priority"),
  body("status")
    .optional()
    .isIn(["todo", "in-progress", "done"])
    .withMessage("Invalid status"),
  body("project")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid project ID"),
  body("assignedTo")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid user ID")
];

export const updateBugValidator = [
  body("title").optional().trim().notEmpty().withMessage("Title is required"),
  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description is required"),
  body("type")
    .optional()
    .isIn(["bug", "feature", "task"])
    .withMessage("Invalid type"),
  body("status")
    .optional()
    .isIn(["todo", "in-progress", "done"])
    .withMessage("Invalid status"),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "critical"])
    .withMessage("Invalid priority"),
  body("project")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid project ID"),
  body("assignedTo")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid user ID")
];

export const listBugsValidator = [
  query("status")
    .optional()
    .isIn(["todo", "in-progress", "done"])
    .withMessage("Invalid status"),
  query("priority")
    .optional()
    .isIn(["low", "medium", "high", "critical"])
    .withMessage("Invalid priority"),
  query("type")
    .optional()
    .isIn(["bug", "feature", "task"])
    .withMessage("Invalid type"),
  query("project").optional().isMongoId().withMessage("Invalid project ID"),
  query("assignedTo").optional().isMongoId().withMessage("Invalid user ID"),
  query("createdBy").optional().isMongoId().withMessage("Invalid user ID"),
  query("sort")
    .optional()
    .isIn([
      "newest",
      "oldest",
      "priority",
      "title",
      "updated",
      "status"
    ])
    .withMessage("Invalid sort")
];

import { body } from "express-validator";

export const commentValidator = [
  body("message")
    .notEmpty()
    .withMessage("Comment message is required")
];

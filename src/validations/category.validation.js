import { body } from "express-validator";
import { regexPatterns } from "../utils/regex.js";

export const categoryValidationRules = [
  // Name validation
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .matches(regexPatterns.category)
    .withMessage(
      "Category name must contain only letters, spaces, hyphens, apostrophes, 2-100 characters"
    ),

  // Industry validation
  body("industry")
    .notEmpty()
    .withMessage("Industry is required")
    .isMongoId()
    .withMessage("Invalid Industry ID"),
];

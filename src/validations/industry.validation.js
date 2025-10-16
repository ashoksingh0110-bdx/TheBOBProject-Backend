import { body } from "express-validator";
import { regexPatterns } from "../utils/regex.js";

export const industryValidationRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Industry name is required")
    .matches(regexPatterns.industry)
    .withMessage("Industry name must contain only letters and valid characters, minimum 2 characters, maximum 100"),
];

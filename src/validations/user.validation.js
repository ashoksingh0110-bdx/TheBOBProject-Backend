import { body, check } from "express-validator";

// Validation rules for text fields
export const userValidationRules = [
    body("email").isEmail().withMessage("Invalid email format").normalizeEmail(),
    body("fullName").trim().notEmpty().withMessage("Full name is required"),
    body("password")
        .notEmpty()
        .withMessage("Password is required")
        .bail()
        .isLength({ min: 8 })
        .withMessage("Password must be of minimum 8 characters"),
    check("avatar")
        .custom((value, { req }) => {
            if (!req.files || !req.files.avatar) {
                throw new Error("Avatar file is required");
            }
            if (req.files.avatar[0].mimetype !== "image/jpeg" && req.files.avatar[0].mimetype !== "image/png") {
                throw new Error("Avatar must be a valid image (JPEG/PNG)");
            }
            return true;
        }),
];

import { body } from "express-validator";

export const otpValidationRules = [
  // Purpose validation
  body("purpose")
    .notEmpty().withMessage("Purpose is required")
    .isIn(["signup", "login"]).withMessage("Purpose must be either 'signup' or 'login'"),

  // Key validation
  body("key")
    .notEmpty().withMessage("Key is required")
    .isIn(["email", "phone"]).withMessage("Key must be either 'email' or 'phone'"),

  // Value validation (depends on key)
  body("value")
    .notEmpty().withMessage("Value is required")
    .custom((value, { req }) => {
      const key = req.body.key;

      if (key === "email") {
        const emailRegex =
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(value)) {
          throw new Error("Invalid email format");
        }
      }

      if (key === "phone") {
        // Indian phone format: 10 digits, not starting with 0 or 1
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!phoneRegex.test(value)) {
          throw new Error("Invalid phone number");
        }
      }

      return true;
    }),
];


export const verifyOtpValidationRules = [
  // Purpose
  body("purpose")
    .notEmpty().withMessage("Purpose is required")
    .isIn(["signup", "login"]).withMessage("Purpose must be either 'signup' or 'login'"),

  // Key
  body("key")
    .notEmpty().withMessage("Key is required")
    .isIn(["email", "phone"]).withMessage("Key must be either 'email' or 'phone'"),

  // Value (depends on key)
  body("value")
    .notEmpty().withMessage("Value is required")
    .custom((value, { req }) => {
      const key = req.body.key;

      if (key === "email") {
        const emailRegex =
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(value)) {
          throw new Error("Invalid email format");
        }
      }

      if (key === "phone") {
        // Indian phone number validation: must be 10 digits, starting with 6–9
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!phoneRegex.test(value)) {
          throw new Error("Invalid phone number");
        }
      }

      return true;
    }),

  // OTP
  body("otp")
    .notEmpty().withMessage("OTP is required")
    .isLength({ min: 6, max: 6 }).withMessage("OTP must be exactly 6 digits")
    .matches(/^\d{6}$/).withMessage("OTP must contain only digits"),
];

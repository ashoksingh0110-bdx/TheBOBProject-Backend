import { body, check } from "express-validator";
import { regexPatterns } from "../utils/regex.js";
import { registrationMode, registrationUserType } from "../utils/contants.js";
import { Industry } from "../models/industry.model.js";
import { Category } from "../models/category.model.js";
import mongoose from "mongoose";

export const registerValidationRules = [
    // Common fields
    body("userType")
        .notEmpty().withMessage("User type is required")
        .isIn([registrationUserType.publicUser, registrationUserType.brandUser]).withMessage("Invalid user type"),

    body("registrationMode")
        .notEmpty().withMessage("Registration mode is required")
        .isIn([registrationMode.form, registrationMode.googleAuth]).withMessage("Invalid registration mode"),

    body("name")
        .notEmpty().withMessage("Name is required")
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must be between 2 and 50 characters")
        .matches(regexPatterns.name).withMessage("Name should contain only alphabets and basic punctuations"),

    body("email")
        .notEmpty().withMessage("Email is required")
        .isEmail().withMessage("Invalid email format")
        .normalizeEmail(),
    body("emailVerificationToken")
        .notEmpty().withMessage("Email verification token is required"),

    // Password fields only for form-based registrations
    body("password")
        .if(body("registrationMode").equals(registrationMode.form))
        .notEmpty().withMessage("Password is required")
        .isLength({ min: 8 }).withMessage("Password must be at least 8 characters long")
        .matches(/[A-Z]/).withMessage("Password must include an uppercase letter")
        .matches(/[a-z]/).withMessage("Password must include a lowercase letter")
        .matches(/[0-9]/).withMessage("Password must include a number")
        .matches(/[@$!%*?&#]/).withMessage("Password must include a special character"),

    body("confirmPassword")
        .if(body("registrationMode").equals(registrationMode.form))
        .notEmpty().withMessage("Confirm Password is required")
        .custom((value, { req }) => {
            if (value !== req.body.password) throw new Error("Passwords do not match");
            return true;
        }),

    // Brand user–specific validations
    body("phone")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Phone number is required")
        .isLength({ min: 10, max: 10 })
        .withMessage("Phone number must be 10 digits")
        .matches(regexPatterns.phone).withMessage("Invalid phone number"),
    // body("phoneVerificationToken")
    //     .if(body("userType").equals(registrationUserType.brandUser))
    //     .notEmpty().withMessage("Phone verification token is required"),
    body("designation")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Designation is required")
        .isLength({ min: 2, max: 100 })
        .withMessage("Designation must be between 2 and 100 characters")
        .matches(regexPatterns.designation).withMessage("Designation should contain only alphabets and basic punctuations"),

    body("shortBio")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Short bio is required")
        .isLength({ min: 250 }).withMessage("Short bio must be at least 250 characters long"),

    body("companyName")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Company name is required")
        .isLength({ min: 2, max: 100 })
        .withMessage("Company Name must be between 2 and 100 characters")
        .matches(regexPatterns.companyName).withMessage("Company Name should contain only alphabets and basic punctuations"),
    body("website")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Website URL is required")
        .matches(regexPatterns.url).withMessage("Invalid website URL"),

    body("industry")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty()
        .withMessage("Industry is required")
        .bail()
        .custom(async (value) => {
            if (!mongoose.isValidObjectId(value)) {
                throw new Error("Invalid industry ID");
            }
            const exists = await Industry.findById(value);
            if (!exists) throw new Error("Selected industry does not exist");
            return true;
        }),

    body("category")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty()
        .withMessage("Category is required")
        .bail()
        .custom(async (value) => {
            if (!mongoose.isValidObjectId(value)) {
                throw new Error("Invalid category ID");
            }
            const exists = await Category.findById(value);
            if (!exists) throw new Error("Selected category does not exist");
            return true;
        }),

    body("companySize")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Company size is required"),

    body("gstNumber")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("GST number is required")
        .matches(regexPatterns.gst).withMessage("Invalid GST number"),

    body("companyDescription")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Company description is required")
        .isLength({ min: 250 }).withMessage("Company description must be at least 250 characters long"),

    body("addressLine1")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Address line 1 is required"),

    body("city")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("City is required"),

    body("state")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("State is required"),

    body("pincode")
        .if(body("userType").equals(registrationUserType.brandUser))
        .notEmpty().withMessage("Pincode is required")
        .isPostalCode("IN").withMessage("Invalid pincode"),

    check("profilePicture")
        .if(body("userType").equals(registrationUserType.brandUser))
        .custom((value, { req }) => {
            if (!req.files || !req.files.profilePicture) {
                throw new Error("Profile picture is required");
            }

            const file = req.files.profilePicture[0];
            if (!file.mimetype.startsWith("image/")) {
                throw new Error("Profile picture must be a valid image file");
            }

            return true;
        }),

    check("companyLogo")
        .if(body("userType").equals(registrationUserType.brandUser))
        .custom((value, { req }) => {
            if (!req.files || !req.files.companyLogo) {
                throw new Error("Company logo is required");
            }

            const file = req.files.companyLogo[0];
            if (!file.mimetype.startsWith("image/")) {
                throw new Error("Company logo must be a valid image file");
            }

            return true;
        }),


    // check("profilePicture")
    //     .custom((value, { req }) => {
    //         if (!req.files || !req.files.profilePicture) {
    //             throw new Error("Profile picture is required");
    //         }
    //         if (req.files.profilePicture[0].mimetype !== "image/jpeg" && req.files.profilePicture[0].mimetype !== "image/png") {
    //             throw new Error("Profile picture must be a valid image (JPEG/PNG)");
    //         }
    //         return true;
    //     }),


    // check("companyLogo")
    //     .custom((value, { req }) => {
    //         if (!req.files || !req.files.companyLogo) {
    //             throw new Error("Company logo is required");
    //         }
    //         if (req.files.companyLogo[0].mimetype !== "image/jpeg" && req.files.companyLogo[0].mimetype !== "image/png") {
    //             throw new Error("Company logo must be a valid image (JPEG/PNG)");
    //         }
    //         return true;
    //     }),
];


export const changePasswordValidationRules = [
    body("oldPassword")
        .notEmpty().withMessage("Old Password is required"),
    body("password")
        .notEmpty().withMessage("New Password is required")
        .isLength({ min: 8 }).withMessage("Password must be at least 8 characters long")
        .matches(/[A-Z]/).withMessage("Password must include an uppercase letter")
        .matches(/[a-z]/).withMessage("Password must include a lowercase letter")
        .matches(/[0-9]/).withMessage("Password must include a number")
        .matches(/[@$!%*?&#]/).withMessage("Password must include a special character"),
    body("confirmPassword")
        .notEmpty().withMessage("New Password confirmation is required")
        .custom((value, { req }) => {
            if (value !== req.body.password) throw new Error("Passwords do not match");
            return true;
        }),
]

import express from "express";
import {
    createCategory,
    getAllCategories,
    getCategoryBySlug,
    updateCategory,
    deleteCategory,
} from "../controllers/category.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { categoryValidationRules } from "../validations/category.validation.js";
import { validate } from "../utils/validate.js";

const router = express.Router();

// Admin routes
router.post("/", categoryValidationRules, validate, createCategory);
router.put("/:slug", categoryValidationRules, validate, updateCategory);
router.delete("/:slug", deleteCategory);

// Public / authenticated routes
router.get("/", getAllCategories);
router.get("/:slug", getCategoryBySlug);

export default router;

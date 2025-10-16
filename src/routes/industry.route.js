import express from "express";
import {
    createIndustry,
    getAllIndustries,
    getIndustryBySlug,
    updateIndustry,
    deleteIndustry,
} from "../controllers/industry.controller.js";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { industryValidationRules } from "../validations/industry.validation.js";
import { validate } from "../utils/validate.js";

const router = express.Router();

// Admin routes
router.post("/", industryValidationRules, validate, createIndustry);
router.put("/:slug", industryValidationRules, validate, updateIndustry);
router.delete("/:slug", deleteIndustry);

// Public / authenticated routes
router.get("/",  getAllIndustries);
router.get("/:slug",  getIndustryBySlug);

export default router;

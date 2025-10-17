import { Router } from "express";
import { sendOtp, verifyOtp } from "../controllers/auth.controller.js";
import { otpValidationRules, verifyOtpValidationRules } from "../validations/auth.validation.js";
import { validate } from "../utils/validate.js";

const router = Router();

router.post("/send-otp", otpValidationRules, validate, sendOtp);
router.post("/verify-otp", verifyOtpValidationRules, validate, verifyOtp);

export default router;
import { validationResult } from "express-validator";
import { ApiError } from "./ApiError.js";

// Middleware to handle errors
export const validate = (req, res, next) => {
    const errors = validationResult(req);
    // console.log('errors--->',errors.array()[0]?.msg)

    if (!errors.isEmpty()) {
        // return res.status(400).json({
        //     success: false,
        //     errors: errors.array(),
        // });
        const error = new ApiError(400, errors.array()?.[0]?.msg || "Validation Error", errors.array());
        return res.status(400).json({
            success: error.success,
            statusCode: error.statusCode,
            message: error.message,
            errors: error.errors,
        });
    }

    next();
};
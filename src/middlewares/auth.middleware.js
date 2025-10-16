import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js"
import jwt from 'jsonwebtoken';

export const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
        if (!token) {
            // throw new ApiError(401, "Unauthorized request")
            return res.status(401).json(new ApiResponse(401, {}, "Unauthorized request"))
        }

        const decodedToken = await jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        const user = await User.findById({ _id: decodedToken?._id }).select("-password -refreshToken")

        if (!user) {
            // throw new ApiError(401, "Invalid Access Token")
            return res.status(401).json(new ApiResponse(401, {}, "Invalid Access Token"))
        }

        req.user = user;
        next()
    }
    catch (error) {
        console.error(error)
        if (error.message === "jwt expired") {
            // throw new ApiError(401, "Session timeout! Login again to continue")
            return res.status(401).json(new ApiResponse(401, {}, "Session timeout! Login again to continue"))
        } else
            return res.status(401).json(new ApiError(401, "Invalid Access Token"))
    }
})

export const verifyAdminJWT = asyncHandler(async (req, res, next) => {
  try {
    // Extract token from cookies or Authorization header
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res
        .status(401)
        .json(new ApiResponse(401, {}, "Unauthorized request"));
    }

    // Verify token
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    // Find user and exclude sensitive data
    const user = await User.findById(decodedToken?._id).select(
      "-password -refreshToken"
    );

    if (!user) {
      return res
        .status(401)
        .json(new ApiResponse(401, {}, "Invalid Access Token"));
    }

    // Check if user role is Admin
    if (user.role !== "Admin") {
      return res
        .status(403)
        .json(new ApiResponse(403, {}, "Access denied: Admins only"));
    }

    // Attach user to request for further use
    req.user = user;
    next();
  } catch (error) {
    console.error("Admin auth error:", error);

    if (error.message === "jwt expired") {
      return res
        .status(401)
        .json(new ApiResponse(401, {}, "Session timeout! Login again"));
    }

    return res
      .status(401)
      .json(new ApiResponse(401, {}, "Invalid or expired Access Token"));
  }
});
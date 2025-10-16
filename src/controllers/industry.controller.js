import { Industry } from "../models/industry.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

export const createIndustry = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name) throw new ApiError(400, "Industry name is required");

  const existing = await Industry.findOne({ slug: name.trim().toLowerCase() });
  if (existing) throw new ApiError(409, "Industry already exists");

  const industry = await Industry.create({ name });

  return res
    .status(201)
    .json(new ApiResponse(201, industry, "Industry created successfully"));
});

export const getAllIndustries = asyncHandler(async (req, res) => {
  const industries = await Industry.find().sort({ createdAt: -1 });
  return res
    .status(200)
    .json(new ApiResponse(200, industries, "Industries fetched successfully"));
});

export const getIndustryBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const industry = await Industry.findOne({ slug });
  if (!industry) throw new ApiError(404, "Industry not found");

  return res
    .status(200)
    .json(new ApiResponse(200, industry, "Industry fetched successfully"));
});

export const updateIndustry = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { name } = req.body;

  const industry = await Industry.findOne({ slug });
  if (!industry) throw new ApiError(404, "Industry not found");

  // Check for duplicate name if updating
  if (name && name.trim() !== industry.name) {
    const existing = await Industry.findOne({ slug: name.trim().toLowerCase() });
    if (existing) throw new ApiError(409, "Industry name already exists");
    industry.name = name;
  }

  await industry.save();

  return res
    .status(200)
    .json(new ApiResponse(200, industry, "Industry updated successfully"));
});

export const deleteIndustry = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const industry = await Industry.findOne({ slug });
  if (!industry) throw new ApiError(404, "Industry not found");

  await industry.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Industry deleted successfully"));
});

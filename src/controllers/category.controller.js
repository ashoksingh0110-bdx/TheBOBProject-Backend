import { Category } from "../models/category.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { Industry } from "../models/industry.model.js";

export const createCategory = asyncHandler(async (req, res) => {
    const { name, industry, status } = req.body;

    if (!name) throw new ApiError(400, "Category name is required");
    if (!industry) throw new ApiError(400, "Industry is required");

    const existingIndustry = await Industry.findById(industry);
    if (!existingIndustry) throw new ApiError(404, "Industry not found");

    const existing = await Category.findOne({ slug: name.trim().toLowerCase() });
    if (existing) throw new ApiError(409, "Category already exists");

    const category = await Category.create({ name, industry, status });

    return res
        .status(201)
        .json(new ApiResponse(201, category, "Category created successfully"));
});

export const getAllCategories = asyncHandler(async (req, res) => {
    const categories = await Category.find()
        .populate("industry", "name slug")
        .sort({ createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponse(200, categories, "Categories fetched successfully"));
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
    const { slug } = req.params;

    const category = await Category.findOne({ slug }).populate("industry", "name slug");
    if (!category) throw new ApiError(404, "Category not found");

    return res
        .status(200)
        .json(new ApiResponse(200, category, "Category fetched successfully"));
});

export const updateCategory = asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const { name, industry, status } = req.body;

    const existingIndustry = await Industry.findById(industry);
    if (!existingIndustry) throw new ApiError(404, "Industry not found");

    const category = await Category.findOne({ slug });
    if (!category) throw new ApiError(404, "Category not found");

    // Check for duplicate name if updating
    if (name && name.trim() !== category.name) {
        const existing = await Category.findOne({ slug: name.trim().toLowerCase() });
        if (existing) throw new ApiError(409, "Category name already exists");
        category.name = name;
    }

    if (industry) category.industry = industry;
    if (status !== undefined) category.status = status;

    await category.save();

    return res
        .status(200)
        .json(new ApiResponse(200, category, "Category updated successfully"));
});

export const deleteCategory = asyncHandler(async (req, res) => {
    const { slug } = req.params;

    const category = await Category.findOne({ slug });
    if (!category) throw new ApiError(404, "Category not found");

    await category.deleteOne();

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Category deleted successfully"));
});

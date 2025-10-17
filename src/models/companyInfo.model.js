import mongoose, { Schema } from "mongoose";

const companyInfoSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        companyName: {
            type: String,
            required: [true, 'Company name is required'],
            trim: true,
        },
        website: {
            type: String,
            required: [true, 'Website url is required'],
            trim: true,
        },
        industry: {
            type: Schema.Types.ObjectId,
            ref: "Industry"
        },
        category: {
            type: Schema.Types.ObjectId,
            ref: "Category"
        },
        gstNumber: {
            type: String,
            required: [true, "GST Number is required"],
            unique: true, 
            trim: true,
            uppercase: true,
        },
        companyDescription: {
            type: String,
            required: [true, "Company description is required"]
        },
        addressLine1: {
            type: String,
        },
        addressLine2: {
            type: String,
        },
        city: {
            type: String,
        },
        state: {
            type: String,
        },
        pincode: {
            type: String,
        },
        linkedIn: {
            type: String,
        },
        facebook: {
            type: String,
        },
        twitter: {
            type: String,
        },
        instagram: {
            type: String,
        },
        companyLogo: {
            type: String,
            required: [true, 'Company logo is required'],
        },
    },
    {
        timestamps: true
    }
)

export const CompanyInfo = mongoose.model("CompanyInfo", companyInfoSchema)
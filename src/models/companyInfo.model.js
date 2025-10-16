import mongoose, { Schema } from "mongoose";

const companyInfoSchema = new Schema(
    {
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
            ref:"Industry"
        },
        category: {
            type: Schema.Types.ObjectId,
            ref:"Category"
        },
        positionTitle: {
            type: String,
            required: [true, 'Position/Title is required'],
            trim: true,
        },
        shortBio: {
            type: String,
            required: [true, 'Short bio is required'],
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
        profilePicture: {
            type: String,
            required: [true, 'Profile picture is required'],
        },
    },
    {
        timestamps: true
    }
)

export const CompanyInfo = mongoose.model("CompanyInfo", companyInfoSchema)
import mongoose, { Schema } from "mongoose";

const basicInfoSchema = new Schema(
    {
        user:{
            type:Schema.Types.ObjectId,
            ref:"User"
        },
        designation: {
            type: String,
            required: [true, 'Designation is required'],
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

export const BasicInfo = mongoose.model("BasicInfo", basicInfoSchema)
import mongoose, { Schema } from "mongoose";

const basicInfoSchema = new Schema(
    {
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

export const BasicInfo = mongoose.model("BasicInfo", basicInfoSchema)
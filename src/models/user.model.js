import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken"
import bcryptjs from "bcryptjs"

const userSchema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        phone: {
            type: String,
        },
        isPhoneVerified: {
            type: Boolean,
            default: false,
        },
        email: {
            type: String,
            required: true,
            unique: [true, 'Email is required'],
            lowercase: true,
            trim: true,
            index: true,
        },
        isEmailVerified: {
            type: Boolean,
            default: false,
        },
        city: {
            type: String,
        },
        password: {
            type: String,
            required: [true, 'Password is required']
        },
        role: {
            type: String,
            enum: ["Admin", "Brand", "User"],
            default: "User",
        },
        status: {
            type: Boolean,
            default: true,
        },
        paymentStatus: {
            type: String,
            enum: ["Pending", "Done"],
            default: "Pending",
        },
        isBrandOfTheDay: {
            type: Boolean,
            default: false,
        },
        refreshToken: {
            type: String
        }

    },
    {
        timestamps: true
    }
)

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();

    this.password = await bcryptjs.hash(this.password, 10)
    next()
})

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcryptjs.compare(password, this.password)
}

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            name: this.name,
            role: this.role,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}
userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id,

        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}

export const User = mongoose.model("User", userSchema)
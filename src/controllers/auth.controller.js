import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { generateOtp, hashOtp, verifyHashedOtp } from "../utils/otp.js";
import { sendMail } from "../utils/emailer.js";
import { otpTemplate } from "../utils/templates/otp.js";
import { User } from "../models/user.model.js";
import { Otp } from "../models/otp.model.js";
import jwt from "jsonwebtoken";

// ------------------------ SEND OTP ------------------------
const sendOtp = asyncHandler(async (req, res) => {
    const { purpose, key, value } = req.body;

    // Check user existence based on flow
    const query = key === "email" ? { email: value } : { phone: value };
    const existingUser = await User.findOne(query);

    if (purpose === "signup" && existingUser) {
        throw new ApiError(400, `${key === "email" ? "Email" : "Phone"} already registered`);
    }

    if (purpose === "login" && !existingUser) {
        throw new ApiError(404, `No user found with this ${key}`);
    }

    // Generate and hash OTP
    const otp = generateOtp();
    const hashedOtp = hashOtp(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Remove old OTPs
    await Otp.deleteMany({ [key]: value });

    // Save new OTP
    await Otp.create({
        [key]: value,
        otp: hashedOtp,
        expiresAt,
        purpose,
    });

    // Send OTP via email or SMS
    if (key === "email") {
        await sendMail({
            email: value,
            subject: "Your OTP Code",
            message: otpTemplate
                .replace("{{name}}", existingUser?.name || "User")
                .replace("{{otp}}", otp),
        });
    } else {
        // Integrate with SMS service later (currently logs to console)
        console.log(`📱 OTP for ${value}: ${otp}`);
    }

    return res
        .status(200)
        .json(new ApiResponse(200, {}, `OTP sent successfully to your ${key}`));
});

// ------------------------ VERIFY OTP ------------------------
// const verifyOtp = asyncHandler(async (req, res) => {
//     const { purpose, key, value, otp } = req.body;

//     const record = await Otp.findOne({ [key]: value, purpose });
//     if (!record) throw new ApiError(404, `No OTP found for this ${key}`);

//     if (record.expiresAt < new Date()) {
//         await Otp.deleteOne({ _id: record._id });
//         throw new ApiError(400, "OTP expired");
//     }

//     const isValid = verifyHashedOtp(record.otp, otp);
//     if (!isValid) throw new ApiError(400, "Invalid OTP");

//     // OTP verified successfully — delete record
//     await Otp.deleteOne({ _id: record._id });

//     // Optionally mark user verified
//     if (key === "email") {
//         await User.updateOne({ email: value }, { isEmailVerified: true });
//     } else if (key === "phone") {
//         await User.updateOne({ phone: value }, { isPhoneVerified: true });
//     }

//     return res.status(200).json(
//         new ApiResponse(200, {
//             verified: true,
//             key,
//             value,
//         }, "OTP verified successfully")
//     );
// });
const verifyOtp = asyncHandler(async (req, res) => {
  const { key, value, otp, purpose } = req.body;
  
  const record = await Otp.findOne({ [key]: value });
  if (!record) throw new ApiError(404, "No OTP found");
  if (record.expiresAt < new Date()) throw new ApiError(400, "OTP expired");

  const isValid = verifyHashedOtp(record.otp, otp);
  if (!isValid) throw new ApiError(400, "Invalid OTP");

  // OTP verified → create short-lived token (10 minutes)
  const token = jwt.sign(
    { key, value, verified: true },
    process.env.OTP_SECRET,
    { expiresIn: "10m" }
  );

  await Otp.deleteOne({ [key]: value });

  return res.status(200).json(
    new ApiResponse(200, { verificationToken: token }, `${key} verified successfully`)
  );
});

export {
    sendOtp, verifyOtp
}
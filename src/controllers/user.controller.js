import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteFromCloudinary, uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";
import mongoose, { Types } from "mongoose";
import { validationResult } from "express-validator";
import { sendMail } from "../utils/emailer.js";
import { signupTemplate } from "../utils/templates/signup.js";
import { generateCacheKey } from "../utils/index.js";
import redisClient from "../utils/redisClient.js";
import { User } from "../models/user.model.js";
import { BasicInfo } from "../models/basicInfo.model.js";
import { CompanyInfo } from "../models/companyInfo.model.js";
import { Industry } from "../models/industry.model.js";
import { Category } from "../models/category.model.js";
import { registrationUserType } from "../utils/contants.js";

// to generate access and refresh tokens
const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById({ _id: userId });
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating refresh and access tokens"
    );
  }
};

const verifyToken = (token, expectedValue, type) => {
  if (!token) throw new ApiError(400, `${type} verification token missing`);

  try {
    const decoded = jwt.verify(token, process.env.OTP_SECRET);

    // Check if value matches and verified flag is true
    if (!decoded.verified) {
      throw new ApiError(400, `${type} not verified`);
    }
    if (decoded.value !== expectedValue) {
      throw new ApiError(400, `${type} token does not match`);
    }

    return true; // Token is valid
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(400, `${type} verification token expired`);
    } else if (err.name === "JsonWebTokenError") {
      throw new ApiError(400, `${type} verification token invalid`);
    } else {
      throw new ApiError(400, `${type} verification failed`);
    }
  }
};

const registerUser = asyncHandler(async (req, res) => {
  // Validate request body
  // const errors = validationResult(req);
  // if (!errors.isEmpty()) {
  //   throw new ApiError(400, "Validation failed", errors.array());
  // }

  const {
    userType,
    registrationMode,
    name,
    email,
    emailVerificationToken,
    phone,
    phoneVerificationToken,
    password,
    designation,
    shortBio,
    linkedIn,
    facebook,
    twitter,
    instagram,
    companyName,
    website,
    industry,
    category,
    companySize,
    gstNumber,
    addressLine1,
    addressLine2,
    city,
    state,
    pincode,
    companyDescription,
    companyLinkedIn,
    companyTwitter,
    companyInstagram,
    companyFacebook,
  } = req.body;

  // Verify both tokens before proceeding
  verifyToken(emailVerificationToken, email, "Email");
  // verifyToken(phoneVerificationToken, phone, "Phone");

  // Check for existing user
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "Email already registered");
  }

  // Check for existing GST number (for brand users only)
  if (userType === registrationUserType.brandUser && gstNumber) {
    const existingGST = await CompanyInfo.findOne({ gstNumber: gstNumber.trim().toUpperCase() });
    if (existingGST) {
      throw new ApiError(409, "GST number already registered");
    }
  }

  // Start a MongoDB transaction for atomic operations
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let user;

    if (userType === "public_user") {
      // Handle public user registration
      user = await User.create(
        [
          {
            name,
            email,
            isEmailVerified: true,
            phone,
            isPhoneVerified: false,
            password: registrationMode === "form" ? password : undefined,
            role: "User",
          },
        ],
        { session }
      );

      user = user[0]; // since .create() returns an array in transactions
    } else if (userType === "brand_user") {
      // Handle brand user registration
      user = await User.create(
        [
          {
            name,
            email,
            password,
            role: "Brand",
          },
        ],
        { session }
      );
      user = user[0];

      // Create basic info
      await BasicInfo.create(
        [
          {
            user: user._id,
            designation,
            shortBio,
            linkedIn,
            facebook,
            twitter,
            instagram,
            profilePicture: req.files?.profilePicture?.[0]?.path || "",
          },
        ],
        { session }
      );

      // Create company info
      await CompanyInfo.create(
        [
          {
            user: user._id,
            companyName,
            website,
            industry,
            category,
            companySize,
            gstNumber,
            addressLine1,
            addressLine2,
            city,
            state,
            pincode,
            companyDescription,
            companyLinkedIn,
            companyTwitter,
            companyInstagram,
            companyFacebook,
            companyLogo: req.files?.companyLogo?.[0]?.path || "",
          },
        ],
        { session }
      );
    } else {
      throw new ApiError(400, "Invalid user type");
    }

    // Commit transaction
    await session.commitTransaction();
    session.endSession();

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );
    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    };
    const registeredUser = await User.findById({ _id: user._id }).select(
      "-password -refreshToken"
    );

    await sendMail({
      email: user.email,
      subject: "Account is Created !",
      message: signupTemplate.replace('{{name}}', user.name),
    });

    return res
      .status(201)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json(new ApiResponse(201, { user: registeredUser, accessToken, refreshToken }, "User registered successfully"));
  } catch (error) {
    // Rollback transaction on error
    await session.abortTransaction();
    session.endSession();

    console.error("Registration Error:", error);
    throw new ApiError(
      error.statusCode || 500,
      error.message || "Error registering user"
    );
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  if (!(email || username)) {
    throw new ApiError(400, "Email is required");
  }

  const user = await User.findOne({ email: email });

  if (!user) {
    throw new ApiError(404, "Email is not registered");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid user credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );
  // console.log('accessToken', accessToken)
  // console.log('refreshToken', refreshToken)
  const loggedInUser = await User.findById({ _id: user._id }).select(
    "-password -refreshToken"
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        "Logged in successfully"
      )
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  // await User.findByIdAndUpdate({ _id: req.user.id }, { $set: { refreshToken: undefined } })
  await User.findByIdAndUpdate(
    { _id: req.user.id },
    { $unset: { refreshToken: 1 } }
  ); //this removes the field from document

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "Logged Out Successfully"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized request");
  }

  try {
    const decodedToken = await jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );
    const user = await User.findById({ _id: decodedToken?._id });

    if (!user) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (incomingRefreshToken !== user.refreshToken) {
      throw new ApiError(401, "Refresh token is expired or used");
    }

    const options = {
      httpOnly: true,
      secure: true,
    };

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken },
          "Access token refreshed Successfully"
        )
      );
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, password } = req.body;

  if (!(oldPassword || password)) {
    throw new ApiError(400, "Old password and new password are required");
  }

  const user = await User.findById({ _id: req.user?._id });
  const isPasswordValid = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid old Password");
  }

  user.password = password;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed Successfully"));
});

const getUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "User data fetched Successfully"));
});

const updateUser = asyncHandler(async (req, res) => {
  const { fullName, email } = req.body;
  console.log("req", req.body)

  const user = await User.findByIdAndUpdate(
    { _id: req.user?._id },
    {
      $set: {
        fullName: fullName || req.user.fullName,
        email: email || req.user.email,
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Profile updated Successfully"));
});

const updateUserAvatar = asyncHandler(async (req, res) => {
  const avtarLocalPath = req.file?.path;

  if (!avtarLocalPath) {
    throw new ApiError("400", "Avatar image file is Required");
  }

  const avatar = await uploadOnCloudinary(avtarLocalPath);

  if (!avatar.url) {
    throw new ApiError(400, "Error while uploading avatar");
  }

  const user = await User.findByIdAndUpdate(
    { _id: req.user?._id },
    {
      $set: {
        avatar: avatar.url,
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Avatar image updated Successfully"));
});

const getAllUsers = asyncHandler(async (req, res) => {

  const key = generateCacheKey(req);
  // Check if the data is in the cache
  const cachedData = await redisClient.get(key);
  // const keys = await redisClient.keys("*"); // get all keys
  if (cachedData) {
    console.log("Cache hit for key:", key);
    return res.status(200).json(new ApiResponse(200, JSON.parse(cachedData), "Users fetched successfully (from cache)"));
  }
  console.log("Cache miss for key:", key);

  const users = await User.find();

  // Store the fetched data in the cache for future requests
  await redisClient.setEx(key, 60, JSON.stringify(users)); // Cache for 1 hour (60 seconds)

  return res
    .status(200)
    .json(new ApiResponse(200, users, "Users Successfully"));
})

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  updateUser,
  getUser,
  updateUserAvatar,
  getAllUsers,
};

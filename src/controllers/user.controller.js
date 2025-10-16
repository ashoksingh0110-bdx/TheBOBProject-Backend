import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { deleteFromCloudinary, uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { validationResult } from "express-validator";
import { sendMail } from "../utils/emailer.js";
import { signupTemplate } from "../utils/templates/signup.js";
import { generateCacheKey } from "../utils/index.js";
import redisClient from "../utils/redisClient.js";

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

// to register a user
const registerUser = asyncHandler(async (req, res) => {
  let { email, username, fullName, password } = req.body;

  // Validate required fields
  if ([email, name, password].some((field) => field?.trim() === "")) {
    throw new ApiError(400, "Name, Email and Password are required");
  }

  // Generate username from fullName if not provided
  if (!username || username.trim() === "") {
    // Example: convert full name to lowercase, remove non-alphanumeric, replace spaces with hyphens
    username = fullName
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/gi, "") // remove special characters
      .replace(/\s+/g, "."); // replace spaces with dots

    // Ensure username is unique
    let tempUsername = username;
    let counter = 1;
    while (await User.findOne({ username: tempUsername })) {
      tempUsername = `${username}${counter}`;
      counter++;
    }
    username = tempUsername;
  }

  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "User with this email already exists");
  }

  // Handle avatar upload
  const avtarLocalPath = req.files?.avatar?.[0]?.path;
  if (!avtarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  let avatar;
  try {
    avatar = await uploadOnCloudinary(avtarLocalPath);
  } catch (error) {
    console.error("Error uploading avatar to Cloudinary:", error);
    throw new ApiError(500, "Error while uploading avatar");
  }

  try {
    const user = await User.create({
      username,
      fullName,
      email,
      password,
      avatar: avatar.url,
    });

    const createdUser = await User.findById(user._id).select(
      "-password -refreshToken"
    );

    if (!createdUser) {
      throw new ApiError(400, "Something went wrong while registering the user");
    }

    await sendMail({
      email: createdUser.email,
      subject: "Account is Created!",
      message: signupTemplate.replace("{{name}}", createdUser.fullName),
    });

    return res
      .status(200)
      .json(new ApiResponse(200, createdUser, "User registered successfully"));
  } catch (error) {
    console.error("Error creating user:", error);
    if (avatar) {
      deleteFromCloudinary(avatar.public_id);
    }
    throw new ApiError(
      500,
      "Error while registering the user. Uploaded avatar deleted."
    );
  }
});


// const registerUser = asyncHandler(async (req, res) => {
//   const { email, username, fullName, password } = req.body;

//   if (
//     [email, username, fullName, password].some((field) => field?.trim() === "")
//   ) {
//     throw new ApiError(400, "All fields are required");
//   }

//   const existingUser = await User.findOne({ $or: [{ username }, { email }] });
//   if (existingUser) {
//     throw new ApiError(409, "User with this email or username already exits");
//   }

//   const avtarLocalPath = req.files?.avatar?.[0]?.path;
//   // console.log("avtarLocalPath", avtarLocalPath)

//   if (!avtarLocalPath) {
//     throw new ApiError(400, "Avatar file is required");
//   }

//   // const avatar = await uploadOnCloudinary(avtarLocalPath);
//   // const coverImage = await uploadOnCloudinary(coverImageLocalPath);

//   let avatar;
//   try {
//     avatar = await uploadOnCloudinary(avtarLocalPath);
//   } catch (error) {
//     console.error("Error uploading files to Cloudinary:", error);
//     throw new ApiError(500, "Error while uploading files");
//   }

//   if (!avatar) {
//     throw new ApiError(400, "Avatar file is required");
//   }

//   try {
//     const user = await User.create({
//       username: username.toLowerCase(),
//       fullName,
//       email,
//       password,
//       avatar: avatar.url,
//     });

//     const createdUser = await User.findById({ _id: user._id }).select(
//       "-password -refreshToken"
//     );

//     if (!createdUser) {
//       throw new ApiError(400, "Something went wrong while registering the user");
//     }


//     await sendMail({
//       email: createdUser.email,
//       subject: "Account is Created !",
//       message: signupTemplate.replace('{{name}}', createdUser.fullName),
//     });

//     return res
//       .status(200)
//       .json(new ApiResponse(200, createdUser, "User registered Successfully"));
//   }
//   catch (error) {
//     console.error("Error creating user:", error);
//     if (avatar) {
//       deleteFromCloudinary(avatar.public_id);
//     }
//     throw new ApiError(500, "Error while registering the user and images are deleted");
//   }
// });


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
        "User logged in Successfully"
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
  const { oldPassword, newPassword } = req.body;

  if (!(oldPassword || newPassword)) {
    throw new ApiError(400, "Old password and new password are required");
  }

  const user = await User.findById({ _id: req.user?._id });
  const isPasswordValid = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid old Password");
  }

  user.password = newPassword;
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

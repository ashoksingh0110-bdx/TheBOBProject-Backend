import { Router } from "express";
import {
    loginUser,
    logoutUser,
    refreshAccessToken,
    registerUser,
    changeCurrentPassword,
    updateUser,
    getUser,
    updateUserAvatar,
    getAllUsers,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { changePasswordValidationRules, registerValidationRules } from "../validations/user.validation.js";
import { validate } from "../utils/validate.js";


const router = Router();

// router.route("/register").post(upload.fields([
//     { name: "avatar", maxCount: 1 }, { name: "coverImage", maxCount: 1 }
// ]), registerUser)

//with express-validator's validations
router.route("/").get(getAllUsers)
router.route("/register").post(
    upload.fields([{ name: "profilePicture", maxCount: 1 }, { name: "companyLogo", maxCount: 1 }]),
    registerValidationRules,
    validate,
    registerUser
)


router.route("/login").post(loginUser)

//secured route
router.route("/logout").post(verifyJWT, logoutUser)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/change-passowrd").post(verifyJWT, changePasswordValidationRules, validate, changeCurrentPassword)
router.route("/profile").get(verifyJWT, getUser)
router.route("/update-account").patch(verifyJWT, updateUser)
router.route("/avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar)



export default router
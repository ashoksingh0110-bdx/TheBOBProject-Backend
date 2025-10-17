import multer from "multer";
import fs from "fs";

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // cb(null, "./public/assets")

        let folder = "./public/uploads/assets"; // default fallback

        // Dynamically set folder based on route or type
        if (req.baseUrl.includes("/users")) {
            folder = "./public/uploads/users";
        } else if (req.baseUrl.includes("/events")) {
            folder = "./public/uploads/events";
        } else if (req.baseUrl.includes("/offers")) {
            folder = "./public/uploads/offers";
        }

        // Ensure the folder exists before uploading
        fs.mkdirSync(folder, { recursive: true });

        cb(null, folder);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix)
    }
})

export const upload = multer({ storage: storage })
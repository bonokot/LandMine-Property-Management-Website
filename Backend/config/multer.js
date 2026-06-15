import multer from "multer";
import path from "path";
import fs from "fs";

const uploadPath = path.join(process.cwd(), "uploads", "listings");

// Ensure upload directory exists
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

// Generate safer unique filenames
const generateFilename = (originalname) => {
    const extension = path.extname(originalname).toLowerCase();

    return `listing-${Date.now()}-${Math.round(
        Math.random() * 1e9
    )}${extension}`;
};

// Configure how files are stored
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        cb(null, generateFilename(file.originalname));
    }
});

// Allowed image types
const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const fileFilter = (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(
            new Error("Only JPG, PNG, and WEBP images are allowed.")
        );
    }

    cb(null, true);
};

const multerConfig = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 10
    }
});

export default multerConfig;
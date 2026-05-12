import multerConfig from '../config/multer.js';

export const uploadListingMedia =
    multerConfig.array('media', 10);
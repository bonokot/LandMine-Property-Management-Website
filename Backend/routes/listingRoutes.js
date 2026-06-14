import express from 'express';
import ListingController from '../controllers/listingController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import {uploadListingMedia} from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/create', authMiddleware, uploadListingMedia, ListingController.createListing);
router.get('/amenities', ListingController.getAmenities);
router.get('/seller/my-listings', authMiddleware, ListingController.getSellerListings);
router.get('/listings', ListingController.getListings);
router.get('/listings/:id', ListingController.getListing);
router.put('/updateListing/:id', authMiddleware, ListingController.updateListing);

export default router;
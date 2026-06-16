import express from 'express';
import ListingController from '../controllers/listingController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import {uploadListingMedia} from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/create', authMiddleware, uploadListingMedia, ListingController.createListing);
router.get('/amenities', ListingController.getAmenities);
router.get('/compare', ListingController.compareListings);
router.get( '/search-suggestions', ListingController.getSearchSuggestions);
router.get('/buyer/saved', authMiddleware,ListingController.getSavedProperties);
router.get("/listings/:id/save-status", authMiddleware, ListingController.getSaveStatus);
router.post("/listings/:id/save", authMiddleware, ListingController.saveProperty);
router.delete("/listings/:id/save", authMiddleware, ListingController.unsaveProperty);
router.get('/seller/my-listings', authMiddleware, ListingController.getSellerListings);
router.get('/seller/listings/:id/edit', authMiddleware, ListingController.getEditableListing);
router.get('/listings', ListingController.getListings);
router.get('/listings/:id', ListingController.getListing);
router.put('/updateListing/:id', authMiddleware, uploadListingMedia, ListingController.updateListing);
router.get('/agencies', authMiddleware, ListingController.getAllAgencies);
router.post('/listing-representation', authMiddleware, ListingController.selectListingRepresentation);
router.patch('/:id/availability', authMiddleware, ListingController.updateAvailabilityStatus);
router.delete( "/:id", authMiddleware, ListingController.removeListing);

export default router;
import ListingService from '../services/listingService.js';
import { cleanupUploadedFiles } from '../utilities/fileCleanup.js';

export default class ListingController {

    static async createListing(req, res) {
        //converts uploaded files from multer into media objects
        try {
            const media = (req.files || []).map((file, index) => ({
                url: `/uploads/listings/${file.filename}`,
                type: "Image",
                isPrimary: index === 0,
                displayOrder: index
            }));

            //combine the request body fields with the generated media array
            const payload = {
                ...req.body,
                Media: media
            };
            
            //pass the authenticated user and payload to the service
            const listingId = await ListingService.createListing(req.user, payload);

            res.status(201).json({
                message: "Listing submitted successfully and is awaiting approval.",
                listingId
            });
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async getListings(req, res) {
        //passes public listing filters from the query string to the service
        try {
            const listings = await ListingService.getListings(req.query);

            res.json(listings);
        } catch (err) {
            console.error("Get listings error:", err);

            res.status(500).json({
                error: err.message
            });
        }
    }

    static async getSellerListings(req, res) {
        //protected controller method for loading the logged-in seller’s dashboard listings
        try {
            const listings = await ListingService.getSellerListings(req.user);

            res.json(listings);
        } catch (err) {
            res.status(403).json({
                error: err.message
            });
        }
    }

    static async getListing(req, res) {
        try {
            //returns a single public listing or 404 if it cannot be found
            const listingId = Number(req.params.id);

            const listing = await ListingService.getListing(listingId);

            if (!listing) {
                return res.status(404).json({
                    message: "Listing could not be found"
                });
            }

            res.json(listing);
        } catch (err) {
            res.status(500).json({
                error: err.message
            });
        }
    }

    static async getEditableListing(req, res) {
        //loads listing data for the seller edit form after service-level ownership checks
        try {
            const listingId = Number(req.params.id);

            const listing = await ListingService.getEditableListing(
                listingId,
                req.user
            );

            res.json(listing);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async updateListing(req, res) {
        //new media files are only included in the update payload when the seller uploads replacements.
        try {
            const media = (req.files || []).map((file, index) => ({
                url: `/uploads/listings/${file.filename}`,
                type: "Image",
                isPrimary: index === 0,
                displayOrder: index
            }));

            const payload = {
                ...req.body
            };

            if (media.length > 0) {
                payload.Media = media;
            }

            const listingId = Number(req.params.id);

            //calls the service to perform validation and update logic
            await ListingService.updateListing(
                listingId,
                req.user,
                payload
            );

            res.json({
                message: "Listing updated successfully and sent back for admin review."
            });
        } catch (err) {
            await cleanupUploadedFiles(req.files);

            res.status(400).json({
                error: err.message
            });
        }
    }

    static async deleteListing(req, res) {
        try {
            const listingId = Number(req.params.id);

            await ListingService.deleteListing(
                listingId,
                req.user
            );

            res.json({
                message: "Listing deleted successfully"
            });
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async getAmenities(req, res) {
        try {
            const amenities = await ListingService.getAmenities();

            res.json(amenities);
        } catch (err) {
            res.status(500).json({
                error: err.message
            });
        }
    }

    static async getAllAgencies(req, res) {
        try {
            const agencies = await ListingService.getAllAgencies(req.user);

            res.json(agencies);
        } catch (err) {
            res.status(403).json({
                error: err.message
            });
        }
    }

    static async selectListingRepresentation(req, res) {
        try {
            const result = await ListingService.selectListingRepresentation(
                req.user,
                req.body
            );

            res.json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async saveProperty(req, res) {
        try {
            const result = await ListingService.saveProperty(
                Number(req.params.id),
                req.user
            );

            res.json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async unsaveProperty(req, res) {
        try {
            const result = await ListingService.unsaveProperty(
                Number(req.params.id),
                req.user
            );

            res.json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async getSavedProperties(req, res) {
        try {
            const savedProperties = await ListingService.getSavedProperties(req.user);

            res.json(savedProperties);
        } catch (err) {
            res.status(403).json({
                error: err.message
            });
        }
    }

    static async getSaveStatus(req, res) {
        try {
            const result = await ListingService.getSaveStatus(
                Number(req.params.id),
                req.user
            );

            res.json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async updateAvailabilityStatus(req, res) {
        try {
            const result = await ListingService.updateAvailabilityStatus(
                req.params.id,
                req.body.availabilityStatus,
                req.user
            );

            res.json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async removeListing(req, res) {
        try {
            const result = await ListingService.removeListing(
                req.params.id,
                req.user
            );

            res.json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async compareListings(req, res) {
        try {
            const listings = await ListingService.getListingsForComparison(
                req.query.ids
            );

            res.json(listings);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async getSearchSuggestions(req, res) {
        try {
            const suggestions = await ListingService.getSearchSuggestions(
                req.query.q
            );

            res.json(suggestions);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }
}
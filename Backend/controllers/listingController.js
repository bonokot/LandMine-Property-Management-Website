import ListingService from '../services/listingService.js';
import { cleanupUploadedFiles } from '../utilities/fileCleanup.js';

export default class ListingController {

    static async createListing(req, res) {
        try {
            //convert uploaded files into DB-ready media objects
            const media = (req.files || []).map(
                (file, index) => ({

                    url: `/${
                        file.path.replace(/\\/g, '/')
                    }`,

                    type: 'Image',

                    isPrimary: index === 0,

                    displayOrder: index
                })
            );

            //merge multipart form fields with media
            const payload = {
                ...req.body,
                Media: media
            };

            const listingId = await ListingService.createListing(
                req.user,
                payload
            );

            res.status(201).json({
                message: "Listing created and pending approval.",
                listingId
            });
        } catch (err) {
            //cleans up the uploaded files should the database logic fail
            await cleanupUploadedFiles(req.files);

            res.status(400).json({ error: err.message });
        }
    }

    static async getListings(req, res) {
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

    static async getListing(req, res) {
        try {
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

    static async updateListing(req, res) {
        try {
            const media = (req.files || []).map(
                (file, index) => ({

                    url: `/${
                        file.path.replace(/\\/g, '/')
                    }`,

                    type: 'Image',

                    isPrimary: index === 0,

                    displayOrder: index
                })
            );

            const payload = {
                ...req.body,
                Media: media
            };

            const listingId = Number(req.params.id);

           await ListingService.updateListing(
                listingId,
                req.user,
                payload
            );

            res.json({
                message: "Listing updated successfully"
            });
        } catch (err) {
            //clean up uploaded files in case of failure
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
}
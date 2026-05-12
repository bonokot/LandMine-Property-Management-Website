import db from '../config/database.js';
import listingRepo from '../repositories/listingRepository.js';

class ListingService {

    static async createListing(user, payload) {

        // Ensures that the user uploading the listing is a seller
        const [sellerRows] = await db.execute(
            `SELECT SellerID FROM Seller WHERE UserID = ?`,
            [user.userId]
        );

        if (!sellerRows.length) {
            throw new Error("Only sellers are permitted to upload listings.");
        }

        const SellerID = sellerRows[0].SellerID;

        const {
            TierID,
            Title,
            Description,
            Price,
            Address,
            NumBedrooms,
            NumBathrooms,
            NumParkings,
            AgencyID,
            Amenities = [],
            Media = []
        } = payload;

        // Ensure that the selected listing tier exists in the database
        const [tier] = await db.execute(
            `SELECT TierID FROM ListingTier WHERE TierID = ?`,
            [TierID]
        );

        if (!tier.length) {
            throw new Error("Invalid listing tier selected.");
        }

        // Validate the agency exists if one has been selected.
        if (AgencyID) {
            const [agency] = await db.execute(
                `SELECT * FROM SellerAgency 
                 WHERE SellerID = ? AND AgencyID = ?`,
                [SellerID, AgencyID]
            );

            if (!agency.length) {
                throw new Error("Seller not linked to this agency.");
            }
        }

        // Ensure that at least one media file has been uploaded.
        if (!Media.length) {
            throw new Error("At least one media file required");
        }

        //Ensure one primary image is selected
        const primaryCount = Media.filter(m => m.isPrimary).length;

        if (primaryCount > 1) {
            throw new Error("Only one primary image allowed");
        }

        if (primaryCount === 0) {
            Media[0].isPrimary = true;
        }

        // Ensure that the selected amenities exist
        if (Amenities.length) {
            const [rows] = await db.query(
                `SELECT AmenityID FROM Amenity WHERE AmenityID IN (?)`,
                [Amenities]
            );

            if (rows.length !== Amenities.length) {
                throw new Error("Invalid amenities provided");
            }
        }

        // Make a call to the listing repo to create the listing.
        return await listingRepo.createListing({
            listing: {
                SellerID,
                TierID,
                Title,
                Description,
                Price,
                Address,
                NumBedrooms,
                NumBathrooms,
                NumParkings,
                AgencyID
            },
            amenities: Amenities,
            media: Media
        });
    }

    static async getListings(query) {
        const {
            minPrice,
            maxPrice,
            bedrooms,
            bathrooms,
            parkings,
            amenities,
            page = 1,
            limit = 10
        } = query;

        const filters = {
            minPrice: minPrice ? Number(minPrice) : null,
            maxPrice: maxPrice ? Number(maxPrice) : null,
            bedrooms: bedrooms ? Number(bedrooms) : null,
            bathrooms: bathrooms ? Number(bathrooms) : null,
            parkings: parkings ? Number(parkings) : null,
            amenities: amenities ? amenities.split(',').map(Number) : [],
            offset: (page - 1) * limit,
            limit: Number(limit)
        };

        return await ListingRepository.getListings(filters);
    }

    static async getListing(listingId) {

        // Validate the listing ID
        if (!listingId || isNaN(listingId)) {
            throw new Error("The listing ID provided is invalid.");
        }

        // Get the base details of the listing
        const listing = await ListingRepository.getListingBase(listingId);

        if (!listing) {
            return null;
        }

        // Get the media and amenities associated with the listing
        const [
            media,
            amenities
        ] = await Promise.all([
            ListingRepository.getListingMedia(listingId),
            ListingRepository.getListingAmenities(listingId)
        ]);

        // 3. Assemble final object
        listing.Media = media;
        listing.Amenities = amenities;

        return listing;
    }

    static async updateListing(listingId, user, payload) {

        if (!listingId || isNaN(listingId)) {
            throw new Error("The listing ID provided is invalid.");
        }

        //get the listing to be updated
        const listing = await ListingRepository.getListingToUpdate(listingId);

        if (!listing) {
            throw new Error("The listing was not found.");
        }

        //ownership validation
        if (listing.UserID !== user.userId) {
            throw new Error("Unauthorized seller.");
        }

        //prevent approved listings from being edited
        if (listing.Status === 'Approved') {
            throw new Error(
                "Approved listings cannot be edited directly."
            );
        }

        //validate media
        if (payload.Media) {

            const primaryCount = payload.Media.filter(
                m => m.isPrimary
            ).length;

            if (primaryCount > 1) {
                throw new Error(
                    "Only one primary image is permitted."
                );
            }

            if (
                payload.Media.length &&
                primaryCount === 0
            ) {
                payload.Media[0].isPrimary = true;
            }
        }

        //get existing media before updating
        const oldMedia = await ListingRepository.getListingMedia(listingId);

        //update the listing
        await ListingRepository.updateFullListing(
            listingId,
            payload
        );

        //delete old media files after successfully updating
        if (payload.Media) {

            const oldFilePaths = oldMedia.map(
                media => media.Url
            );

            await cleanupFilePaths(oldFilePaths);
        }
    }

    static async deleteListing(listingId, user) {

        if (!listingId || isNaN(listingId)) {
            throw new Error("The provided listing ID is invalid.");
        }

        //get listing ownership info
        const listing =
            await ListingRepository.getListingToUpdate(
                listingId
            );

        if (!listing) {
            throw new Error("The listing could not be found.");
        }

        //check that the user deleting the listing is the owner or admin
        const isOwner =
            listing.UserID === user.userId;

        const isAdmin =
            user.userType === 'Admin';

        if (!isOwner && !isAdmin) {
            throw new Error("Unauthorized user.");
        }

        //get the media before executing delete
        const media =
        await ListingRepository.getListingMedia(
            listingId
        );

        //execute delete
        await ListingRepository.deleteListing(
            listingId
        );

        //clean up physical files after database commit
        const { cleanupFilePaths } =
            await import('../utils/fileCleanup.js');

        await cleanupFilePaths(
            media.map(m => m.Url)
        );
    }
}

export default ListingService;
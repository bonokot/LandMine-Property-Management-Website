import ListingRepository from "../repositories/listingRepository.js";
import { cleanupFilePaths } from "../utilities/fileCleanup.js";

class ListingService {
    static getUserId(user) {
        return user?.userId || user?.UserID;
    }

    static getUserType(user) {
        return user?.userType || user?.UserType;
    }

    static parseIdArray(value) {
        if (!value) {
            return [];
        }

        if (Array.isArray(value)) {
            return value.map(Number).filter((id) => Number.isInteger(id));
        }

        if (typeof value === "string") {
            try {
                const parsed = JSON.parse(value);

                if (Array.isArray(parsed)) {
                    return parsed.map(Number).filter((id) => Number.isInteger(id));
                }
            } catch {
                return value
                    .split(",")
                    .map(Number)
                    .filter((id) => Number.isInteger(id));
            }
        }

        return [];
    }

    static parseMediaArray(value) {
        if (!value) {
            return [];
        }

        if (Array.isArray(value)) {
            return value;
        }

        if (typeof value === "string") {
            try {
                const parsed = JSON.parse(value);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return [];
            }
        }

        return [];
    }

    static async createListing(user, payload) {
        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        //confirm that the logged-in user exists and is a seller
        if (!user || userType !== "Seller") {
            throw new Error("Only sellers are permitted to upload listings.");
        }

        const seller = await ListingRepository.getSellerByUserId(userId);

        if (!seller) {
            throw new Error("Only sellers are permitted to upload listings.");
        }

        //convert userID into a sellerID
        const SellerID = seller.SellerID;

        //extracts important listing fields from the payload.
        const {
            TierID,
            Title,
            Description,
            Price,
            Address,
            PropertyType,
            Latitude,
            Longitude,
            NumBedrooms,
            NumBathrooms,
            NumParkings,
            AgencyID
        } = payload;

        const Amenities = this.parseIdArray(payload.Amenities || payload.amenities);
        const Media = this.parseMediaArray(payload.Media || payload.media);

        //validate required fields
        if (!TierID) {
            throw new Error("Listing tier is required.");
        }

        if (!Title || !Title.trim()) {
            throw new Error("Listing title is required.");
        }

        if (!Description || !Description.trim()) {
            throw new Error("Listing description is required.");
        }

        if (!Price || Number(Price) <= 0) {
            throw new Error("A valid listing price is required.");
        }

        if (!Address || !Address.trim()) {
            throw new Error("Listing address is required.");
        }

        if (!PropertyType) {
            throw new Error("Property type is required.");
        }

        const allowedPropertyTypes = [
            "House",
            "Apartment",
            "Townhouse",
            "Vacant Land",
            "Commercial"
        ];

        //validate the property type
        if (!allowedPropertyTypes.includes(PropertyType)) {
            throw new Error("Invalid property type selected.");
        }

        //handle Vacant Land differently by setting bedrooms and bathrooms to 0
        const isVacantLand = PropertyType === "Vacant Land";

        if (!isVacantLand && (NumBedrooms === undefined || NumBedrooms === "")) {
            throw new Error("Number of bedrooms is required.");
        }

        if (!isVacantLand && (NumBathrooms === undefined || NumBathrooms === "")) {
            throw new Error("Number of bathrooms is required.");
        }

        //confirms that the selected listing tier exists
        const tier = await ListingRepository.getTierById(Number(TierID));

        if (!tier) {
            throw new Error("Invalid listing tier selected.");
        }

        //if an agency is used, confirms the seller is linked to the selected agency
        if (AgencyID) {
            const agencyLink = await ListingRepository.getSellerAgencyLink(
                SellerID,
                Number(AgencyID)
            );

            if (!agencyLink) {
                throw new Error("Seller not linked to this agency.");
            }
        }

        //require at least one uploaded media file
        if (!Media.length) {
            throw new Error("At least one media file is required.");
        }

        const primaryCount = Media.filter((m) => m.isPrimary).length;

        //ensures only one primary image exists
        if (primaryCount > 1) {
            throw new Error("Only one primary image is allowed.");
        }

        if (primaryCount === 0) {
            Media[0].isPrimary = true;
        }

        //validates amenity IDs before saving
        if (Amenities.length) {
            const validAmenityCount = await ListingRepository.countAmenitiesByIds(
                Amenities
            );

            if (validAmenityCount !== Amenities.length) {
                throw new Error("Invalid amenities provided.");
            }
        }

        //send a clean, converted listing object to the repository
        return await ListingRepository.createListing({
            listing: {
                SellerID,
                TierID: Number(TierID),
                TierPrice: Number(tier.Price),
                Title: Title.trim(),
                Description: Description.trim(),
                Price: Number(Price),
                Address: Address.trim(),
                PropertyType,
                Latitude: Latitude ? Number(Latitude) : null,
                Longitude: Longitude ? Number(Longitude) : null,
                NumBedrooms: isVacantLand ? 0 : Number(NumBedrooms),
                NumBathrooms: isVacantLand ? 0 : Number(NumBathrooms),
                NumParkings: NumParkings ? Number(NumParkings) : 0,
                AgencyID: AgencyID ? Number(AgencyID) : null
            },
            amenities: Amenities,
            media: Media
        });
    }

    static async getListings(query) {
        //extracts filter values from req.query
        const {
            search,
            location,
            minPrice,
            maxPrice,
            bedrooms,
            bathrooms,
            parkings,
            propertyType,
            amenities,
            page = 1,
            limit = 10
        } = query;

        const safeLimit = Math.min(Number(limit) || 10, 50);
        const safePage = Math.max(Number(page) || 1, 1);

        //converts numeric query values into numbers
        const filters = {
            search: search || location || null,
            minPrice: minPrice ? Number(minPrice) : null,
            maxPrice: maxPrice ? Number(maxPrice) : null,
            bedrooms: bedrooms ? Number(bedrooms) : null,
            bathrooms: bathrooms ? Number(bathrooms) : null,
            parkings: parkings ? Number(parkings) : null,
            propertyType: propertyType || null,
            amenities: this.parseIdArray(amenities),
            offset: (safePage - 1) * safeLimit,
            limit: safeLimit
        };

        //sends a clean filter object to the repository
        return await ListingRepository.getListings(filters);
    }

    static async getSellerListings(user) {
        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        //confirms that the logged-in user is a seller.
        if (!user || userType !== "Seller") {
            throw new Error("Only sellers can view seller dashboard listings.");
        }

        //converts UserID into SellerID
        const seller = await ListingRepository.getSellerByUserId(userId);

        if (!seller) {
            throw new Error("Seller profile could not be found.");
        }

        //retrieves listings belonging only to that seller
        return await ListingRepository.getListingsBySellerId(seller.SellerID);
    }

    static async getListing(listingId) {
        //validates that the listing ID is valid
        if (!listingId || isNaN(listingId)) {
            throw new Error("The listing ID provided is invalid.");
        }

        //fetches the base listing first
        const listing = await ListingRepository.getListingBase(Number(listingId));

        if (!listing) {
            return null;
        }

        //fetches media and amenities in parallel
        const [media, amenities] = await Promise.all([
            ListingRepository.getListingMedia(Number(listingId)),
            ListingRepository.getListingAmenities(Number(listingId))
        ]);

        //combines base listing, media, and amenities into one response object
        return {
            ...listing,
            Media: media,
            Amenities: amenities
        };
    }

    static async getEditableListing(listingId, user) {
        //validates the listing ID
        if (!listingId || isNaN(listingId)) {
            throw new Error("The listing ID provided is invalid.");
        }

        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        //confirms that the logged-in user is a seller
        if (!user || userType !== "Seller") {
            throw new Error("Only sellers can edit listings.");
        }

        //fetches the editable listing
        const listing = await ListingRepository.getEditableListingBase(
            Number(listingId)
        );

        if (!listing) {
            throw new Error("Listing could not be found.");
        }

        //checks that the listing belongs to the logged-in seller
        if (listing.UserID !== userId) {
            throw new Error("Unauthorized seller.");
        }

        //fetches media and amenities in parallel
        const [media, amenities] = await Promise.all([
            ListingRepository.getListingMedia(Number(listingId)),
            ListingRepository.getListingAmenities(Number(listingId))
        ]);
        
        //returns the complete editable listing object
        return {
            ...listing,
            Media: media,
            Amenities: amenities
        };
    }

    static async updateListing(listingId, user, payload) {
        //validates the listing ID
        if (!listingId || isNaN(listingId)) {
            throw new Error("The listing ID provided is invalid.");
        }

        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        //confirms that only sellers can update listings
        if (!user || userType !== "Seller") {
            throw new Error("Only sellers can update listings.");
        }

        //fetches the current listing to check status and ownership
        const listing = await ListingRepository.getListingToUpdate(
            Number(listingId)
        );

        if (!listing) {
            throw new Error("The listing was not found.");
        }

        //Prevents sellers from updating other sellers’ listings
        if (listing.UserID !== userId) {
            throw new Error("Unauthorized seller.");
        }

        const updatePayload = {
            ...payload
        };

        //determines whether an approved/rejected listing should return to pending
        const shouldReturnToPending =
            listing.Status === "Approved" || listing.Status === "Rejected";

        updatePayload.ShouldReturnToPending = shouldReturnToPending;
        updatePayload.IsResubmission =
            listing.Status === "Approved" || listing.Status === "Rejected";

        //validates fields only if they are included in the update
        if (updatePayload.Title !== undefined && !updatePayload.Title.trim()) {
            throw new Error("Listing title is required.");
        }

        if (
            updatePayload.Description !== undefined &&
            !updatePayload.Description.trim()
        ) {
            throw new Error("Listing description is required.");
        }

        if (
            updatePayload.Price !== undefined &&
            Number(updatePayload.Price) <= 0
        ) {
            throw new Error("A valid listing price is required.");
        }

        if (
            updatePayload.Address !== undefined &&
            !updatePayload.Address.trim()
        ) {
            throw new Error("Listing address is required.");
        }
        
        //validate property type against the allowed list
        const allowedPropertyTypes = [
            "House",
            "Apartment",
            "Townhouse",
            "Vacant Land",
            "Commercial"
        ];

        if (
            updatePayload.PropertyType !== undefined &&
            !allowedPropertyTypes.includes(updatePayload.PropertyType)
        ) {
            throw new Error("Invalid property type selected.");
        }

        //parses and validates updated amenities
        if (updatePayload.Amenities !== undefined) {
            updatePayload.Amenities = this.parseIdArray(updatePayload.Amenities);

            if (updatePayload.Amenities.length) {
                const validAmenityCount =
                    await ListingRepository.countAmenitiesByIds(
                        updatePayload.Amenities
                    );

                if (validAmenityCount !== updatePayload.Amenities.length) {
                    throw new Error("Invalid amenities provided.");
                }
            }
        }

        //parses and validates updated media
        if (updatePayload.Media !== undefined) {
            updatePayload.Media = this.parseMediaArray(updatePayload.Media);

            if (updatePayload.Media.length) {
                const primaryCount = updatePayload.Media.filter(
                    (m) => m.isPrimary
                ).length;

                if (primaryCount > 1) {
                    throw new Error("Only one primary image is permitted.");
                }

                if (primaryCount === 0) {
                    updatePayload.Media[0].isPrimary = true;
                }
            }
        }

        //validate updated tier ID
        if (updatePayload.TierID !== undefined && updatePayload.TierID !== "") {
            const tier = await ListingRepository.getTierById(
                Number(updatePayload.TierID)
            );

            if (!tier) {
                throw new Error("Invalid listing tier selected.");
            }

            updatePayload.TierID = Number(updatePayload.TierID);
        }

        //validate agency selection if agency is changed
        if (
            updatePayload.AgencyID !== undefined &&
            updatePayload.AgencyID !== ""
        ) {
            const agencyLink = await ListingRepository.getSellerAgencyLink(
                listing.SellerID,
                Number(updatePayload.AgencyID)
            );

            if (!agencyLink) {
                throw new Error("Seller not linked to this agency.");
            }

            updatePayload.AgencyID = Number(updatePayload.AgencyID);
        }

        if (updatePayload.AgencyID === "") {
            updatePayload.AgencyID = null;
        }

        if (updatePayload.Title !== undefined) {
            updatePayload.Title = updatePayload.Title.trim();
        }

        if (updatePayload.Description !== undefined) {
            updatePayload.Description = updatePayload.Description.trim();
        }

        if (updatePayload.Address !== undefined) {
            updatePayload.Address = updatePayload.Address.trim();
        }

        if (updatePayload.Price !== undefined) {
            updatePayload.Price = Number(updatePayload.Price);
        }

        if (updatePayload.Latitude !== undefined) {
            updatePayload.Latitude =
                updatePayload.Latitude === "" ? null : Number(updatePayload.Latitude);
        }

        if (updatePayload.Longitude !== undefined) {
            updatePayload.Longitude =
                updatePayload.Longitude === ""
                    ? null
                    : Number(updatePayload.Longitude);
        }

        if (updatePayload.NumBedrooms !== undefined) {
            updatePayload.NumBedrooms = Number(updatePayload.NumBedrooms);
        }

        if (updatePayload.NumBathrooms !== undefined) {
            updatePayload.NumBathrooms = Number(updatePayload.NumBathrooms);
        }

        if (updatePayload.NumParkings !== undefined) {
            updatePayload.NumParkings = Number(updatePayload.NumParkings);
        }

        //handle Vacant Land by forcing bedrooms and bathrooms to 0
        if (updatePayload.PropertyType === "Vacant Land") {
            updatePayload.NumBedrooms = 0;
            updatePayload.NumBathrooms = 0;
        }

        //fetch old media before replacing images
        const oldMedia =
            updatePayload.Media !== undefined
                ? await ListingRepository.getListingMedia(Number(listingId))
                : [];

        //update the listing through the repository
        await ListingRepository.updateFullListing(Number(listingId), updatePayload);

        //delete old media
        if (updatePayload.Media !== undefined && oldMedia.length) {
            await cleanupFilePaths(oldMedia.map((media) => media.Url));
        }

        return {
            message: shouldReturnToPending
                ? "Listing updated and sent back for admin review."
                : "Listing updated successfully."
        };
    }

    static async deleteListing(listingId, user) {
        //validates the listing ID
        if (!listingId || isNaN(listingId)) {
            throw new Error("The provided listing ID is invalid.");
        }

        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        const listing = await ListingRepository.getListingToUpdate(
            Number(listingId)
        );

        if (!listing) {
            throw new Error("The listing could not be found.");
        }

        //fetches listing ownership information
        const isOwner = listing.UserID === userId;
        const isAdmin = userType === "Admin";

        //allows deletion if the user is the owner or an admin
        if (!isOwner && !isAdmin) {
            throw new Error("Unauthorized user.");
        }

        await ListingRepository.deleteListing(Number(listingId));

        return {
            message: "Listing deleted successfully."
        };
    }

    static async getAmenities() {
        return await ListingRepository.getAmenities();
    }

    static async getAllAgencies(user) {
        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        if (!user || userType !== "Seller") {
            throw new Error("Only sellers can view agencies.");
        }

        const seller = await ListingRepository.getSellerByUserId(userId);

        if (!seller) {
            throw new Error("Only sellers can view agencies.");
        }

        return await ListingRepository.getAllAgencies();
    }

    static async selectListingRepresentation(user, payload) {
        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        if (!user || userType !== "Seller") {
            throw new Error("Only sellers can select listing representation.");
        }

        const seller = await ListingRepository.getSellerByUserId(userId);

        if (!seller) {
            throw new Error("Only sellers can select listing representation.");
        }

        const { listingMethod, AgencyID } = payload;

        if (!listingMethod) {
            throw new Error("Please select how you want to list the property.");
        }

        if (listingMethod === "independent") {
            return {
                listingMethod: "independent",
                AgencyID: null,
                message: "You selected to list independently."
            };
        }

        if (listingMethod !== "agency") {
            throw new Error("Invalid listing method selected.");
        }

        if (!AgencyID) {
            throw new Error("Please select an agency.");
        }

        const agency = await ListingRepository.getAgencyById(Number(AgencyID));

        if (!agency) {
            throw new Error("Selected agency could not be found.");
        }

        await ListingRepository.linkSellerToAgency(
            seller.SellerID,
            Number(AgencyID)
        );

        return {
            listingMethod: "agency",
            AgencyID: Number(AgencyID),
            agency,
            message: "Agency selected successfully."
        };
    }

    static async saveProperty(listingId, user) {
        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        if (!user || userType !== "Buyer") {
            throw new Error("Only buyers can save properties.");
        }

        const buyer = await ListingRepository.getBuyerByUserId(userId);

        if (!buyer) {
            throw new Error("Buyer profile could not be found.");
        }

        const listing = await ListingRepository.getApprovedListingById(
            Number(listingId)
        );

        if (!listing) {
            throw new Error("Only approved listings can be saved.");
        }

        await ListingRepository.saveProperty(buyer.BuyerID, Number(listingId));

        return {
            saved: true,
            message: "Property saved successfully."
        };
    }

    static async unsaveProperty(listingId, user) {
        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        if (!user || userType !== "Buyer") {
            throw new Error("Only buyers can remove saved properties.");
        }

        const buyer = await ListingRepository.getBuyerByUserId(userId);

        if (!buyer) {
            throw new Error("Buyer profile could not be found.");
        }

        await ListingRepository.unsaveProperty(buyer.BuyerID, Number(listingId));

        return {
            saved: false,
            message: "Property removed from saved properties."
        };
    }

    static async getSavedProperties(user) {
        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        if (!user || userType !== "Buyer") {
            throw new Error("Only buyers can view saved properties.");
        }

        const buyer = await ListingRepository.getBuyerByUserId(userId);

        if (!buyer) {
            throw new Error("Buyer profile could not be found.");
        }

        return await ListingRepository.getSavedPropertiesByBuyerId(buyer.BuyerID);
    }

    static async getSaveStatus(listingId, user) {
        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        if (!user || userType !== "Buyer") {
            return {
                saved: false
            };
        }

        const buyer = await ListingRepository.getBuyerByUserId(userId);

        if (!buyer) {
            return {
                saved: false
            };
        }

        const saved = await ListingRepository.isPropertySaved(
            buyer.BuyerID,
            Number(listingId)
        );

        return {
            saved
        };
    }

    static async updateAvailabilityStatus(listingId, availabilityStatus, user) {
        const validStatuses = ["Available", "Sold"];

        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        if (!validStatuses.includes(availabilityStatus)) {
            throw new Error("Invalid availability status.");
        }

        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        if (!user || userType !== "Seller") {
            throw new Error("Only sellers can update listing availability.");
        }

        const seller = await ListingRepository.getSellerByUserId(userId);

        if (!seller) {
            throw new Error("Seller profile could not be found.");
        }

        const updated = await ListingRepository.updateAvailabilityStatus(
            Number(listingId),
            seller.SellerID,
            availabilityStatus
        );

        if (!updated) {
            throw new Error("Listing not found or you are not allowed to update it.");
        }

        return {
            message: `Listing marked as ${availabilityStatus}.`
        };
    }

    static async removeListing(listingId, user) {
        
        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        const userId = this.getUserId(user);
        const userType = this.getUserType(user);

        if (!user || userType !== "Seller") {
            throw new Error("Only sellers can remove listings.");
        }

        const seller = await ListingRepository.getSellerByUserId(userId);

        if (!seller) {
            throw new Error("Seller profile could not be found.");
        }

        const removed = await ListingRepository.softDeleteListing(
            Number(listingId),
            seller.SellerID
        );

        if (!removed) {
            throw new Error("Listing not found or you are not allowed to remove it.");
        }

        return {
            message: "Listing removed successfully."
        };
    }

    static async getListingsForComparison(idsQuery) {
        const listingIds = this.parseIdArray(idsQuery);

        if (!listingIds.length) {
            throw new Error("Please provide listings to compare.");
        }

        if (listingIds.length > 3) {
            throw new Error("You can compare a maximum of 3 properties.");
        }

        const uniqueListingIds = [...new Set(listingIds)];

        const listings = await ListingRepository.getListingsForComparison(
            uniqueListingIds
        );

        const listingsWithDetails = await Promise.all(
            listings.map(async (listing) => {
                const amenities = await ListingRepository.getListingAmenities(
                    listing.ListingID
                );

                return {
                    ...listing,
                    Amenities: amenities
                };
            })
        );

        return listingsWithDetails;
    }

    static extractLocationSuggestion(address, searchTerm) {
        if (!address) {
            return null;
        }

        const searchValue = searchTerm.toLowerCase();

        const addressParts = address
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean);

        const matchingPart = addressParts.find((part) =>
            part.toLowerCase().includes(searchValue)
        );

        if (matchingPart) {
            return matchingPart;
        }

        return null;
    }

    static async getSearchSuggestions(query) {
        const searchTerm = query?.trim();

        if (!searchTerm || searchTerm.length < 2) {
            return [];
        }

        const rows = await ListingRepository.getSearchSuggestionCandidates(
            searchTerm
        );

        const uniqueSuggestions = [];

        rows.forEach((row) => {
            const suggestion = this.extractLocationSuggestion(
                row.Address,
                searchTerm
            );

            if (
                suggestion &&
                !uniqueSuggestions.some(
                    (item) => item.toLowerCase() === suggestion.toLowerCase()
                )
            ) {
                uniqueSuggestions.push(suggestion);
            }
        });

        return uniqueSuggestions.slice(0, 8).map((suggestion) => ({
            Suggestion: suggestion
        }));
    }
}

export default ListingService;
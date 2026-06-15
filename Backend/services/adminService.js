import AdminRepository from "../repositories/adminRepository.js";

class AdminService {
    static ensureAdmin(adminUser) {
        if (!adminUser || adminUser.userType !== "Admin") {
            throw new Error("Only admins can perform this action.");
        }
    }

    static async approveListing(listingId, adminUser) {
        this.ensureAdmin(adminUser);

        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        const listing = await AdminRepository.getListingStatus(listingId);

        if (!listing) {
            throw new Error("Listing not found.");
        }

        if (listing.Status === "Approved") {
            throw new Error("Listing has already been approved.");
        }

        if (listing.Status !== "Pending") {
            throw new Error("Only pending listings can be approved.");
        }

        return await AdminRepository.updateStatus(
            listingId,
            "Approved",
            adminUser.userId
        );
    }

    static async rejectListing(listingId, adminUser, reason) {
        this.ensureAdmin(adminUser);

        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        if (!reason || !reason.trim()) {
            throw new Error("Please provide a reason for rejecting the listing.");
        }

        const listing = await AdminRepository.getListingStatus(listingId);

        if (!listing) {
            throw new Error("Listing not found.");
        }

        if (listing.Status !== "Pending") {
            throw new Error("Only pending listings can be rejected.");
        }

        return await AdminRepository.updateStatus(
            listingId,
            "Rejected",
            adminUser.userId,
            reason.trim()
        );
    }

    static async getPendingListings(adminUser) {
        this.ensureAdmin(adminUser);

        return await AdminRepository.getPendingListings();
    }

    static async getListingReviewDetails(listingId, adminUser) {
        this.ensureAdmin(adminUser);

        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        const listing = await AdminRepository.getListingReviewDetails(listingId);

        if (!listing) {
            throw new Error("Listing could not be found.");
        }

        const [media, amenities] = await Promise.all([
            AdminRepository.getListingMedia(listingId),
            AdminRepository.getListingAmenities(listingId)
        ]);

        return {
            ...listing,
            Media: media,
            Amenities: amenities
        };
    }
}

export default AdminService;
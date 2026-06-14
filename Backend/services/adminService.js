import AdminRepository from "../repositories/adminRepository.js";

class AdminService {
    static async approveListing(listingId, adminUser) {
        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        if (!adminUser || adminUser.userType !== "Admin") {
            throw new Error("Admin access required.");
        }

        const listing = await AdminRepository.getListingStatus(listingId);

        if (!listing) {
            throw new Error("Listing not found.");
        }

        if (listing.IsDeleted) {
            throw new Error("Deleted listings cannot be approved.");
        }

        if (listing.Status === "Approved") {
            throw new Error("Listing has already been approved.");
        }

        if (listing.Status === "Rejected") {
            throw new Error("Rejected listings cannot be approved directly.");
        }

        return await AdminRepository.updateStatus(
            listingId,
            "Approved",
            adminUser.userId
        );
    }

    static async rejectListing(listingId, adminUser, reason) {
        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        if (!adminUser || adminUser.userType !== "Admin") {
            throw new Error("Admin access required.");
        }

        if (!reason || !reason.trim()) {
            throw new Error("Please provide a reason for rejecting the listing.");
        }

        const listing = await AdminRepository.getListingStatus(listingId);

        if (!listing) {
            throw new Error("Listing not found.");
        }

        if (listing.IsDeleted) {
            throw new Error("Deleted listings cannot be rejected.");
        }

        if (listing.Status === "Approved") {
            throw new Error("Approved listings cannot be rejected directly.");
        }

        if (listing.Status === "Rejected") {
            throw new Error("Listing has already been rejected.");
        }

        return await AdminRepository.updateStatus(
            listingId,
            "Rejected",
            adminUser.userId,
            reason.trim()
        );
    }

    static async getPendingListings(adminUser) {
        if (!adminUser || adminUser.userType !== "Admin") {
            throw new Error("Admin access required.");
        }

        return await AdminRepository.getPendingListings();
    }

    static async getListingReviewDetails(listingId, adminUser) {
        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        if (!adminUser || adminUser.userType !== "Admin") {
            throw new Error("Admin access required.");
        }

        const listing = await AdminRepository.getListingReviewDetails(listingId);

        if (!listing) {
            throw new Error("Listing not found.");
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
import AdminRepository from "../repositories/adminRepository.js";
import bcrypt from "bcrypt";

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

    static async getListingTiers(user) {
        const userType = user?.userType || user?.UserType;

        if (!user || userType !== "Admin") {
            throw new Error("Only admins can view listing tier settings.");
        }

        return await AdminRepository.getListingTiers();
    }

    static async updateListingTier(tierId, tierData, user) {
        const userType = user?.userType || user?.UserType;

        if (!user || userType !== "Admin") {
            throw new Error("Only admins can update listing tier settings.");
        }

        if (!tierId || isNaN(tierId)) {
            throw new Error("Invalid listing tier ID.");
        }

        const existingTier = await AdminRepository.getListingTierById(Number(tierId));

        if (!existingTier) {
            throw new Error("Listing tier not found.");
        }

        const name = tierData.Name?.trim();

        if (!name) {
            throw new Error("Tier name is required.");
        }

        const price = Number(tierData.Price);
        const duration = Number(tierData.Duration);

        if (isNaN(price) || price < 0) {
            throw new Error("Tier price must be a valid number.");
        }

        if (isNaN(duration) || duration <= 0) {
            throw new Error("Tier duration must be greater than 0.");
        }

        const updatedTierData = {
            Name: name,
            Price: price,
            Duration: duration,
            Featured: Boolean(tierData.Featured),
        };

        const updated = await AdminRepository.updateListingTier(
            Number(tierId),
            updatedTierData
        );

        if (!updated) {
            throw new Error("Listing tier could not be updated.");
        }

        return {
            message: "Listing tier updated successfully.",
        };
    }

    static async registerAdmin(adminData, user) {
        const userType = user?.userType || user?.UserType;

        if (!user || userType !== "Admin") {
            throw new Error("Only admins can register new admin accounts.");
        }

        const firstName = adminData.FirstName?.trim();
        const surname = adminData.Surname?.trim();
        const email = adminData.Email?.trim().toLowerCase();
        const phoneNumber = adminData.PhoneNumber?.trim() || null;
        const password = adminData.Password;

        if (!firstName) {
            throw new Error("First name is required.");
        }

        if (!surname) {
            throw new Error("Surname is required.");
        }

        if (!email) {
            throw new Error("Email is required.");
        }

        if (!password) {
            throw new Error("Password is required.");
        }

        if (password.length < 6) {
            throw new Error("Password must be at least 6 characters.");
        }

        const existingUser = await AdminRepository.findUserByEmail(email);

        if (existingUser) {
            throw new Error("A user with this email already exists.");
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const newAdmin = await AdminRepository.createAdminUser({
            FirstName: firstName,
            Surname: surname,
            Email: email,
            PhoneNumber: phoneNumber,
            PasswordHash: passwordHash,
        });

        return {
            message: "Admin registered successfully.",
            admin: newAdmin,
        };
    }
}

export default AdminService;
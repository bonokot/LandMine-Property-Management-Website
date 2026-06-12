import AdminRepository from '../repositories/adminRepository.js';

class AdminService {

    static async approveListing(listingId, adminUser) {
        if (!listingId) {
            throw new Error('Invalid listing ID');
        }

        const listing = await AdminRepository.getListingStatus(listingId);

        if (!listing) {
            throw new Error('Listing not found');
        }

        if (listing.Status === 'Approved') {
            throw new Error('Listing has already been approved.');
        }

        return await AdminRepository.updateStatus(listingId, 'Approved', adminUser.userId);
    }

    static async rejectListing(listingId, adminUser, reason) {
        if (!listingId) {
            throw new Error('Invalid listing ID.');
        }

        if (!reason) {
            throw new Error('Please provide a reason for rejecting the listing.');
        }

        const listing = await AdminRepository.getListingStatus(listingId);

        if (!listing) {
            throw new Error('Listing not found');
        }

        return await AdminRepository.updateStatus(listingId, 'Rejected', adminUser.userId, reason);
    }

    static async getPendingListings() {
        return await AdminRepository.getPendingListings();
    }
}

export default AdminService;
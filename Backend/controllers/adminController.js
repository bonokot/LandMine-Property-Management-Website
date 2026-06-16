import AdminService from "../services/adminService.js";

export default class AdminController {
    static async approveListing(req, res) {
        try {
            await AdminService.approveListing(
                Number(req.params.id),
                req.user
            );

            res.json({
                message: "Listing successfully approved by admin."
            });
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async rejectListing(req, res) {
        try {
            const reason = req.body.reason || req.body.rejectionReason;

            await AdminService.rejectListing(
                Number(req.params.id),
                req.user,
                reason
            );

            res.json({
                message: "Listing rejected by admin."
            });
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async getPendingListings(req, res) {
        try {
            const listings = await AdminService.getPendingListings(req.user);

            res.json(listings);
        } catch (err) {
            res.status(403).json({
                error: err.message
            });
        }
    }

    static async getListingReviewDetails(req, res) {
        try {
            const listing = await AdminService.getListingReviewDetails(
                Number(req.params.id),
                req.user
            );

            res.json(listing);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async getListingTiers(req, res) {
        try {
            const tiers = await AdminService.getListingTiers(req.user);

            res.json(tiers);
        } catch (err) {
            res.status(403).json({
                error: err.message,
            });
        }
    }

    static async updateListingTier(req, res) {
        try {
            const result = await AdminService.updateListingTier(
                req.params.id,
                req.body,
                req.user
            );

            res.json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message,
            });
        }
    }

    static async registerAdmin(req, res) {
        try {
            const result = await AdminService.registerAdmin(req.body, req.user);

            res.status(201).json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message,
            });
        }
    }
}
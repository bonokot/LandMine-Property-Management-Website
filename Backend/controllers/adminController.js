import AdminService from '../services/adminService.js';

export default class AdminController {

    static async approveListing(req, res) {
        try {
            await AdminService.approveListing(Number(req.params.id), req.user);

            res.json({message: 'Listing successfully approved by admin.'});
        } catch (err) {
            res.status(400).json({error: err.message});
        }
    }

    static async rejectListing(req, res) {
        try {
            await AdminService.rejectListing(Number(req.params.id), req.user, req.body.reason);

            res.json({message: 'Listing rejected by admin.'});
        } catch (err) {
            res.status(400).json({error: err.message});
        }
    }

    static async getPendingListings(req, res) {

        try {
            const listings = await AdminService.getPendingListings();

            res.json(listings);
        } catch (err) {
            res.status(500).json({error: err.message});
        }
    }
}
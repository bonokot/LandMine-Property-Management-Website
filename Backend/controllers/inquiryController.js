import InquiryService from "../services/inquiryService.js";

export default class InquiryController {
    static async createInquiry(req, res) {
        try {
            const result = await InquiryService.createInquiry(
                Number(req.params.id),
                req.user,
                req.body
            );

            res.status(201).json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async getSellerInquiries(req, res) {
        try {
            const inquiries = await InquiryService.getSellerInquiries(req.user);

            res.json(inquiries);
        } catch (err) {
            res.status(403).json({
                error: err.message
            });
        }
    }

    static async updateInquiryStatus(req, res) {
        try {
            const result = await InquiryService.updateInquiryStatus(
                Number(req.params.id),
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
}
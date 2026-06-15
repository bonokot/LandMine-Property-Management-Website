import InquiryRepository from "../repositories/inquiryRepository.js";

class InquiryService {
    static async createInquiry(listingId, user, payload) {
        if (!listingId || isNaN(listingId)) {
            throw new Error("Invalid listing ID.");
        }

        if (!user || user.userType !== "Buyer") {
            throw new Error("Only buyers can send property inquiries.");
        }

        const { message } = payload;

        if (!message || !message.trim()) {
            throw new Error("Inquiry message is required.");
        }

        if (message.trim().length < 10) {
            throw new Error("Inquiry message must be at least 10 characters long.");
        }

        const buyer = await InquiryRepository.getBuyerByUserId(user.userId);

        if (!buyer) {
            throw new Error("Buyer profile could not be found.");
        }

        const listing = await InquiryRepository.getApprovedListingWithSeller(
            Number(listingId)
        );

        if (!listing) {
            throw new Error("Listing could not be found or is not available.");
        }

        const inquiryId = await InquiryRepository.createInquiry({
            listingId: Number(listingId),
            buyerId: buyer.BuyerID,
            sellerId: listing.SellerID,
            message: message.trim()
        });

        return {
            inquiryId,
            message: "Inquiry sent successfully."
        };
    }

    static async getSellerInquiries(user) {
        if (!user || user.userType !== "Seller") {
            throw new Error("Only sellers can view seller inquiries.");
        }

        const seller = await InquiryRepository.getSellerByUserId(user.userId);

        if (!seller) {
            throw new Error("Seller profile could not be found.");
        }

        return await InquiryRepository.getSellerInquiries(seller.SellerID);
    }

    static async updateInquiryStatus(inquiryId, user, payload) {
        if (!inquiryId || isNaN(inquiryId)) {
            throw new Error("Invalid inquiry ID.");
        }

        if (!user || user.userType !== "Seller") {
            throw new Error("Only sellers can update inquiry status.");
        }

        const { status } = payload;

        const allowedStatuses = ["Read", "Responded", "Closed"];

        if (!allowedStatuses.includes(status)) {
            throw new Error("Invalid inquiry status.");
        }

        const seller = await InquiryRepository.getSellerByUserId(user.userId);

        if (!seller) {
            throw new Error("Seller profile could not be found.");
        }

        const inquiry = await InquiryRepository.getInquiryById(Number(inquiryId));

        if (!inquiry) {
            throw new Error("Inquiry could not be found.");
        }

        if (inquiry.SellerID !== seller.SellerID) {
            throw new Error("You are not allowed to update this inquiry.");
        }

        await InquiryRepository.updateInquiryStatus(Number(inquiryId), status);

        return {
            message: "Inquiry status updated successfully."
        };
    }
}

export default InquiryService;
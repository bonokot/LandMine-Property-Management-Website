import db from "../config/database.js";

class InquiryRepository {
    static async getBuyerByUserId(userId) {
        const [rows] = await db.execute(
            `
            SELECT BuyerID
            FROM Buyer
            WHERE UserID = ?
            `,
            [userId]
        );

        return rows[0] || null;
    }

    static async getSellerByUserId(userId) {
        const [rows] = await db.execute(
            `
            SELECT SellerID
            FROM Seller
            WHERE UserID = ?
            `,
            [userId]
        );

        return rows[0] || null;
    }

    static async getApprovedListingWithSeller(listingId) {
        const [rows] = await db.execute(
            `
            SELECT
                ListingID,
                SellerID,
                Title
            FROM PropertyListing
            WHERE ListingID = ?
            AND Status = 'Approved'
            AND IsDeleted = FALSE
            `,
            [listingId]
        );

        return rows[0] || null;
    }

    static async createInquiry({ listingId, buyerId, sellerId, message }) {
        const [result] = await db.execute(
            `
            INSERT INTO Inquiry
            (
                ListingID,
                BuyerID,
                SellerID,
                Message
            )
            VALUES (?, ?, ?, ?)
            `,
            [listingId, buyerId, sellerId, message]
        );

        return result.insertId;
    }

    static async getSellerInquiries(sellerId) {
        const [rows] = await db.execute(
            `
            SELECT
                i.InquiryID,
                i.Message,
                i.Status,
                i.CreatedAt,

                pl.ListingID,
                pl.Title,
                pl.Price,
                pl.Address,
                pl.PropertyType,

                b.BuyerID,
                u.FirstName,
                u.Surname,
                u.Email,
                u.PhoneNumber,

                m.Url AS PrimaryImage

            FROM Inquiry i

            INNER JOIN PropertyListing pl
                ON i.ListingID = pl.ListingID

            INNER JOIN Buyer b
                ON i.BuyerID = b.BuyerID

            INNER JOIN User u
                ON b.UserID = u.UserID

            LEFT JOIN Media m
                ON pl.ListingID = m.ListingID
                AND m.IsPrimary = TRUE

            WHERE i.SellerID = ?

            ORDER BY 
                CASE 
                    WHEN i.Status = 'New' THEN 1
                    WHEN i.Status = 'Read' THEN 2
                    WHEN i.Status = 'Responded' THEN 3
                    ELSE 4
                END,
                i.CreatedAt DESC
            `,
            [sellerId]
        );

        return rows;
    }

    static async getInquiryById(inquiryId) {
        const [rows] = await db.execute(
            `
            SELECT
                InquiryID,
                ListingID,
                BuyerID,
                SellerID,
                Status
            FROM Inquiry
            WHERE InquiryID = ?
            `,
            [inquiryId]
        );

        return rows[0] || null;
    }

    static async updateInquiryStatus(inquiryId, status) {
        const [result] = await db.execute(
            `
            UPDATE Inquiry
            SET Status = ?
            WHERE InquiryID = ?
            `,
            [status, inquiryId]
        );

        return result.affectedRows;
    }
}

export default InquiryRepository;
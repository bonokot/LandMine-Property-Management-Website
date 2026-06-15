import db from "../config/database.js";

class PaymentRepository {
    static async getPaymentById(paymentId) {
        const query = `
            SELECT
                p.PaymentID,
                p.ListingID,
                p.SellerID,
                p.Amount,
                p.PaymentDate,
                p.PaymentStatus,

                s.UserID,

                pl.Title,
                pl.Address,
                pl.PropertyType,

                lt.Name AS TierName

            FROM Payment p

            INNER JOIN Seller s
                ON p.SellerID = s.SellerID

            INNER JOIN PropertyListing pl
                ON p.ListingID = pl.ListingID

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            WHERE p.PaymentID = ?
        `;

        const [rows] = await db.execute(query, [paymentId]);

        return rows[0] || null;
    }

    static async getSellerPaymentsByUserId(userId) {
        const query = `
            SELECT
                p.PaymentID,
                p.ListingID,
                p.SellerID,
                p.Amount,
                p.PaymentDate,
                p.PaymentStatus,

                pl.Title,
                pl.Address,
                pl.PropertyType,
                pl.Status AS ListingStatus,

                lt.Name AS TierName,
                lt.Featured AS IsFeatured,

                m.Url AS PrimaryImage

            FROM Payment p

            INNER JOIN Seller s
                ON p.SellerID = s.SellerID

            INNER JOIN PropertyListing pl
                ON p.ListingID = pl.ListingID

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            LEFT JOIN Media m
                ON pl.ListingID = m.ListingID
                AND m.IsPrimary = TRUE

            WHERE s.UserID = ?
            AND pl.IsDeleted = FALSE

            ORDER BY p.PaymentStatus ASC, p.PaymentDate DESC
        `;

        const [rows] = await db.execute(query, [userId]);

        return rows;
    }

    static async updatePaymentStatus(paymentId, status) {
        const query = `
            UPDATE Payment
            SET
                PaymentStatus = ?,
                PaymentDate = NOW()
            WHERE PaymentID = ?
        `;

        await db.execute(query, [status, paymentId]);
    }
}

export default PaymentRepository;
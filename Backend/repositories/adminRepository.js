class AdminRepository {  

    static async getListingStatus(listingId) {
        const [rows] = await db.execute(
            `
            SELECT ListingID, Status
            FROM PropertyListing
            WHERE ListingID = ?
            `,
            [listingId]
        );

        return rows[0] || null;
    }

    static async updateStatus(listingId, status, adminId, reason = null) {
        const query = `
            UPDATE PropertyListing
            SET 
                Status = ?,
                ApprovedBy = ?,
                RejectionReason = ?,
                ApprovedAt = NOW()
            WHERE ListingID = ?
        `;

        await db.execute(query, [
            status,
            adminId,
            reason,
            listingId
        ]);
    }

    static async getPendingListings() {
        const query = `
            SELECT
                pl.ListingID,
                pl.Title,
                pl.Price,
                pl.CreatedDate,

                s.SellerID,
                u.FirstName,
                u.Surname

            FROM PropertyListing pl

            INNER JOIN Seller s
                ON pl.SellerID = s.SellerID

            INNER JOIN User u
                ON s.UserID = u.UserID

            WHERE pl.Status = 'Pending'
            ORDER BY pl.CreatedDate ASC
        `;

        const [rows] = await db.execute(query);

        return rows;
    }
}

export default AdminRepository;
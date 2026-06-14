import db from "../config/database.js";

class AdminRepository {
    static async getListingStatus(listingId) {
        const [rows] = await db.execute(
            `
            SELECT 
                ListingID, 
                Status,
                IsDeleted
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
                ApprovedAt = CASE 
                    WHEN ? = 'Approved' THEN NOW()
                    ELSE NULL
                END
            WHERE ListingID = ?
            AND IsDeleted = FALSE
        `;

        const [result] = await db.execute(query, [
            status,
            adminId,
            reason,
            status,
            listingId
        ]);

        return result.affectedRows;
    }

    static async getPendingListings() {
        const query = `
            SELECT
                pl.ListingID,
                pl.Title,
                pl.Description,
                pl.Price,
                pl.Address,
                pl.PropertyType,
                pl.Latitude,
                pl.Longitude,
                pl.NumBedrooms,
                pl.NumBathrooms,
                pl.NumParkings,
                pl.CreatedDate,

                lt.Name AS TierName,
                lt.Featured AS IsFeatured,

                s.SellerID,
                u.FirstName,
                u.Surname,
                u.Email,
                u.PhoneNumber,

                m.Url AS PrimaryImage,

                COALESCE(amenityData.Amenities, JSON_ARRAY()) AS Amenities

            FROM PropertyListing pl

            INNER JOIN Seller s
                ON pl.SellerID = s.SellerID

            INNER JOIN User u
                ON s.UserID = u.UserID

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            LEFT JOIN Media m
                ON pl.ListingID = m.ListingID
                AND m.IsPrimary = TRUE

            LEFT JOIN (
                SELECT
                    pa.ListingID,
                    JSON_ARRAYAGG(
                        JSON_OBJECT(
                            'AmenityID', a.AmenityID,
                            'Name', a.Name
                        )
                    ) AS Amenities
                FROM PropertyAmenity pa
                INNER JOIN Amenity a
                    ON pa.AmenityID = a.AmenityID
                GROUP BY pa.ListingID
            ) amenityData
                ON pl.ListingID = amenityData.ListingID

            WHERE pl.Status = 'Pending'
            AND pl.IsDeleted = FALSE

            ORDER BY pl.CreatedDate ASC
        `;

        const [rows] = await db.execute(query);

        return rows;
    }

    static async getListingReviewDetails(listingId) {
        const query = `
            SELECT
                pl.ListingID,
                pl.Title,
                pl.Description,
                pl.Price,
                pl.Address,
                pl.PropertyType,
                pl.Latitude,
                pl.Longitude,
                pl.NumBedrooms,
                pl.NumBathrooms,
                pl.NumParkings,
                pl.Status,
                pl.CreatedDate,
                pl.RejectionReason,

                lt.TierID,
                lt.Name AS TierName,
                lt.Price AS TierPrice,
                lt.Duration,
                lt.Featured AS IsFeatured,

                s.SellerID,
                u.UserID,
                u.FirstName,
                u.Surname,
                u.Email,
                u.PhoneNumber,

                agency.AgencyID,
                agency.Name AS AgencyName,
                agency.Description AS AgencyDescription,
                agency.ContactInfo AS AgencyContactInfo

            FROM PropertyListing pl

            INNER JOIN Seller s
                ON pl.SellerID = s.SellerID

            INNER JOIN User u
                ON s.UserID = u.UserID

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            LEFT JOIN Agency agency
                ON pl.AgencyID = agency.AgencyID

            WHERE pl.ListingID = ?
            AND pl.IsDeleted = FALSE
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows[0] || null;
    }

    static async getListingMedia(listingId) {
        const query = `
            SELECT
                MediaID,
                Url,
                MediaType,
                IsPrimary,
                DisplayOrder,
                UploadedAt
            FROM Media
            WHERE ListingID = ?
            ORDER BY IsPrimary DESC, DisplayOrder ASC
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows;
    }

    static async getListingAmenities(listingId) {
        const query = `
            SELECT
                a.AmenityID,
                a.Name,
                a.Description
            FROM PropertyAmenity pa
            INNER JOIN Amenity a
                ON pa.AmenityID = a.AmenityID
            WHERE pa.ListingID = ?
            ORDER BY a.Name ASC
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows;
    }
}

export default AdminRepository;
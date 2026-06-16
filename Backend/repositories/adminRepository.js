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
            AND IsDeleted = FALSE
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
                LastRejectedReason = CASE
                    WHEN ? = 'Rejected' THEN ?
                    ELSE LastRejectedReason
                END,
                ApprovedAt = CASE
                    WHEN ? = 'Approved' THEN NOW()
                    ELSE NULL
                END
            WHERE ListingID = ?
            AND IsDeleted = FALSE
        `;

        await db.execute(query, [
            status,
            adminId,
            reason,
            status,
            reason,
            status,
            listingId
        ]);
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
                pl.Status,
                pl.CreatedDate,
                pl.LastSubmittedAt,
                pl.ResubmissionCount,
                pl.LastRejectedReason,

                s.SellerID,
                u.FirstName,
                u.Surname,
                u.Email,
                u.PhoneNumber,

                lt.Name AS TierName,
                lt.Featured AS IsFeatured,

                p.PaymentID,
                p.Amount AS PaymentAmount,
                p.PaymentStatus,
                p.PaymentDate,

                agency.Name AS AgencyName,

                m.Url AS PrimaryImage,

                COALESCE(amenityData.AmenityCount, 0) AS AmenityCount

            FROM PropertyListing pl

            INNER JOIN Seller s
                ON pl.SellerID = s.SellerID

            INNER JOIN User u
                ON s.UserID = u.UserID

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            LEFT JOIN Payment p
                ON pl.ListingID = p.ListingID

            LEFT JOIN Agency agency
                ON pl.AgencyID = agency.AgencyID

            LEFT JOIN Media m
                ON pl.ListingID = m.ListingID
                AND m.IsPrimary = TRUE

            LEFT JOIN (
                SELECT
                    ListingID,
                    COUNT(*) AS AmenityCount
                FROM PropertyAmenity
                GROUP BY ListingID
            ) amenityData
                ON pl.ListingID = amenityData.ListingID

            WHERE pl.Status = 'Pending'
            AND pl.IsDeleted = FALSE

            ORDER BY
                CASE
                    WHEN pl.ResubmissionCount > 0 THEN 0
                    ELSE 1
                END,
                pl.LastSubmittedAt ASC,
                pl.CreatedDate ASC
        `;

        const [rows] = await db.execute(query);

        return rows;
    }

    static async getListingReviewDetails(listingId) {
        const query = `
            SELECT
                pl.ListingID,
                pl.SellerID,
                pl.TierID,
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
                pl.LastSubmittedAt,
                pl.ResubmissionCount,
                pl.LastRejectedReason,

                lt.Name AS TierName,
                lt.Price AS TierPrice,
                lt.Duration,
                lt.Featured AS IsFeatured,

                p.PaymentID,
                p.Amount AS PaymentAmount,
                p.PaymentStatus,
                p.PaymentDate,

                u.FirstName,
                u.Surname,
                u.Email,
                u.PhoneNumber,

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

            LEFT JOIN Payment p
                ON pl.ListingID = p.ListingID

            LEFT JOIN Agency agency
                ON pl.AgencyID = agency.AgencyID

            WHERE pl.ListingID = ?
            AND pl.IsDeleted = FALSE
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows[0] || null;
    }

    static async getListingMedia(listingId) {
        const [rows] = await db.execute(
            `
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
            `,
            [listingId]
        );

        return rows;
    }

    static async getListingAmenities(listingId) {
        const [rows] = await db.execute(
            `
            SELECT
                a.AmenityID,
                a.Name,
                a.Description
            FROM PropertyAmenity pa
            INNER JOIN Amenity a
                ON pa.AmenityID = a.AmenityID
            WHERE pa.ListingID = ?
            `,
            [listingId]
        );

        return rows;
    }

    static async getListingTiers() {
        const query = `
            SELECT
                TierID,
                Name,
                Price,
                Duration,
                Featured
            FROM ListingTier
            ORDER BY Price ASC
        `;

        const [rows] = await db.execute(query);

        return rows;
    }

    static async getListingTierById(tierId) {
        const query = `
            SELECT
                TierID,
                Name,
                Price,
                Duration,
                Featured
            FROM ListingTier
            WHERE TierID = ?
        `;

        const [rows] = await db.execute(query, [tierId]);

        return rows[0] || null;
    }

    static async updateListingTier(tierId, tierData) {
        const query = `
            UPDATE ListingTier
            SET
                Name = ?,
                Price = ?,
                Duration = ?,
                Featured = ?
            WHERE TierID = ?
        `;

        const [result] = await db.execute(query, [
            tierData.Name,
            tierData.Price,
            tierData.Duration,
            tierData.Featured,
            tierId
        ]);

        return result.affectedRows > 0;
    }

    static async findUserByEmail(email) {
        const query = `
            SELECT
                UserID,
                FirstName,
                Surname,
                Email,
                UserType
            FROM User
            WHERE Email = ?
        `;

        const [rows] = await db.execute(query, [email]);

        return rows[0] || null;
    }

    static async createAdminUser(adminData) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const insertUserQuery = `
                INSERT INTO User
                (
                    FirstName,
                    Surname,
                    Email,
                    PhoneNumber,
                    PasswordHash,
                    UserType
                )
                VALUES (?, ?, ?, ?, ?, 'Admin')
            `;

            const [userResult] = await connection.execute(insertUserQuery, [
                adminData.FirstName,
                adminData.Surname,
                adminData.Email,
                adminData.PhoneNumber || null,
                adminData.PasswordHash,
            ]);

            const newUserId = userResult.insertId;

            const insertAdminQuery = `
                INSERT INTO Admin
                (
                    UserID
                )
                VALUES (?)
            `;

            await connection.execute(insertAdminQuery, [newUserId]);

            await connection.commit();

            return {
                UserID: newUserId,
                FirstName: adminData.FirstName,
                Surname: adminData.Surname,
                Email: adminData.Email,
                UserType: "Admin",
            };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

export default AdminRepository;
import db from '../config/database.js';

class ListingRepository {
    static async getSellerByUserId(userId) {
        //converts the logged-in user's UserID into a SellerID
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

    static async getTierById(tierId) {
        //fetches the listing tier so its price can be used for payment record creation.
        const [rows] = await db.execute(
            `
            SELECT TierID, Name, Price, Duration, Featured
            FROM ListingTier
            WHERE TierID = ?
            `,
            [tierId]
        );

        return rows[0] || null;
    }

    static async getSellerAgencyLink(sellerId, agencyId) {
        //checks if a seller is linked to a selected agency.
        const [rows] = await db.execute(
            `
            SELECT SellerID, AgencyID
            FROM SellerAgency
            WHERE SellerID = ?
            AND AgencyID = ?
            `,
            [sellerId, agencyId]
        );

        return rows[0] || null;
    }

    static async countAmenitiesByIds(amenityIds = []) {
        //validates how many submitted amenity IDs exist in the database
        if (!amenityIds.length) {
            return 0;
        }

        const placeholders = amenityIds.map(() => '?').join(',');

        const [rows] = await db.query(
            `
            SELECT COUNT(*) AS count
            FROM Amenity
            WHERE AmenityID IN (${placeholders})
            `,
            amenityIds
        );

        return rows[0].count;
    }

    static async createListing({ listing, amenities = [], media = [] }) {
        const connection = await db.getConnection();

        //uses a transaction because several related tables are updated
        try {
            await connection.beginTransaction();

            //inserts the main listing into PropertyListing
            const [result] = await connection.execute(
                `
                INSERT INTO PropertyListing 
                (
                    SellerID,
                    TierID,
                    Title,
                    Description,
                    Price,
                    Address,
                    PropertyType,
                    Latitude,
                    Longitude,
                    NumBedrooms,
                    NumBathrooms,
                    NumParkings,
                    Status,
                    AgencyID
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)
                `,
                [
                    listing.SellerID,
                    listing.TierID,
                    listing.Title,
                    listing.Description,
                    listing.Price,
                    listing.Address,
                    listing.PropertyType,
                    listing.Latitude,
                    listing.Longitude,
                    listing.NumBedrooms,
                    listing.NumBathrooms,
                    listing.NumParkings,
                    listing.AgencyID || null
                ]
            );

            const listingId = result.insertId;

            //create a payment record immediately after the listing is created
            await connection.execute(
                `
                INSERT INTO Payment
                (
                    ListingID,
                    SellerID,
                    Amount,
                    PaymentStatus
                )
                VALUES (?, ?, ?, 'Not Paid')
                `,
                [
                    listingId,
                    listing.SellerID,
                    listing.TierPrice
                ]
            );

            //inserts selected amenities into PropertyAmenity, linking amenities to the listing
            if (amenities.length) {
                const amenityValues = amenities.map((amenityId) => [
                    listingId,
                    amenityId
                ]);

                await connection.query(
                    `
                    INSERT INTO PropertyAmenity
                    (ListingID, AmenityID)
                    VALUES ?
                    `,
                    [amenityValues]
                );
            }

            //inserts uploaded media into Media
            if (media.length) {
                const mediaValues = media.map((m, index) => [
                    listingId,
                    m.url,
                    m.type || "Image",
                    m.isPrimary ? 1 : 0,
                    m.displayOrder ?? index
                ]);

                await connection.query(
                    `
                    INSERT INTO Media
                    (
                        ListingID,
                        Url,
                        MediaType,
                        IsPrimary,
                        DisplayOrder
                    )
                    VALUES ?
                    `,
                    [mediaValues]
                );
            }

            await connection.commit();

            return listingId;
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }

    static async getListings(filters = {}) {
        //public listings must be approved, paid, available, and not soft deleted before being shown.
        const conditions = [
            `pl.Status = 'Approved'`,
            `p.PaymentStatus = 'Paid'`,
            `pl.AvailabilityStatus = 'Available'`,
            `pl.IsDeleted = FALSE`
        ];

        //build SQL conditions dynamically based on filters
        const queryParams = [];

        const safeLimit = Number.isInteger(Number(filters.limit))
            ? Number(filters.limit)
            : 20;

        const safeOffset = Number.isInteger(Number(filters.offset))
            ? Number(filters.offset)
            : 0;
        
        //supports search by address
        if (filters.search && filters.search.trim()) {
            conditions.push(`LOWER(pl.Address) LIKE LOWER(?)`);
            queryParams.push(`%${filters.search.trim()}%`);
        }

        if (filters.minPrice !== null && filters.minPrice !== undefined) {
            conditions.push(`pl.Price >= ?`);
            queryParams.push(Number(filters.minPrice));
        }

        if (filters.maxPrice !== null && filters.maxPrice !== undefined) {
            conditions.push(`pl.Price <= ?`);
            queryParams.push(Number(filters.maxPrice));
        }

        if (filters.bedrooms !== null && filters.bedrooms !== undefined) {
            conditions.push(`pl.NumBedrooms >= ?`);
            queryParams.push(Number(filters.bedrooms));
        }

        if (filters.bathrooms !== null && filters.bathrooms !== undefined) {
            conditions.push(`pl.NumBathrooms >= ?`);
            queryParams.push(Number(filters.bathrooms));
        }

        if (filters.parkings !== null && filters.parkings !== undefined) {
            conditions.push(`pl.NumParkings >= ?`);
            queryParams.push(Number(filters.parkings));
        }

        if (filters.propertyType) {
            conditions.push(`pl.PropertyType = ?`);
            queryParams.push(filters.propertyType);
        }

        if (filters.amenities && filters.amenities.length > 0) {
            const amenityPlaceholders = filters.amenities
                .map(() => "?")
                .join(",");

            conditions.push(`
                pl.ListingID IN (
                    SELECT ListingID
                    FROM PropertyAmenity
                    WHERE AmenityID IN (${amenityPlaceholders})
                    GROUP BY ListingID
                    HAVING COUNT(DISTINCT AmenityID) = ?
                )
            `);

            queryParams.push(...filters.amenities.map(Number));
            queryParams.push(filters.amenities.length);
        }

        //orders featured listings first
        //applies pagination using limit and offset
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
                pl.AvailabilityStatus,
                pl.CreatedDate,

                lt.Name AS TierName,
                lt.Featured AS IsFeatured,

                p.PaymentID,
                p.PaymentStatus,

                m.Url AS PrimaryImage,

                COALESCE(amenityData.AmenityCount, 0) AS AmenityCount

            FROM PropertyListing pl

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            INNER JOIN Payment p
                ON pl.ListingID = p.ListingID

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

            WHERE ${conditions.join(" AND ")}

            ORDER BY
                lt.Featured DESC,
                pl.CreatedDate DESC

            LIMIT ${safeLimit}
            OFFSET ${safeOffset}
        `;

        const [rows] = await db.execute(query, queryParams);

        return rows;
    }

    static async getListingBase(listingId) {
        //fetches the public listing details together with seller, tier, payment, and optional agency information
        const query = `
            SELECT
                pl.ListingID,
                pl.Title,
                pl.Description,
                pl.Price,
                pl.Address,
                pl.Latitude,
                pl.Longitude,
                pl.NumBedrooms,
                pl.NumBathrooms,
                pl.NumParkings,
                pl.Status,
                pl.CreatedDate,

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
                agency.ContactInfo

            FROM PropertyListing pl

            INNER JOIN Seller s
                ON pl.SellerID = s.SellerID

            INNER JOIN User u
                ON s.UserID = u.UserID

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            INNER JOIN Payment p
                ON pl.ListingID = p.ListingID

            LEFT JOIN Agency agency
                ON pl.AgencyID = agency.AgencyID

            WHERE pl.ListingID = ?
            AND pl.Status = 'Approved'
            AND pl.IsDeleted = FALSE
            AND p.PaymentStatus = 'Paid'
            AND pl.AvailabilityStatus = 'Available'
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows[0] || null;
    }

    static async getListingMedia(listingId) {
        //fetches all media for a listing, ordering the primary image first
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
        //return the full amenity details linked to a listing
        const query = `
            SELECT
                a.AmenityID,
                a.Name,
                a.Description

            FROM PropertyAmenity pa

            INNER JOIN Amenity a
                ON pa.AmenityID = a.AmenityID

            WHERE pa.ListingID = ?
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows;
    }

    static async getListingToUpdate(listingId) {
        //retrieves ownership and status information needed before allowing listing changes
        const query = `
            SELECT
                pl.ListingID,
                pl.Status,
                pl.IsDeleted,
                s.SellerID,
                u.UserID

            FROM PropertyListing pl

            INNER JOIN Seller s
                ON pl.SellerID = s.SellerID

            INNER JOIN User u
                ON s.UserID = u.UserID

            WHERE pl.ListingID = ?
            AND pl.IsDeleted = FALSE
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows[0] || null;
    }

    static async updateFullListing(listingId, payload) {
        const connection = await db.getConnection();

        //uses a transaction because listing, amenities, and media can all be updated
        try {
            await connection.beginTransaction();

            //only allows specific listing fields to be updated
            const allowedFields = [
                "TierID",
                "Title",
                "Description",
                "Price",
                "Address",
                "PropertyType",
                "Latitude",
                "Longitude",
                "NumBedrooms",
                "NumBathrooms",
                "NumParkings",
                "AgencyID"
            ];

            const updates = [];
            const values = [];

            for (const field of allowedFields) {
                if (payload[field] !== undefined) {
                    updates.push(`${field} = ?`);
                    values.push(payload[field]);
                }
            }

            //sets the listing back to Pending and clears previous approval data
            updates.push(`Status = 'Pending'`);
            updates.push(`ApprovedBy = NULL`);
            updates.push(`ApprovedAt = NULL`);
            updates.push(`RejectionReason = NULL`);
            updates.push(`LastSubmittedAt = NOW()`);

            //increments resubmission count when applicable
            if (payload.IsResubmission) {
                updates.push(`ResubmissionCount = ResubmissionCount + 1`);
            }

            if (updates.length) {
                values.push(listingId);

                await connection.execute(
                    `
                    UPDATE PropertyListing
                    SET ${updates.join(", ")}
                    WHERE ListingID = ?
                    `,
                    values
                );
            }

            //replaces amenities if Amenities is included
            if (payload.Amenities !== undefined) {
                await connection.execute(
                    `
                    DELETE FROM PropertyAmenity
                    WHERE ListingID = ?
                    `,
                    [listingId]
                );

                if (payload.Amenities.length) {
                    const amenityValues = payload.Amenities.map((amenityId) => [
                        listingId,
                        amenityId
                    ]);

                    await connection.query(
                        `
                        INSERT INTO PropertyAmenity
                        (ListingID, AmenityID)
                        VALUES ?
                        `,
                        [amenityValues]
                    );
                }
            }

            //Replaces media if Media is included in the changes
            if (payload.Media !== undefined) {
                await connection.execute(
                    `
                    DELETE FROM Media
                    WHERE ListingID = ?
                    `,
                    [listingId]
                );

                if (payload.Media.length) {
                    const mediaValues = payload.Media.map((m, index) => [
                        listingId,
                        m.url,
                        m.type || "Image",
                        m.isPrimary ? 1 : 0,
                        m.displayOrder ?? index
                    ]);

                    await connection.query(
                        `
                        INSERT INTO Media
                        (
                            ListingID,
                            Url,
                            MediaType,
                            IsPrimary,
                            DisplayOrder
                        )
                        VALUES ?
                        `,
                        [mediaValues]
                    );
                }
            }

            await connection.commit();
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }

    static async deleteListing(listingId) {
        //soft deletes the listing and removes saved-property references without permanently deleting the listing record
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            //Soft deletes the listing
            await connection.execute(
                `
                UPDATE PropertyListing
                SET 
                    IsDeleted = TRUE,
                    DeletedAt = NOW()
                WHERE ListingID = ?
                `,
                [listingId]
            );

            //removes the listing from saved properties
            await connection.execute(
                `
                DELETE FROM SavedProperty
                WHERE ListingID = ?
                `,
                [listingId]
            );

            await connection.commit();
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }

    static async getListingsBySellerId(sellerId) {
        //fetches all listings belonging to a specific seller

        //includes listings regardless of public approval/payment status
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
                pl.AvailabilityStatus,
                pl.CreatedDate,
                pl.RejectionReason,

                lt.Name AS TierName,
                lt.Featured AS IsFeatured,

                m.Url AS PrimaryImage,

                COALESCE(amenityData.AmenityCount, 0) AS AmenityCount,

                p.PaymentID,
                p.Amount AS PaymentAmount,
                p.PaymentStatus,
                p.PaymentDate

            FROM PropertyListing pl

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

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

            LEFT JOIN Payment p
                ON pl.ListingID = p.ListingID

            WHERE pl.SellerID = ?
            AND pl.IsDeleted = FALSE

            ORDER BY pl.CreatedDate DESC
        `;

        const [rows] = await db.execute(query, [sellerId]);

        return rows;
    }

    static async getAmenities() {
        const query = `
            SELECT
                AmenityID,
                Name,
                Description
            FROM Amenity
            ORDER BY Name ASC
        `;

        const [rows] = await db.execute(query);

        return rows;
    }

    static async getAllAgencies() {
        const query = `
            SELECT
                AgencyID,
                Name,
                Description,
                ContactInfo
            FROM Agency
            ORDER BY Name ASC
        `;

        const [rows] = await db.execute(query);

        return rows;
    }

    static async linkSellerToAgency(sellerId, agencyId) {
        const query = `
            INSERT IGNORE INTO SellerAgency
            (SellerID, AgencyID)
            VALUES (?, ?)
        `;

        await db.execute(query, [sellerId, agencyId]);
    }

    static async getAgencyById(agencyId) {
        const query = `
            SELECT
                AgencyID,
                Name,
                Description,
                ContactInfo
            FROM Agency
            WHERE AgencyID = ?
        `;

        const [rows] = await db.execute(query, [agencyId]);

        return rows[0] || null;
    }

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

    static async getApprovedListingById(listingId) {
        const [rows] = await db.execute(
            `
            SELECT ListingID
            FROM PropertyListing
            WHERE ListingID = ?
            AND Status = 'Approved'
            AND IsDeleted = FALSE
            `,
            [listingId]
        );

        return rows[0] || null;
    }

    static async saveProperty(buyerId, listingId) {
        await db.execute(
            `
            INSERT IGNORE INTO SavedProperty
            (BuyerID, ListingID, DateSaved)
            VALUES (?, ?, NOW())
            `,
            [buyerId, listingId]
        );
    }

    static async unsaveProperty(buyerId, listingId) {
        const [result] = await db.execute(
            `
            DELETE FROM SavedProperty
            WHERE BuyerID = ?
            AND ListingID = ?
            `,
            [buyerId, listingId]
        );

        return result.affectedRows;
    }

    static async isPropertySaved(buyerId, listingId) {
        const [rows] = await db.execute(
            `
            SELECT BuyerID, ListingID
            FROM SavedProperty
            WHERE BuyerID = ?
            AND ListingID = ?
            `,
            [buyerId, listingId]
        );

        return rows.length > 0;
    }

    static async getSavedPropertiesByBuyerId(buyerId) {
        const query = `
            SELECT 
                pl.ListingID,
                pl.Title,
                pl.Description,
                pl.Price,
                pl.Address,
                pl.PropertyType,
                pl.NumBedrooms,
                pl.NumBathrooms,
                pl.NumParkings,
                pl.CreatedDate,

                sp.DateSaved,

                lt.Name AS TierName,
                lt.Featured AS IsFeatured,

                m.Url AS PrimaryImage

            FROM SavedProperty sp

            INNER JOIN PropertyListing pl
                ON sp.ListingID = pl.ListingID

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            LEFT JOIN Media m
                ON pl.ListingID = m.ListingID
                AND m.IsPrimary = TRUE

            WHERE sp.BuyerID = ?
            AND pl.Status = 'Approved'
            AND pl.IsDeleted = FALSE

            ORDER BY sp.DateSaved DESC
        `;

        const [rows] = await db.execute(query, [buyerId]);

        return rows;
    }

    static async getEditableListingBase(listingId) {
        //fetches listing data for editing, including records that may not be publicly visible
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
                pl.RejectionReason,
                pl.AgencyID,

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

                agency.Name AS AgencyName,
                agency.Description AS AgencyDescription,
                agency.ContactInfo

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

    static async updateAvailabilityStatus(listingId, sellerId, availabilityStatus) {
        const query = `
            UPDATE PropertyListing
            SET AvailabilityStatus = ?
            WHERE ListingID = ?
            AND SellerID = ?
            AND IsDeleted = FALSE
        `;

        const [result] = await db.execute(query, [
            availabilityStatus,
            listingId,
            sellerId
        ]);

        return result.affectedRows > 0;
    }

    static async softDeleteListing(listingId, sellerId) {
        //seller-specific soft delete that only affects listings owned by the logged-in seller
        const query = `
            UPDATE PropertyListing
            SET
                IsDeleted = TRUE,
                DeletedAt = NOW()
            WHERE ListingID = ?
            AND SellerID = ?
            AND IsDeleted = FALSE
        `;

        const [result] = await db.execute(query, [
            listingId,
            sellerId
        ]);

        return result.affectedRows > 0;
    }

    static async getListingsForComparison(listingIds) {
        const placeholders = listingIds.map(() => "?").join(",");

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
                pl.AvailabilityStatus,
                pl.CreatedDate,

                lt.Name AS TierName,
                lt.Featured AS IsFeatured,

                p.PaymentStatus,

                m.Url AS PrimaryImage

            FROM PropertyListing pl

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            INNER JOIN Payment p
                ON pl.ListingID = p.ListingID

            LEFT JOIN Media m
                ON pl.ListingID = m.ListingID
                AND m.IsPrimary = TRUE

            WHERE pl.ListingID IN (${placeholders})
            AND pl.Status = 'Approved'
            AND p.PaymentStatus = 'Paid'
            AND pl.AvailabilityStatus = 'Available'
            AND pl.IsDeleted = FALSE

            ORDER BY FIELD(pl.ListingID, ${placeholders})
        `;

        const [rows] = await db.execute(query, [
            ...listingIds,
            ...listingIds
        ]);

        return rows;
    }

    static async getSearchSuggestionCandidates(searchTerm) {
        const likeTerm = `%${searchTerm}%`;

        const query = `
            SELECT DISTINCT
                pl.Address
            FROM PropertyListing pl

            INNER JOIN Payment p
                ON pl.ListingID = p.ListingID

            WHERE pl.Status = 'Approved'
            AND p.PaymentStatus = 'Paid'
            AND pl.AvailabilityStatus = 'Available'
            AND pl.IsDeleted = FALSE
            AND LOWER(pl.Address) LIKE LOWER(?)

            ORDER BY pl.Address ASC
            LIMIT 30
        `;

        const [rows] = await db.execute(query, [likeTerm]);

        return rows;
    }
}

export default ListingRepository;
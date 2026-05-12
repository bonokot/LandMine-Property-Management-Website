import db from '../config/database.js';

class ListingRepository {

    static async createListing({ listing, amenities = [], media = [] }) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            // Creates a listing instance in the db table
            const [result] = await connection.execute(
                `INSERT INTO PropertyListing 
                (SellerID, TierID, Title, Description, Price, Address,
                 NumBedrooms, NumBathrooms, NumParkings, Status, AgencyID)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`,
                [
                    listing.SellerID,
                    listing.TierID,
                    listing.Title,
                    listing.Description,
                    listing.Price,
                    listing.Address,
                    listing.NumBedrooms,
                    listing.NumBathrooms,
                    listing.NumParkings,
                    listing.AgencyID || null
                ]
            );

            const listingId = result.insertId;

            // Maps selected amenities to the matching ones in Amenities table
            if (amenities.length) {
                const values = amenities.map(a => [listingId, a]);
                await connection.query(
                    `INSERT INTO PropertyAmenity (ListingID, AmenityID) VALUES ?`,
                    [values]
                );
            }

            // Uploads multiple media files for the given property
            if (media.length) {
                const values = media.map((m, i) => [
                    listingId,
                    m.url,
                    m.type || 'Image',
                    m.isPrimary || false,
                    m.displayOrder ?? i
                ]);

                await connection.query(
                    `INSERT INTO Media 
                    (ListingID, Url, MediaType, IsPrimary, DisplayOrder)
                    VALUES ?`,
                    [values]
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

    static async getListings(filters) {
        const conditions = [`pl.Status = 'Approved'`];
        const values = [];

        //checks and applies selected filters
        if (filters.minPrice) {
            conditions.push(`pl.Price >= ?`);
            values.push(filters.minPrice);
        }

        if (filters.maxPrice) {
            conditions.push(`pl.Price <= ?`);
            values.push(filters.maxPrice);
        }

        if (filters.bedrooms) {
            conditions.push(`pl.NumBedrooms = ?`);
            values.push(filters.bedrooms);
        }

        if (filters.bathrooms) {
            conditions.push(`pl.NumBathrooms = ?`);
            values.push(filters.bathrooms);
        }

        if (filters.parkings) {
            conditions.push(`pl.NumParkings = ?`);
            values.push(filters.parkings);
        }

        let havingClause = '';
        if (filters.amenities.length > 0) {
            havingClause = `
                HAVING COUNT(DISTINCT 
                    CASE WHEN a.AmenityID IN (${filters.amenities.map(() => '?').join(',')})
                    THEN a.AmenityID END
                ) = ?
            `;

            values.push(...filters.amenities, filters.amenities.length);
        }

        const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        
        // join statement to link relevant amenities and media to the property listings
        const query = `
            SELECT 
                pl.ListingID,
                pl.Title,
                pl.Price,
                pl.Address,
                pl.NumBedrooms,
                pl.NumBathrooms,
                pl.NumParkings,
                m.Url AS PrimaryImage,
                lt.Featured,
                
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'AmenityID', a.AmenityID,
                        'Name', a.Name
                    )
                ) AS Amenities

            FROM PropertyListing pl

            LEFT JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            LEFT JOIN Media m 
                ON pl.ListingID = m.ListingID AND m.IsPrimary = TRUE

            LEFT JOIN PropertyAmenity pa 
                ON pl.ListingID = pa.ListingID

            LEFT JOIN Amenity a 
                ON pa.AmenityID = a.AmenityID

            ${whereClause}

            GROUP BY pl.ListingID

            ${havingClause}

            ORDER BY lt.Featured DESC, pl.CreatedDate DESC

            LIMIT ? OFFSET ?
        `;

        values.push(filters.limit, filters.offset);

        const [rows] = await db.query(query, values);

        return rows;
    }

    static async getListingBase(listingId) {

        const query = `
            SELECT
                pl.ListingID,
                pl.Title,
                pl.Description,
                pl.Price,
                pl.Address,
                pl.NumBedrooms,
                pl.NumBathrooms,
                pl.NumParkings,
                pl.Status,
                pl.CreatedDate,

                -- Tier
                lt.TierID,
                lt.Name AS TierName,
                lt.Price AS TierPrice,
                lt.Duration,
                lt.Featured,

                -- Seller
                s.SellerID,
                u.FirstName,
                u.Surname,
                u.Email,
                u.PhoneNumber,

                -- Agency
                a.AgencyID,
                a.Name AS AgencyName,
                a.Description AS AgencyDescription,
                a.ContactInfo

            FROM PropertyListing pl

            INNER JOIN Seller s
                ON pl.SellerID = s.SellerID

            INNER JOIN User u
                ON s.UserID = u.UserID

            INNER JOIN ListingTier lt
                ON pl.TierID = lt.TierID

            LEFT JOIN Agency a
                ON pl.AgencyID = a.AgencyID

            WHERE pl.ListingID = ?
            AND pl.Status = 'Approved'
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

            FROM PropertyMedia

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
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows;
    }

    static async getListingToUpdate(listingId) {

        const query = `
            SELECT
                pl.ListingID,
                pl.Status,
                s.SellerID,
                u.UserID

            FROM PropertyListing pl

            INNER JOIN Seller s
                ON pl.SellerID = s.SellerID

            INNER JOIN User u
                ON s.UserID = u.UserID

            WHERE pl.ListingID = ?
        `;

        const [rows] = await db.execute(query, [listingId]);

        return rows[0] || null;
    }

    static async updateFullListing(listingId, payload) {

        const connection = await db.getConnection();

        try {

            await connection.beginTransaction();

            //Update the base listing
            const allowedFields = [
                'Title',
                'Description',
                'Price',
                'Address',
                'NumBedrooms',
                'NumBathrooms',
                'NumParkings',
                'TierID',
                'AgencyID'
            ];

            const updates = [];
            const values = [];

            for (const field of allowedFields) {

                if (payload[field] !== undefined) {
                    updates.push(`${field} = ?`);
                    values.push(payload[field]);
                }
            }

            //Reset the listing status after editing
            updates.push(`Status = 'Pending'`);

            if (updates.length > 0) {

                values.push(listingId);

                await connection.execute(
                    `
                    UPDATE PropertyListing
                    SET ${updates.join(', ')}
                    WHERE ListingID = ?
                    `,
                    values
                );
            }

            //Replace existing amenities with the updates amenities
            if (payload.Amenities) {

                //Remove old amenities
                await connection.execute(
                    `
                    DELETE FROM PropertyAmenity
                    WHERE ListingID = ?
                    `,
                    [listingId]
                );

                //Insert new amenities
                if (payload.Amenities.length) {

                    const amenityValues =
                        payload.Amenities.map(aid => [
                            listingId,
                            aid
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

            //Replace current media with updated media
            if (payload.Media) {

                //Remove old media
                await connection.execute(
                    `
                    DELETE FROM PropertyMedia
                    WHERE ListingID = ?
                    `,
                    [listingId]
                );

                //Insert new media
                if (payload.Media.length) {

                    const mediaValues =
                        payload.Media.map((m, i) => [
                            listingId,
                            m.url,
                            m.type || 'Image',
                            m.isPrimary || false,
                            m.displayOrder ?? i
                        ]);

                    await connection.query(
                        `
                        INSERT INTO PropertyMedia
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

            //commit the changes to the database
            await connection.commit();

        } catch (err) {

            await connection.rollback();
            throw err;

        } finally {

            connection.release();
        }
    }

    static async deleteListing(listingId) {

        const connection = await db.getConnection();

        try {

            await connection.beginTransaction();

            //set the listing as being deleted
            await connection.execute(
                `
                UPDATE PropertyListing
                SET 
                    IsDeleted = TRUE,
                    DeletedAt = NOW(),
                    Status = 'Deleted'
                WHERE ListingID = ?
                `,
                [listingId]
            );

            //delete relationships
            await connection.execute(
                `
                DELETE FROM PropertyAmenity
                WHERE ListingID = ?
                `,
                [listingId]
            );

            await connection.execute(
                `
                DELETE FROM SavedProperty
                WHERE ListingID = ?
                `,
                [listingId]
            );

            await connection.execute(
                `
                DELETE FROM PropertyMedia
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
}

export default ListingRepository;
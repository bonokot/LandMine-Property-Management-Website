import db from '../config/database.js';

class UserRepository {

    static async registerUser(user) {
        //uses a database transaction because registration affects more than one table.
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            //query to insert(register) a user into the database
            const [result] = await connection.execute(
                `INSERT INTO User 
                (FirstName, Surname, Email, PasswordHash, PhoneNumber, UserType)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    user.FirstName,
                    user.Surname,
                    user.Email,
                    user.PasswordHash,
                    user.PhoneNumber,
                    user.UserType
                ]
            );

            const userId = result.insertId;

            //insert the new user into a role-specific table
            switch (user.UserType) {
                case 'Buyer':
                    await connection.execute(
                        `INSERT INTO Buyer (UserID) VALUES (?)`,
                        [userId]
                    );
                    break;

                case 'Seller':
                    await connection.execute(
                        `INSERT INTO Seller (UserID) VALUES (?)`,
                        [userId]
                    );
                    break;

                case 'Admin':
                    await connection.execute(
                        `INSERT INTO Admin (UserID) VALUES (?)`,
                        [userId]
                    );
                    break;

                default:
                    throw new Error('Invalid user type');
            }

            await connection.commit();
            return userId;

        } catch (err) {
            //rollback the database commit should an error occur
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }

    static async findUserByEmail(email) {
        //returns the user with the matching email
        const [rows] = await db.execute(
            `SELECT * FROM User WHERE Email = ?`,
            [email]
        );
        return rows[0];
    }

    static async findUserById(id) {
        //returns user with the matching user ID
        const [rows] = await db.execute(
            `SELECT * FROM User WHERE UserID = ?`,
            [id]
        );
        return rows[0];
    }

    static async updateUserInfo(id, updates) {
        //stops passwords from being hashed outside of the controller class
        if ('PasswordHash' in updates && !updates.PasswordHash.startsWith('$2b$')) {
        throw new Error("Password must be hashed before updating");
    }
        const fields = [];
        const values = [];

        for (let key in updates) {
            fields.push(`${key} = ?`);
            values.push(updates[key]);
        }

        values.push(id);

        return db.execute(
            `UPDATE User SET ${fields.join(', ')} WHERE UserID = ?`,
            values
        );
    }

    static async deleteUser(id) {
        //deletes the user with the specified ID from the database
        return db.execute(
            `DELETE FROM User WHERE UserID = ?`,
            [id]
        );
    }

    //converts the general UserID into the matching BuyerID, SellerID, or AdminID.
    static async getRoleSpecificId(userId, userType) {
        let query = "";

        if (userType === "Buyer") {
            query = `
                SELECT BuyerID AS RoleID
                FROM Buyer
                WHERE UserID = ?
            `;
        } else if (userType === "Seller") {
            query = `
                SELECT SellerID AS RoleID
                FROM Seller
                WHERE UserID = ?
            `;
        } else if (userType === "Admin") {
            query = `
                SELECT AdminID AS RoleID
                FROM Admin
                WHERE UserID = ?
            `;
        } else {
            return null;
        }

        const [rows] = await db.execute(query, [userId]);

        return rows[0]?.RoleID || null;
    }
}

export default UserRepository;
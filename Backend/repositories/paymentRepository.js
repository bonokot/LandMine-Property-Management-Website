import db from '../config/database.js';

class PaymentRepository {

    static async getPaymentById(paymentId) {
        const query = `
            SELECT
                p.PaymentID,
                p.PaymentStatus,
                p.SellerID,

                s.UserID

            FROM Payment p

            INNER JOIN Seller s
                ON p.SellerID = s.SellerID

            WHERE p.PaymentID = ?
        `;

        const [rows] = await db.execute(
            query,
            [paymentId]
        );

        return rows[0] || null;
    }

    static async updatePaymentStatus(paymentId, status) {
        const query = `
            UPDATE Payment
            SET PaymentStatus = ?
            WHERE PaymentID = ?
        `;

        await db.execute(query, [
            status,
            paymentId
        ]);
    }
}

export default PaymentRepository;
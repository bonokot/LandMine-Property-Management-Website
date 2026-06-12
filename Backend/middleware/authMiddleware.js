import jwt from 'jsonwebtoken';

const JWT_SECRET = "your_secret_key";

function authMiddleware(req, res, next) {
    const token = req.headers['authorization'];

    if (!token) return res.status(401).json({ message: "No token" });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(403).json({ message: "Invalid token." });
    }
}

export default authMiddleware;
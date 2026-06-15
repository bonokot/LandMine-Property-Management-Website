import jwt from "jsonwebtoken";

const JWT_SECRET = "your_secret_key";

function authMiddleware(req, res, next) {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
        return res.status(401).json({
            message: "No token provided."
        });
    }

    const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        req.user = {
            userId: decoded.userId || decoded.UserID,
            userType: decoded.role || decoded.Role,
            roleId: decoded.roleId || decoded.RoleID
        };

        next();
    } catch (err) {
        res.status(403).json({
            message: "Invalid token."
        });
    }
}

export default authMiddleware;
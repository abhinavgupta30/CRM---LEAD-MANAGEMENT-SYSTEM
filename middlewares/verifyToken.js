const jwt = require("jsonwebtoken");
const config = require("../configs/auth.config");
const User = require("../models/user.model");
const constants = require("../utils/constants");

/**
 * Verifies the JWT token sent in the "x-access-token" or "Authorization" header.
 * On success attaches req.userId and req.userType (after lookup) for downstream use.
 */
const verifyToken = (req, res, next) => {
    let token = req.headers["x-access-token"] || req.headers["authorization"];

    if (!token) {
        return res.status(403).send({ message: "No token provided!" });
    }

    // Support "Bearer <token>" format
    if (token.startsWith("Bearer ")) {
        token = token.slice(7, token.length);
    }

    jwt.verify(token, config.secret, (err, decoded) => {
        if (err) {
            return res.status(401).send({ message: "Unauthorized! Invalid or expired token." });
        }
        req.userId = decoded.id; // this is the userId (string) we signed
        next();
    });
};

/**
 * Must be used AFTER verifyToken. Checks that the authenticated user has ADMIN type.
 */
const isAdmin = async (req, res, next) => {
    try {
        const user = await User.findOne({ userId: req.userId });

        if (!user) {
            return res.status(404).send({ message: "User not found." });
        }

        if (user.userType !== constants.userTypes.admin) {
            return res.status(403).send({ message: "Require Admin Role!" });
        }

        req.userType = user.userType;
        next();
    } catch (err) {
        return res.status(500).send({ message: "Internal Server Error while verifying admin role." });
    }
};

module.exports = {
    verifyToken,
    isAdmin
};

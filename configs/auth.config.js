module.exports = {
    secret: process.env.JWT_SECRET || "Abhinav Gupta extreme secret",
    expiresIn: process.env.JWT_EXPIRES_IN || 86400 // seconds (24h)
};

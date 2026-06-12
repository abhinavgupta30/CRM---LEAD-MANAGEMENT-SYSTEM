const User = require("../models/user.model");
const constants = require("../utils/constants");

const validateUserRequestBody = async (req, res, next) => {

    if (!req.body.name) {
        return res.status(400).send({ message: "Name field is missing" });
    }

    if (!req.body.password) {
        return res.status(400).send({ message: "Password field is missing" });
    }

    if (req.body.password.length < 7) {
        return res.status(400).send({ message: "Password must be at least 7 characters long" });
    }

    if (!req.body.userId) {
        return res.status(400).send({ message: "UserId field is missing" });
    }

    if (!req.body.email) {
        return res.status(400).send({ message: "Email field is missing" });
    }

    try {
        const user = await User.findOne({ userId: req.body.userId });

        if (user) {
            return res.status(400).send({ message: "UserId already exists" });
        }

        const existingEmail = await User.findOne({ email: req.body.email.toLowerCase() });

        if (existingEmail) {
            return res.status(400).send({ message: "Email already exists" });
        }

        const possibleUserTypes = [
            constants.userTypes.customer,
            constants.userTypes.engineer,
            constants.userTypes.admin
        ];

        if (req.body.userType && !possibleUserTypes.includes(req.body.userType)) {
            return res.status(400).send({ message: "Invalid user type" });
        }

        next();
    } catch (err) {
        return res.status(500).send({ message: "Internal Server Error while validating user." });
    }
};

module.exports = {
    validateUserReqBody: validateUserRequestBody
};

/**
 * This is a controller file for supporting user related APIs
 */

const objectConverter = require("../utils/objectConverter");
const User = require("../models/user.model");

/**
 * Controller to fetch all the users details (Admin only)
 */
exports.findAll = async (req, res) => {
    try {
        const users = await User.find();

        return res.status(200).send(
            objectConverter.userResponse(users)
        );

    } catch (err) {
        console.log("Error while fetching users", err);

        return res.status(500).send({
            message: "Internal Server Error"
        });
    }
};

/**
 * Controller to fetch the currently authenticated user's profile
 */
exports.getMe = async (req, res) => {
    try {
        const user = await User.findOne({ userId: req.userId });

        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }

        return res.status(200).send({
            name: user.name,
            userId: user.userId,
            email: user.email,
            userType: user.userType,
            userStatus: user.userStatus,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        });
    } catch (err) {
        console.log("Error while fetching profile", err);
        return res.status(500).send({ message: "Internal Server Error" });
    }
};

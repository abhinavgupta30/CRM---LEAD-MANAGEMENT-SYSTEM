const bcrypt = require("bcryptjs");
const User = require("../models/user.model");
const constants = require("../utils/constants");
const jwt = require("jsonwebtoken");
const config = require("../configs/auth.config");

/**
 * Logic for signup
 */
exports.signup = async (req, res) => {

    let userStatus;

    if (!req.body.userType || req.body.userType === constants.userTypes.customer) {
        userStatus = constants.UserStatuses.approved;
    } else {
        userStatus = constants.UserStatuses.pending;
    }

    const userObj = {
        name: req.body.name,
        userId: req.body.userId,
        email: req.body.email.toLowerCase(),
        userType: req.body.userType || constants.userTypes.customer,
        password: bcrypt.hashSync(req.body.password, 8),
        userStatus: userStatus
    };

    try {

        const userCreated = await User.create(userObj);

        const postRes = {
            name: userCreated.name,
            userId: userCreated.userId,
            email: userCreated.email,
            userType: userCreated.userType,
            userStatus: userCreated.userStatus,
            createdAt: userCreated.createdAt,
            updatedAt: userCreated.updatedAt
        };

        return res.status(201).send(postRes);

    } catch (err) {

        if (err.name === "ValidationError") {
            return res.status(400).send({ message: err.message });
        }

        if (err.code === 11000) {
            return res.status(400).send({ message: "UserId or Email already exists" });
        }

        console.log("Error while creating user", err);

        return res.status(500).send({
            message: "Some internal error while creating the user"
        });
    }
};


/**
 * Controller for the sign in flow
 */
exports.signin = async (req, res) => {
    try {
        if (!req.body.userId || !req.body.password) {
            return res.status(400).send({ message: "userId and password are required" });
        }

        const user = await User.findOne({ userId: req.body.userId });

        if (user == null) {
            return res.status(400).send({
                message: `User Id passed : ${req.body.userId} is not correct`
            });
        }

        if (user.userStatus !== constants.UserStatuses.approved) {
            return res.status(400).send({
                message: `Can't allow the login as the user status is not approved : Current status : ${user.userStatus}`
            });
        }

        const passwordIsValid = bcrypt.compareSync(req.body.password, user.password);
        if (!passwordIsValid) {
            return res.status(401).send({
                accessToken: null,
                message: "Invalid Password"
            });
        }

        const token = jwt.sign({ id: user.userId }, config.secret, {
            expiresIn: Number(config.expiresIn)
        });

        return res.status(200).send({
            name: user.name,
            userId: user.userId,
            email: user.email,
            userType: user.userType,
            userStatus: user.userStatus,
            accessToken: token
        });
    } catch (err) {
        console.log("Error while signing in", err);
        return res.status(500).send({ message: "Internal Server Error while signing in" });
    }
};

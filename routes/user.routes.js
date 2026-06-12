const express = require("express");
const route = express.Router();
const userController = require("../controllers/user.controller");
const { verifyToken, isAdmin } = require("../middlewares/verifyToken");

// Get currently logged-in user's profile
route.get("/users/me", verifyToken, userController.getMe);

// Admin-only: list all users
route.get("/users", [verifyToken, isAdmin], userController.findAll);

module.exports = route;

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

require("dotenv").config();

const User = require("./models/user.model");
const constants = require("./utils/constants");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

console.log("MongoDB URI:", process.env.MONGODB_URI);

/**
 * Connect to MongoDB and seed default admin user
 */
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected Successfully");

        const user = await User.findOne({ userId: "admin" });

        if (!user) {
            console.log("Admin is not present, creating default admin...");

            const admin = await User.create({
                name: "Abhinav Gupta",
                userId: "admin",
                email: "abhiguptaa41@gmail.com",
                userType: constants.userTypes.admin,
                userStatus: constants.UserStatuses.approved,
                password: bcrypt.hashSync("Welcome1", 8)
            });

            console.log("Admin created:", admin.userId);
        } else {
            console.log("Admin user is already present!");
        }
    } catch (err) {
        console.error("MongoDB Connection Error:", err.message);
    }
};

connectDB();

/**
 * Routes
 */
const auth_route = require("./routes/auth.routes");
const user_route = require("./routes/user.routes");
const lead_route = require("./routes/lead.routes");

app.use("/crm/api/v1", auth_route);
app.use("/crm/api/v1", user_route);
app.use("/crm/api/v1", lead_route);

/**
 * Test / Root Routes
 */
app.get("/", (req, res) => {
    res.send("CRM API is running");
});

/**
 * 404 handler
 */
app.use((req, res) => {
    res.status(404).send({ message: "Route not found" });
});

/**
 * Global error handler
 */
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).send({ message: "Internal Server Error" });
});

/**
 * Start Server
 */
const PORT = process.env.PORT || 7777;

app.listen(PORT, () => {
    console.log(`Server running on port : ${PORT}`);
});

module.exports = app;

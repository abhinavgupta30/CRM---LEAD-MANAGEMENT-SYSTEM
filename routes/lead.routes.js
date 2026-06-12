const express = require("express");
const route = express.Router();
const leadController = require("../controllers/lead.controller");
const { verifyToken } = require("../middlewares/verifyToken");
const {
    validateLeadCreateBody,
    validateLeadUpdateBody,
    validateNoteBody
} = require("../middlewares/verifyLeadReqBody");

// All lead routes require a valid JWT
route.use(verifyToken);

// Dashboard / stats and follow-ups (must be before /:id routes)
route.get("/leads/stats", leadController.getStats);
route.get("/leads/follow-ups", leadController.getFollowUps);

// Core CRUD
route.post("/leads", validateLeadCreateBody, leadController.create);
route.get("/leads", leadController.findAll);
route.get("/leads/:id", leadController.findOne);
route.put("/leads/:id", validateLeadUpdateBody, leadController.update);
route.delete("/leads/:id", leadController.delete);

// Status management
route.patch("/leads/:id/status", leadController.updateStatus);

// Notes
route.post("/leads/:id/notes", validateNoteBody, leadController.addNote);

module.exports = route;

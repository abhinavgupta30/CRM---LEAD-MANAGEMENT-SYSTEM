const mongoose = require("mongoose");
const constants = require("../utils/constants");

const noteSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true,
        trim: true
    },
    createdBy: {
        type: String, // userId of the person who added the note
        required: true
    }
}, { timestamps: true });

const leadSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"]
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    company: {
        type: String,
        trim: true,
        default: ""
    },
    source: {
        type: String,
        trim: true,
        default: ""
    },
    status: {
        type: String,
        enum: Object.values(constants.LeadStatuses),
        default: constants.LeadStatuses.new
    },
    assignedTo: {
        type: String, // userId of assigned user
        default: null
    },
    followUpDate: {
        type: Date,
        default: null
    },
    notes: [noteSchema],
    createdBy: {
        type: String, // userId of creator
        required: true
    }
}, { timestamps: true });

// Indexes for search, filter, sort, pagination performance
leadSchema.index({ name: "text", email: "text", company: "text" });
leadSchema.index({ status: 1 });
leadSchema.index({ createdAt: -1 });
leadSchema.index({ assignedTo: 1 });

module.exports = mongoose.model("Lead", leadSchema);

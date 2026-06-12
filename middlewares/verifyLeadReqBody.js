const constants = require("../utils/constants");

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/**
 * Validates body for creating a new lead.
 */
const validateLeadCreateBody = (req, res, next) => {
    const { name, email, phone, status } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).send({ message: "Lead 'name' is required" });
    }

    if (!email || !EMAIL_REGEX.test(email)) {
        return res.status(400).send({ message: "A valid 'email' is required" });
    }

    if (!phone || !phone.trim()) {
        return res.status(400).send({ message: "Lead 'phone' is required" });
    }

    if (status && !Object.values(constants.LeadStatuses).includes(status)) {
        return res.status(400).send({
            message: `Invalid 'status'. Must be one of: ${Object.values(constants.LeadStatuses).join(", ")}`
        });
    }

    next();
};

/**
 * Validates body for updating a lead (all fields optional, but if present must be valid).
 */
const validateLeadUpdateBody = (req, res, next) => {
    const { email, status } = req.body;

    if (email !== undefined && !EMAIL_REGEX.test(email)) {
        return res.status(400).send({ message: "Invalid 'email' format" });
    }

    if (status !== undefined && !Object.values(constants.LeadStatuses).includes(status)) {
        return res.status(400).send({
            message: `Invalid 'status'. Must be one of: ${Object.values(constants.LeadStatuses).join(", ")}`
        });
    }

    next();
};

/**
 * Validates body for adding a note to a lead.
 */
const validateNoteBody = (req, res, next) => {
    if (!req.body.text || !req.body.text.trim()) {
        return res.status(400).send({ message: "Note 'text' is required" });
    }
    next();
};

module.exports = {
    validateLeadCreateBody,
    validateLeadUpdateBody,
    validateNoteBody
};

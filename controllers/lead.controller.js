const Lead = require("../models/lead.model");
const constants = require("../utils/constants");

/**
 * Create a new lead
 */
exports.create = async (req, res) => {
    try {
        const leadObj = {
            name: req.body.name,
            email: req.body.email,
            phone: req.body.phone,
            company: req.body.company || "",
            source: req.body.source || "",
            status: req.body.status || constants.LeadStatuses.new,
            assignedTo: req.body.assignedTo || null,
            followUpDate: req.body.followUpDate || null,
            createdBy: req.userId
        };

        const lead = await Lead.create(leadObj);
        return res.status(201).send(lead);
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).send({ message: err.message });
        }
        console.log("Error while creating lead", err);
        return res.status(500).send({ message: "Internal Server Error while creating lead" });
    }
};

/**
 * Get all leads with search, filter, sort, and pagination
 * Query params:
 *  - page (default 1)
 *  - limit (default 10)
 *  - search (matches name, email, company, phone)
 *  - status (filter by lead status)
 *  - assignedTo (filter by assigned userId)
 *  - sortBy (field name, default createdAt)
 *  - order ("asc" | "desc", default "desc")
 */
exports.findAll = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit) || 10, 1);
        const skip = (page - 1) * limit;

        const filter = {};

        if (req.query.status) {
            if (!Object.values(constants.LeadStatuses).includes(req.query.status)) {
                return res.status(400).send({ message: "Invalid 'status' filter value" });
            }
            filter.status = req.query.status;
        }

        if (req.query.assignedTo) {
            filter.assignedTo = req.query.assignedTo;
        }

        if (req.query.search) {
            const regex = new RegExp(req.query.search, "i");
            filter.$or = [
                { name: regex },
                { email: regex },
                { company: regex },
                { phone: regex }
            ];
        }

        const allowedSortFields = ["createdAt", "updatedAt", "name", "status", "followUpDate"];
        let sortBy = req.query.sortBy;
        if (!allowedSortFields.includes(sortBy)) {
            sortBy = "createdAt";
        }
        const order = req.query.order === "asc" ? 1 : -1;

        const sort = { [sortBy]: order };

        const [leads, total] = await Promise.all([
            Lead.find(filter).sort(sort).skip(skip).limit(limit),
            Lead.countDocuments(filter)
        ]);

        return res.status(200).send({
            data: leads,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        console.log("Error while fetching leads", err);
        return res.status(500).send({ message: "Internal Server Error while fetching leads" });
    }
};

/**
 * Get a single lead by id
 */
exports.findOne = async (req, res) => {
    try {
        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).send({ message: `Lead not found with id ${req.params.id}` });
        }

        return res.status(200).send(lead);
    } catch (err) {
        if (err.kind === "ObjectId" || err.name === "CastError") {
            return res.status(400).send({ message: `Invalid lead id: ${req.params.id}` });
        }
        console.log("Error while fetching lead", err);
        return res.status(500).send({ message: "Internal Server Error while fetching lead" });
    }
};

/**
 * Update a lead (general fields, status, follow-up, assignment)
 */
exports.update = async (req, res) => {
    try {
        const allowedFields = [
            "name", "email", "phone", "company", "source",
            "status", "assignedTo", "followUpDate"
        ];

        const updates = {};
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).send({ message: "No valid fields provided to update" });
        }

        const lead = await Lead.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!lead) {
            return res.status(404).send({ message: `Lead not found with id ${req.params.id}` });
        }

        return res.status(200).send(lead);
    } catch (err) {
        if (err.kind === "ObjectId" || err.name === "CastError") {
            return res.status(400).send({ message: `Invalid lead id: ${req.params.id}` });
        }
        if (err.name === "ValidationError") {
            return res.status(400).send({ message: err.message });
        }
        console.log("Error while updating lead", err);
        return res.status(500).send({ message: "Internal Server Error while updating lead" });
    }
};

/**
 * Delete a lead
 */
exports.delete = async (req, res) => {
    try {
        const lead = await Lead.findByIdAndDelete(req.params.id);

        if (!lead) {
            return res.status(404).send({ message: `Lead not found with id ${req.params.id}` });
        }

        return res.status(200).send({ message: "Lead deleted successfully", lead });
    } catch (err) {
        if (err.kind === "ObjectId" || err.name === "CastError") {
            return res.status(400).send({ message: `Invalid lead id: ${req.params.id}` });
        }
        console.log("Error while deleting lead", err);
        return res.status(500).send({ message: "Internal Server Error while deleting lead" });
    }
};

/**
 * Add a note to a lead
 */
exports.addNote = async (req, res) => {
    try {
        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).send({ message: `Lead not found with id ${req.params.id}` });
        }

        lead.notes.push({
            text: req.body.text,
            createdBy: req.userId
        });

        await lead.save();

        return res.status(201).send(lead);
    } catch (err) {
        if (err.kind === "ObjectId" || err.name === "CastError") {
            return res.status(400).send({ message: `Invalid lead id: ${req.params.id}` });
        }
        console.log("Error while adding note", err);
        return res.status(500).send({ message: "Internal Server Error while adding note" });
    }
};

/**
 * Update lead status only (convenience endpoint)
 */
exports.updateStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!status || !Object.values(constants.LeadStatuses).includes(status)) {
            return res.status(400).send({
                message: `Invalid 'status'. Must be one of: ${Object.values(constants.LeadStatuses).join(", ")}`
            });
        }

        const lead = await Lead.findByIdAndUpdate(
            req.params.id,
            { $set: { status } },
            { new: true, runValidators: true }
        );

        if (!lead) {
            return res.status(404).send({ message: `Lead not found with id ${req.params.id}` });
        }

        return res.status(200).send(lead);
    } catch (err) {
        if (err.kind === "ObjectId" || err.name === "CastError") {
            return res.status(400).send({ message: `Invalid lead id: ${req.params.id}` });
        }
        console.log("Error while updating lead status", err);
        return res.status(500).send({ message: "Internal Server Error while updating status" });
    }
};

/**
 * Get leads that have a follow-up date due today or earlier (and not yet converted/lost)
 */
exports.getFollowUps = async (req, res) => {
    try {
        const now = new Date();

        const leads = await Lead.find({
            followUpDate: { $ne: null, $lte: now },
            status: { $nin: [constants.LeadStatuses.converted, constants.LeadStatuses.lost] }
        }).sort({ followUpDate: 1 });

        return res.status(200).send(leads);
    } catch (err) {
        console.log("Error while fetching follow-ups", err);
        return res.status(500).send({ message: "Internal Server Error while fetching follow-ups" });
    }
};

/**
 * Dashboard stats - counts by status
 */
exports.getStats = async (req, res) => {
    try {
        const counts = await Lead.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);

        const stats = {};
        Object.values(constants.LeadStatuses).forEach((status) => {
            stats[status] = 0;
        });

        counts.forEach((c) => {
            stats[c._id] = c.count;
        });

        const total = await Lead.countDocuments();

        return res.status(200).send({ total, byStatus: stats });
    } catch (err) {
        console.log("Error while fetching stats", err);
        return res.status(500).send({ message: "Internal Server Error while fetching stats" });
    }
};

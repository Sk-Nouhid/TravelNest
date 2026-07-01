const PlaceRequest = require("../models/PlaceRequest");
const Place = require("../models/Place");

// User: Submit a new place request
const submitPlaceRequest = async (req, res) => {
  try {
    const { title, description, location, country, images, category } = req.body;

    const request = await PlaceRequest.create({
      title,
      description,
      location,
      country,
      images,
      category,
      submittedBy: req.user.id,
    });

    res.status(201).json({
      message: "Place request submitted. It will be visible after admin approval.",
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// User: Get their own submitted requests
const getMyRequests = async (req, res) => {
  try {
    const requests = await PlaceRequest.find({ submittedBy: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Get all pending requests
const getAllRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const requests = await PlaceRequest.find(filter)
      .populate("submittedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Approve a request (optionally with modifications)
const approveRequest = async (req, res) => {
  try {
    const request = await PlaceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "pending") {
      return res.status(400).json({ message: "Request has already been processed" });
    }

    // Admin can modify fields before approving
    const {
      title = request.title,
      description = request.description,
      location = request.location,
      country = request.country,
      images = request.images,
      category = request.category,
      adminNote = "",
    } = req.body;

    // Create the actual Place from this request
    const place = await Place.create({
      title,
      description,
      location,
      country,
      images,
      category,
      createdBy: request.submittedBy,
    });

    // Mark request as approved
    request.status = "approved";
    request.adminNote = adminNote;
    // Persist any admin edits back to the request for record
    request.title = title;
    request.description = description;
    request.location = location;
    request.country = country;
    request.images = images;
    request.category = category;
    await request.save();

    res.status(200).json({
      message: "Request approved and place published",
      place,
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Reject a request
const rejectRequest = async (req, res) => {
  try {
    const request = await PlaceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "pending") {
      return res.status(400).json({ message: "Request has already been processed" });
    }

    const { adminNote = "" } = req.body;

    request.status = "rejected";
    request.adminNote = adminNote;
    await request.save();

    res.status(200).json({
      message: "Request rejected",
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Modify a pending request (edit without approving yet)
const modifyRequest = async (req, res) => {
  try {
    const request = await PlaceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "pending") {
      return res.status(400).json({ message: "Only pending requests can be modified" });
    }

    const allowedFields = ["title", "description", "location", "country", "images", "category", "adminNote"];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        request[field] = req.body[field];
      }
    });

    await request.save();

    res.status(200).json({
      message: "Request updated",
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitPlaceRequest,
  getMyRequests,
  getAllRequests,
  approveRequest,
  rejectRequest,
  modifyRequest,
};

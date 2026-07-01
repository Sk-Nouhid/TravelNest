const Place = require("../models/Place");

// Get All Places (only approved/published places)
const getAllPlaces = async (req, res) => {
  try {
    const { category, search } = req.query;

    let filter = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } },
      ];
    }

    const places = await Place.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Place
const getPlaceById = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id).populate("createdBy", "name email");

    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    res.status(200).json(place);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a Place (admin or original submitter)
const updatePlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);

    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    const isOwner = place.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to update this place" });
    }

    const updatedPlace = await Place.findByIdAndUpdate(req.params.id, req.body, { new: true });

    res.status(200).json({
      message: "Place updated successfully",
      place: updatedPlace,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a Place (admin or original submitter)
const deletePlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);

    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    const isOwner = place.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this place" });
    }

    await Place.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Place deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllPlaces,
  getPlaceById,
  updatePlace,
  deletePlace,
};

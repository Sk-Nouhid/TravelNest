const express = require("express");
const router = express.Router();

const placeController = require("../controllers/placeController");
const { protect } = require("../middleware/authMiddleware");

// Public routes
router.get("/", placeController.getAllPlaces);
router.get("/:id", placeController.getPlaceById);

// Private routes (login required)
router.put("/:id", protect, placeController.updatePlace);
router.delete("/:id", protect, placeController.deletePlace);

module.exports = router;

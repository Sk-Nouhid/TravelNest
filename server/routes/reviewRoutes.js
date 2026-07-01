const express = require("express");
const router = express.Router();

const { addReview, getReviewsByPlace, deleteReview } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

// Public route
router.get("/:placeId", getReviewsByPlace);

// Private routes
router.post("/:placeId", protect, addReview);
router.delete("/:id", protect, deleteReview);

module.exports = router;
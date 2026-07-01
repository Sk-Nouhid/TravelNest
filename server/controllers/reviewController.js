const Review = require("../models/Review");
const Place = require("../models/Place");

// Add a Review
const addReview = async (req, res) => {
  try {
    const { comment, rating } = req.body;
    const placeId = req.params.placeId;

    const place = await Place.findById(placeId);
    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    const alreadyReviewed = await Review.findOne({
      user: req.user.id,
      place: placeId,
    });
    if (alreadyReviewed) {
      return res.status(400).json({ message: "You already reviewed this place" });
    }

    const review = await Review.create({
      comment,
      rating,
      user: req.user.id,
      place: placeId,
    });

    const allReviews = await Review.find({ place: placeId });
    const avgRating =
      allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length;

    await Place.findByIdAndUpdate(placeId, { averageRating: avgRating });

    res.status(201).json({
      message: "Review added successfully",
      review,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Reviews for a Place
const getReviewsByPlace = async (req, res) => {
  try {
    const reviews = await Review.find({ place: req.params.placeId })
      .populate("user", "name profilePic")
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a Review
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this review" });
    }

    await Review.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Review deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addReview, getReviewsByPlace, deleteReview };

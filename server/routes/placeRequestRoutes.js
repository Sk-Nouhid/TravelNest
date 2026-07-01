const express = require("express");
const router = express.Router();

const {
  submitPlaceRequest,
  getMyRequests,
  getAllRequests,
  approveRequest,
  rejectRequest,
  modifyRequest,
} = require("../controllers/placeRequestController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// User routes
router.post("/", protect, submitPlaceRequest);
router.get("/my", protect, getMyRequests);

// Admin routes
router.get("/", protect, adminOnly, getAllRequests);
router.put("/:id/approve", protect, adminOnly, approveRequest);
router.put("/:id/reject", protect, adminOnly, rejectRequest);
router.put("/:id/modify", protect, adminOnly, modifyRequest);

module.exports = router;

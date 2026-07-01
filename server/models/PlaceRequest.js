const mongoose = require("mongoose");

const placeRequestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    country: { type: String, required: true },
    images: { type: [String], default: [] },
    category: {
      type: String,
      enum: ["Beach", "Mountain", "City", "Forest", "Desert", "Historical"],
      default: "City",
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    adminNote: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PlaceRequest", placeRequestSchema);

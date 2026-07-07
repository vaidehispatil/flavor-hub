// backend/models/Recipe.js
const mongoose = require("mongoose");

// One review = one user’s rating + comment
const reviewSchema = new mongoose.Schema({
  userName: {
    type: String,
    default: "Anonymous",
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Main recipe schema
const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    ingredients: { type: String, default: "" },
    instructions: { type: String, default: "" },
    image: { type: String, default: "" },
    category: { type: String, default: "Veg" }, // Veg / Non-Veg
    tags: { type: [String], default: [] },      // Popular / Latest / Recommended etc.
    likes: { type: Number, default: 0 },

    // ⭐ This is the important part:
    reviews: {
      type: [reviewSchema],
      default: [],
    },
  },
  {
    timestamps: true, // createdAt / updatedAt on recipes
  }
);

module.exports = mongoose.model("Recipe", recipeSchema);
// backend/routes/recipeRoutes.js
const express = require("express");
const Recipe = require("../models/Recipe");

const router = express.Router();

// GET all recipes
router.get("/", async (req, res) => {
  try {
    const recipes = await Recipe.find().sort({ createdAt: -1 });
    res.json(recipes);
  } catch (err) {
    console.error("Get recipes error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET single recipe
router.get("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    res.json(recipe);
  } catch (err) {
    console.error("Get recipe error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// CREATE recipe
router.post("/", async (req, res) => {
  try {
    const data = req.body;
    const recipe = await Recipe.create(data);
    res.json({ message: "Recipe created", recipe });
  } catch (err) {
    console.error("Create recipe error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE recipe
router.put("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    res.json({ message: "Recipe updated", recipe });
  } catch (err) {
    console.error("Update recipe error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE recipe
router.delete("/:id", async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    res.json({ message: "Recipe deleted" });
  } catch (err) {
    console.error("Delete recipe error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// LIKE recipe (optional)
router.post("/:id/like", async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    recipe.likes = (recipe.likes || 0) + 1;
    await recipe.save();
    res.json({ message: "Liked", likes: recipe.likes });
  } catch (err) {
    console.error("Like recipe error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ADD REVIEW
router.post("/:id/reviews", async (req, res) => {
  try {
    const { userName, rating, comment } = req.body;

    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });

    recipe.reviews.push({
      userName: userName || "Anonymous",
      rating: Number(rating) || 5,
      comment: comment || "",
      createdAt: new Date(),
    });

    await recipe.save();

    res.json({ message: "Review added", recipe });
  } catch (err) {
    console.error("Add review error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
// ====== ELEMENTS ======
const recipeContainer    = document.getElementById("singleRecipeContainer");
const reviewsListEl      = document.getElementById("reviewsList");
const ratingSummaryEl    = document.getElementById("ratingSummary");
const reviewForm         = document.getElementById("reviewForm");
const reviewNameInput    = document.getElementById("reviewName");
const reviewRatingInput  = document.getElementById("reviewRating");
const reviewCommentInput = document.getElementById("reviewComment");
const detailBackground   = document.getElementById("detailBackground");

// ====== URL PARAM ( ?id=... ) ======
const params   = new URLSearchParams(window.location.search);
const recipeId = params.get("id");

let currentRecipe = null;

// ====== LOAD ONE RECIPE ======
async function loadRecipe() {
  console.log("Loading recipe, id =", recipeId);

  if (!recipeId) {
    recipeContainer.innerHTML = "<p>Recipe not found.</p>";
    return;
  }

  try {
    const res = await fetch(`http://localhost:5000/api/recipes/${recipeId}`);
    console.log("GET /api/recipes/:id status =", res.status);

    if (!res.ok) {
      throw new Error("Failed to load recipe");
    }

    const recipe = await res.json();
    console.log("Loaded recipe:", recipe);

    currentRecipe = recipe;
    renderRecipe(recipe);
    renderReviews(recipe);
  } catch (err) {
    console.error("Load recipe error:", err);
    recipeContainer.innerHTML = "<p>Error loading recipe.</p>";
  }
}

// ====== RENDER MAIN RECIPE CARD ======
function renderRecipe(recipe) {
  const img = recipe.image
    ? recipe.image
    : "https://via.placeholder.com/400x250?text=Recipe";

  recipeContainer.innerHTML = `
    <div class="focus-card">
      <div>
        <img src="${img}" alt="${recipe.title}" />
      </div>
      <div>
        <h1 class="focus-title">${recipe.title}</h1>
        <p class="focus-meta">
          Category: ${recipe.category || "Veg"}
        </p>

        <h3 class="focus-section-title">Ingredients</h3>
        <p class="focus-text">${(recipe.ingredients || "")
          .replace(/\n/g, "<br>")}</p>

        <h3 class="focus-section-title">Instructions</h3>
        <p class="focus-text">${(recipe.instructions || "")
          .replace(/\n/g, "<br>")}</p>
      </div>
    </div>
  `;

  const focusCard = recipeContainer.querySelector(".focus-card");
  if (focusCard) {
    focusCard.addEventListener("click", (e) => e.stopPropagation());
  }
}

// ====== RENDER REVIEWS + SUMMARY ======
function renderReviews(recipe) {
  const reviews = recipe.reviews || [];
  console.log("Rendering reviews:", reviews);

  // Summary
  if (ratingSummaryEl) {
    if (!reviews.length) {
      ratingSummaryEl.innerHTML = "<span>No ratings yet</span>";
    } else {
      const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
      const avg = (total / reviews.length).toFixed(1);
      const stars = "★".repeat(Math.round(avg));

      ratingSummaryEl.innerHTML = `
        <span>${stars}</span>
        <span>${avg}/5 • ${reviews.length} review(s)</span>
      `;
    }
  }

  if (!reviewsListEl) return;

  if (!reviews.length) {
    reviewsListEl.innerHTML =
      '<p class="no-reviews">No reviews yet. Be the first to share your experience!</p>';
    return;
  }

  reviewsListEl.innerHTML = "";
  reviews.forEach((rev) => {
    const div = document.createElement("div");
    div.className = "review-card";

    const rating = rev.rating || 0;
    const stars = "★".repeat(rating) + "☆".repeat(5 - rating);

    div.innerHTML = `
      <div class="review-header-line">
        <span class="review-name">${rev.userName || "Anonymous"}</span>
        <span class="review-date">
          ${rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ""}
        </span>
      </div>
      <div class="review-stars">${stars}</div>
      <div class="review-comment">${rev.comment || ""}</div>
    `;
    reviewsListEl.appendChild(div);
  });
}

// ====== SUBMIT REVIEW ======
if (reviewForm) {
  console.log("Review form found, attaching submit handler");

  reviewForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    console.log("Review form submitted");

    if (!recipeId) {
      alert("Recipe not found.");
      return;
    }

    const storedName = localStorage.getItem("flavorhub_name") || "";
    const userName =
      (reviewNameInput && reviewNameInput.value.trim()) ||
      storedName ||
      "Anonymous";

    const rating = reviewRatingInput
      ? parseInt(reviewRatingInput.value, 10)
      : NaN;

    const comment = reviewCommentInput
      ? reviewCommentInput.value.trim()
      : "";

    if (!rating || rating < 1 || rating > 5) {
      alert("Please select a rating between 1 and 5 stars.");
      return;
    }

    if (!comment) {
      alert("Please write a short comment.");
      return;
    }

    const payload = { userName, rating, comment };
    console.log("Submitting review payload:", payload);

    try {
      const res = await fetch(
        `http://localhost:5000/api/recipes/${recipeId}/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      console.log("POST /api/recipes/:id/reviews status =", res.status);

      if (!res.ok) {
        const text = await res.text();
        console.error("Review submit failed, body:", text);
        alert("Could not submit review. Please try again.");
        return;
      }

      const json = await res.json();
      console.log("Review submit response JSON:", json);

      // updated recipe comes back as { message, recipe }
      currentRecipe = json.recipe || json;
      renderReviews(currentRecipe);

      if (reviewForm) reviewForm.reset();

      alert("Thank you! Your review has been submitted ✅");
    } catch (err) {
      console.error("Review submit error:", err);
      alert("There was a problem submitting your review. Please try again.");
    }
  });
} else {
  console.warn("No reviewForm element found on page.");
}

// ====== CLOSE ON BACKGROUND CLICK ======
if (detailBackground) {
  detailBackground.addEventListener("click", () => {
    window.location.href = "index.html";
  });
}

// ====== INIT ======
loadRecipe();
// ===== AUTH HELPER =====
function getAuthToken() {
  return localStorage.getItem("flavorhub_token");
}

// ---------- ELEMENTS ----------
const recipesDiv = document.getElementById("recipes");
const searchInput = document.getElementById("searchInput");

const toggleAddFormBtn = document.getElementById("toggleAddFormBtn");
const heroAddBtn = document.getElementById("heroAddBtn");
const addRecipeForm = document.getElementById("addRecipeForm");
const addSection = document.getElementById("addSection");

const titleInput = document.getElementById("titleInput");
const ingredientsInput = document.getElementById("ingredientsInput");
const instructionsInput = document.getElementById("instructionsInput");
const imageInput = document.getElementById("imageInput");
const categoryInput = document.getElementById("categoryInput");
const tagInput = document.getElementById("tagInput");

const userBar = document.getElementById("userBar");
const themeToggle = document.getElementById("themeToggle");

// nav links
const homeNav = document.getElementById("homeNav");
const recipesNav = document.getElementById("recipesNav");
const logoHome = document.getElementById("logoHome");

// categories dropdown
const navCategories = document.getElementById("navCategories");
const categoryDropdown = document.getElementById("categoryDropdown");

// settings
const settingsBtn = document.getElementById("settingsBtn");
const settingsOverlay = document.getElementById("settingsOverlay");
const closeSettings = document.getElementById("closeSettings");
const settingsTabs = document.querySelectorAll(".settings-tab");
const settingsPages = document.querySelectorAll(".settings-page");
const settingsProfile = document.getElementById("settingsProfile");
const settingsFavorites = document.getElementById("settingsFavorites");
const settingsReviews = document.getElementById("settingsReviews");

// tag chips
const tagChips = document.querySelectorAll(".chip-tag");

// recipe modal on home
const recipeModalOverlay = document.getElementById("recipeModalOverlay");
const recipeModalCard = document.getElementById("recipeModalCard");

// ---------- THEME (light / dark) ----------
function applyTheme(theme) {
  if (theme === "light") {
    document.body.classList.add("light-theme");
  } else {
    document.body.classList.remove("light-theme");
  }
  if (themeToggle) {
    themeToggle.textContent = theme === "light" ? "☀️ Light" : "🌙 Dark";
  }
}

let currentTheme = localStorage.getItem("flavorhub_theme") || "dark";
applyTheme(currentTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light" : "dark";
    localStorage.setItem("flavorhub_theme", currentTheme);
    applyTheme(currentTheme);
    renderSettingsProfile(); // update text in settings
  });
}

// ---------- AUTH INFO ----------
const token = localStorage.getItem("flavorhub_token");
const userName = localStorage.getItem("flavorhub_name");
const userEmail = localStorage.getItem("flavorhub_email");

// ---------- FAVORITES ----------
let favorites = [];
try {
  favorites = JSON.parse(localStorage.getItem("flavorhub_favorites") || "[]");
} catch (e) {
  favorites = [];
}

function saveFavorites() {
  localStorage.setItem("flavorhub_favorites", JSON.stringify(favorites));
}

function isFavorite(id) {
  return favorites.includes(id);
}

// Keep all recipes in memory
let allRecipes = [];

// filters state
let currentCategoryFilter = "All"; // All / Veg / Non-Veg
let currentTagFilter = "All";      // All / Popular / Latest / Recommended
let currentSearch = "";

// ---------- USER BAR ----------
function renderUserBar() {
  const tokenNow = localStorage.getItem("flavorhub_token");
  const nameNow = localStorage.getItem("flavorhub_name");

  if (tokenNow && nameNow) {
    userBar.innerHTML = `
      <div class="user-bar">
        <span>Hi, ${nameNow}</span>
        <button id="logoutBtn">Logout</button>
      </div>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("flavorhub_token");
      localStorage.removeItem("flavorhub_name");
      localStorage.removeItem("flavorhub_email");
      window.location.href = "index.html";
    });

    if (addSection) addSection.classList.remove("hidden");
    if (addRecipeForm) addRecipeForm.classList.add("hidden");
  } else {
    userBar.innerHTML = `
      <div class="user-bar">
        <a href="auth.html">Login</a>
      </div>
    `;
    if (addSection) addSection.classList.add("hidden");
    if (addRecipeForm) addRecipeForm.classList.add("hidden");
  }
}

// ---------- LOAD RECIPES ----------
async function loadRecipes() {
  try {
    const res = await fetch("http://localhost:5000/api/recipes");
    const recipes = await res.json();
    allRecipes = Array.isArray(recipes) ? recipes : [];
    applyFilters();
  } catch (err) {
    console.error(err);
    recipesDiv.innerHTML = `<p class="empty-state">Error loading recipes</p>`;
  }
}

// clamp helper
function clampText(text, maxChars = 90) {
  if (!text) return "";
  return text.length > maxChars ? text.slice(0, maxChars) + "…" : text;
}

// ---------- FILTERING ----------
function applyFilters() {
  let filtered = allRecipes.slice();

  // category filter
  if (currentCategoryFilter !== "All") {
    filtered = filtered.filter(
      (r) => (r.category || "Veg") === currentCategoryFilter
    );
  }

  // tag filter
  if (currentTagFilter !== "All") {
    filtered = filtered.filter((r) => {
      const tags = r.tags || [];
      return Array.isArray(tags) ? tags.includes(currentTagFilter) : false;
    });
  }

  // search filter
  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    filtered = filtered.filter((r) => {
      return (
        (r.title && r.title.toLowerCase().includes(q)) ||
        (r.ingredients && r.ingredients.toLowerCase().includes(q)) ||
        (r.instructions && r.instructions.toLowerCase().includes(q))
      );
    });
  }

  renderRecipes(filtered);
}

// ---------- RECIPE MODAL ----------
function openRecipeModal(recipe) {
  if (!recipeModalOverlay || !recipeModalCard) {
    // fallback: open separate page if modal div missing
    window.location.href = `recipe.html?id=${recipe._id}`;
    return;
  }

  const img = recipe.image
    ? recipe.image
    : "https://via.placeholder.com/500x300?text=Recipe";

  recipeModalCard.innerHTML = `
    <div class="focus-card">
      <div>
        <img src="${img}" alt="${recipe.title}" />
      </div>
      <div>
        <h1 class="focus-title">${recipe.title}</h1>
        <div class="focus-meta">
          <span>${recipe.category || "Veg"}</span> ·
          <span>${(recipe.tags || []).join(", ")}</span>
        </div>

        <h4 class="focus-section-title">Ingredients</h4>
        <p class="focus-text">${recipe.ingredients}</p>

        <h4 class="focus-section-title">Instructions</h4>
        <p class="focus-text">${recipe.instructions}</p>

        <div class="recipe-modal-close">
          <button id="closeRecipeModalBtn">Close</button>
          <button id="fullPageBtn">Open reviews page</button>
        </div>
      </div>
    </div>
  `;

  recipeModalOverlay.classList.remove("hidden");

  const closeBtn = document.getElementById("closeRecipeModalBtn");
  const fullPageBtn = document.getElementById("fullPageBtn");

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      recipeModalOverlay.classList.add("hidden");
    });
  }

  if (fullPageBtn) {
    fullPageBtn.addEventListener("click", () => {
      window.location.href = `recipe.html?id=${recipe._id}`;
    });
  }
}

if (recipeModalOverlay) {
  recipeModalOverlay.addEventListener("click", (e) => {
    if (e.target === recipeModalOverlay) {
      recipeModalOverlay.classList.add("hidden");
    }
  });
}

// ---------- RENDER RECIPES ----------
function renderRecipes(recipes) {
  recipesDiv.innerHTML = "";

  if (!recipes || recipes.length === 0) {
    recipesDiv.innerHTML = `<p class="empty-state">No recipes found</p>`;
    return;
  }

  // "Popular" feeling: more likes + more reviews first
  recipes = recipes.slice().sort((a, b) => {
    const scoreA = (a.likes || 0) + (a.reviews ? a.reviews.length : 0);
    const scoreB = (b.likes || 0) + (b.reviews ? b.reviews.length : 0);
    return scoreB - scoreA;
  });

  recipes.forEach((recipe) => {
    const div = document.createElement("div");
    div.className = "card clickable-card";

    const img = recipe.image
      ? recipe.image
      : "https://via.placeholder.com/400x250?text=Recipe";

    const liked = isFavorite(recipe._id);

    div.innerHTML = `
      <div class="card-image-wrapper">
        <img src="${img}" alt="${recipe.title}" />
        <button class="heart-btn">${liked ? "♥" : "♡"}</button>
      </div>

      <h3>${recipe.title}</h3>
      <p class="preview-text">
        <strong>Ingredients:</strong> ${clampText(recipe.ingredients, 80)}
      </p>
      <p class="preview-text">
        <strong>Instructions:</strong> ${clampText(recipe.instructions, 80)}
      </p>

      <div class="card-meta">
        <span>${recipe.category || "Veg"}</span>
        <span>${(recipe.tags || []).join(", ")}</span>
      </div>

      <div class="card-actions">
        <button class="view-btn more-link">More</button>
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;

    // whole card click -> open modal (with auth check)
    div.addEventListener("click", () => {
      const t = getAuthToken();
      if (!t) {
        alert("Please login or register to view the full recipe.");
        window.location.href = "auth.html";
        return;
      }
      openRecipeModal(recipe);
    });

    const viewBtn = div.querySelector(".view-btn");
    const editBtn = div.querySelector(".edit-btn");
    const deleteBtn = div.querySelector(".delete-btn");
    const heartBtn = div.querySelector(".heart-btn");

    // VIEW button
    viewBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const t = getAuthToken();
      if (!t) {
        alert("Please login or register to view the full recipe.");
        window.location.href = "auth.html";
        return;
      }
      openRecipeModal(recipe);
    });

    // DELETE button
    deleteBtn.addEventListener("click", async (e) => {
      e.stopPropagation();

      const ok = confirm(`Delete recipe "${recipe.title}"?`);
      if (!ok) return;

      try {
        const res = await fetch(
          `http://localhost:5000/api/recipes/${recipe._id}`,
          { method: "DELETE" }
        );
        const data = await res.json();
        alert(data.message || "Deleted");
        await loadRecipes();
      } catch (err) {
        console.error(err);
        alert("Error deleting recipe");
      }
    });

    // EDIT button (prompt)
    editBtn.addEventListener("click", async (e) => {
      e.stopPropagation();

      const newTitle = prompt("Edit title:", recipe.title);
      if (newTitle === null) return;

      const newIngredients = prompt("Edit ingredients:", recipe.ingredients);
      if (newIngredients === null) return;

      const newInstructions = prompt("Edit instructions:", recipe.instructions);
      if (newInstructions === null) return;

      const newImage = prompt(
        "Edit image URL (optional):",
        recipe.image || ""
      );
      if (newImage === null) return;

      const updated = {
        title: newTitle,
        ingredients: newIngredients,
        instructions: newInstructions,
        image: newImage,
        category: recipe.category || "Veg",
        tags: recipe.tags || [],
      };

      try {
        const res = await fetch(
          `http://localhost:5000/api/recipes/${recipe._id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updated),
          }
        );
        const data = await res.json();
        alert(data.message || "Updated");
        await loadRecipes();
      } catch (err) {
        console.error(err);
        alert("Error updating recipe");
      }
    });

    // HEART button
    heartBtn.addEventListener("click", async (e) => {
      e.stopPropagation();

      const id = recipe._id;

      if (isFavorite(id)) {
        favorites = favorites.filter((favId) => favId !== id);
        heartBtn.textContent = "♡";
      } else {
        favorites.push(id);
        heartBtn.textContent = "♥";

        try {
          await fetch(`http://localhost:5000/api/recipes/${id}/like`, {
            method: "POST",
          });
        } catch (err) {
          console.error("Like error (optional):", err);
        }
      }

      saveFavorites();
      renderSettingsFavorites(); // update favourites tab
    });

    recipesDiv.appendChild(div);
  });
}

// ---------- SEARCH ----------
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    currentSearch = e.target.value.trim().toLowerCase();
    applyFilters();
  });
}

// ---------- ADD NEW RECIPE ----------
function openAddSection() {
  const t = getAuthToken();
  if (!t) {
    alert("Please login or register to add a recipe.");
    window.location.href = "auth.html";
    return;
  }

  if (addSection) addSection.classList.remove("hidden");

  if (addRecipeForm) {
    const isHidden = addRecipeForm.classList.toggle("hidden");
    if (isHidden) {
      addSection.classList.remove("active");
    } else {
      addSection.classList.add("active");
    }
  }
}

if (toggleAddFormBtn && addRecipeForm) {
  toggleAddFormBtn.addEventListener("click", (e) => {
    e.preventDefault();
    openAddSection();
  });
}

if (heroAddBtn && addRecipeForm) {
  heroAddBtn.addEventListener("click", (e) => {
    e.preventDefault();
    openAddSection();
    setTimeout(() => {
      addSection.scrollIntoView({ behavior: "smooth" });
    }, 50);
  });
}

if (addRecipeForm) {
  addRecipeForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const recipeData = {
      title: titleInput.value,
      ingredients: ingredientsInput.value,
      instructions: instructionsInput.value,
      image: imageInput.value,
      category: categoryInput ? categoryInput.value : "Veg",
      tags: tagInput ? [tagInput.value] : ["Popular"],
    };

    try {
      const res = await fetch("http://localhost:5000/api/recipes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(recipeData),
      });

      const data = await res.json();
      alert(data.message || "Recipe added");

      addRecipeForm.reset();
      addRecipeForm.classList.add("hidden");
      addSection.classList.remove("active");
      await loadRecipes();
    } catch (err) {
      console.error(err);
      alert("Error adding recipe");
    }
  });
}

// ---------- NAV LINKS ----------
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

if (homeNav) {
  homeNav.addEventListener("click", (e) => {
    e.preventDefault();
    scrollToTop();
  });
}
if (logoHome) {
  logoHome.addEventListener("click", () => {
    scrollToTop();
  });
}

if (recipesNav) {
  recipesNav.addEventListener("click", (e) => {
    e.preventDefault();
    const sec = document.getElementById("recipesSection");
    if (sec) {
      sec.scrollIntoView({ behavior: "smooth" });
    }
  });
}

// ---------- CATEGORY DROPDOWN ----------
if (navCategories && categoryDropdown) {
  navCategories.addEventListener("click", (e) => {
    if (e.target.closest(".nav-dropdown")) return;
    categoryDropdown.classList.toggle("open");
  });

  const options = categoryDropdown.querySelectorAll(".dropdown-item");
  options.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      currentCategoryFilter = btn.dataset.category || "All";
      categoryDropdown.classList.remove("open");
      applyFilters();
    });
  });

  document.addEventListener("click", (e) => {
    if (
      !categoryDropdown.contains(e.target) &&
      !navCategories.contains(e.target)
    ) {
      categoryDropdown.classList.remove("open");
    }
  });
}

// ---------- TAG CHIPS ----------
tagChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    tagChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    currentTagFilter = chip.dataset.tag || "All";
    applyFilters();
  });
});

// ---------- SETTINGS PANEL ----------
function renderSettingsProfile() {
  if (!settingsProfile) return;

  const name = localStorage.getItem("flavorhub_name") || "-";
  const email = localStorage.getItem("flavorhub_email") || "-";
  const themeLabel = currentTheme === "light" ? "Light" : "Dark";

  settingsProfile.innerHTML = `
    <p><strong>Name:</strong> ${name}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Theme:</strong> ${themeLabel}</p>
    <button id="settingsThemeBtn" class="nav-icon-btn">Switch theme</button>
    <button id="settingsLogoutBtn" class="nav-icon-btn">Logout</button>
  `;

  const themeBtn = document.getElementById("settingsThemeBtn");
  const logoutBtn = document.getElementById("settingsLogoutBtn");

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      currentTheme = currentTheme === "dark" ? "light" : "dark";
      localStorage.setItem("flavorhub_theme", currentTheme);
      applyTheme(currentTheme);
      renderSettingsProfile();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("flavorhub_token");
      localStorage.removeItem("flavorhub_name");
      localStorage.removeItem("flavorhub_email");
      window.location.href = "index.html";
    });
  }
}

function renderSettingsFavorites() {
  if (!settingsFavorites) return;

  settingsFavorites.innerHTML = "";
  const favRecipes = allRecipes.filter((r) => favorites.includes(r._id));

  if (!favRecipes.length) {
    settingsFavorites.innerHTML =
      "<p>No favourites yet. Tap the heart on a recipe.</p>";
    return;
  }

  const ul = document.createElement("ul");
  favRecipes.forEach((r) => {
    const li = document.createElement("li");
    li.textContent = r.title;
    ul.appendChild(li);
  });
  settingsFavorites.appendChild(ul);
}

function renderSettingsReviews() {
  if (!settingsReviews) return;

  settingsReviews.innerHTML = "";
  const myName = localStorage.getItem("flavorhub_name") || "";

  if (!myName) {
    settingsReviews.innerHTML =
      "<p>Login with a name to track your reviews.</p>";
    return;
  }

  const collected = [];
  allRecipes.forEach((recipe) => {
    (recipe.reviews || []).forEach((rev) => {
      if (rev.userName === myName) {
        collected.push({ recipeTitle: recipe.title, ...rev });
      }
    });
  });

  if (!collected.length) {
    settingsReviews.innerHTML = "<p>No reviews yet.</p>";
    return;
  }

  const list = document.createElement("div");
  collected.forEach((rev) => {
    const card = document.createElement("div");
    card.className = "review-card";
    card.innerHTML = `
      <div class="review-header-line">
        <span class="review-name">${rev.recipeTitle}</span>
        <span class="review-stars">${"★".repeat(
          rev.rating
        )}${"☆".repeat(5 - rev.rating)}</span>
      </div>
      <div class="review-comment">${rev.comment}</div>
    `;
    list.appendChild(card);
  });
  settingsReviews.appendChild(list);
}

function openSettingsPanel() {
  const t = getAuthToken();
  if (!t) {
    alert("Please login to see your settings.");
    window.location.href = "auth.html";
    return;
  }

  renderSettingsProfile();
  renderSettingsFavorites();
  renderSettingsReviews();

  if (settingsOverlay) {
    settingsOverlay.classList.remove("hidden");
  }
}

function closeSettingsPanel() {
  if (settingsOverlay) {
    settingsOverlay.classList.add("hidden");
  }
}

if (settingsBtn) {
  settingsBtn.addEventListener("click", openSettingsPanel);
}
if (closeSettings) {
  closeSettings.addEventListener("click", closeSettingsPanel);
}
if (settingsOverlay) {
  settingsOverlay.addEventListener("click", (e) => {
    if (e.target === settingsOverlay) {
      closeSettingsPanel();
    }
  });
}

// Settings tabs switching
settingsTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const tabName = tab.dataset.tab;
    settingsTabs.forEach((t) => t.classList.remove("active"));
    settingsPages.forEach((p) => p.classList.remove("active"));

    tab.classList.add("active");
    const page = document.getElementById(
      "settings" + tabName.charAt(0).toUpperCase() + tabName.slice(1)
    );
    if (page) page.classList.add("active");
  });
});

// ---------- INIT ----------
renderUserBar();
loadRecipes();
// ===== CONFIG =====
const API_BASE = "http://localhost:5000/api/auth";

// ===== ELEMENTS =====
const authForm = document.getElementById("authForm");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const authTitle = document.getElementById("authTitle");
const authMessage = document.getElementById("authMessage");

const nameRow = document.getElementById("nameRow");
const nameInput = document.getElementById("nameInput");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const authSubmitBtn = document.getElementById("authSubmitBtn");

let mode = "login"; // "login" or "register"

// ===== HELPERS =====
function showMessage(msg, isError = false) {
  if (!authMessage) return;
  authMessage.textContent = msg || "";
  authMessage.style.color = isError ? "red" : "green";
}

function setMode(newMode) {
  mode = newMode;

  if (mode === "login") {
    loginTab.classList.add("active");
    registerTab.classList.remove("active");
    authTitle.textContent = "Login to FlavorHub";
    authSubmitBtn.textContent = "Login";
    nameRow.classList.add("hidden"); // hide name field
    showMessage("");
  } else {
    registerTab.classList.add("active");
    loginTab.classList.remove("active");
    authTitle.textContent = "Register for FlavorHub";
    authSubmitBtn.textContent = "Register";
    nameRow.classList.remove("hidden"); // show name field
    showMessage("");
  }

  // Clear form fields
  if (authForm) authForm.reset();
}

// ===== TAB EVENTS =====
if (loginTab) {
  loginTab.addEventListener("click", () => setMode("login"));
}
if (registerTab) {
  registerTab.addEventListener("click", () => setMode("register"));
}

// ===== FORM SUBMIT =====
if (authForm) {
  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    showMessage("");

    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      showMessage("Please fill in all required fields.", true);
      alert("Please fill in all required fields.");
      return;
    }

    if (mode === "register") {
      if (!name) {
        showMessage("Please enter your name.", true);
        alert("Please enter your name.");
        return;
      }
      if (password.length < 6) {
        showMessage("Password must be at least 6 characters.", true);
        alert("Password must be at least 6 characters.");
        return;
      }
      await handleRegister({ name, email, password });
    } else {
      await handleLogin({ email, password });
    }
  });
}

// ===== REGISTER =====
async function handleRegister({ name, email, password }) {
  try {
    const res = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data.message || "Registration failed.";
      showMessage(msg, true);
      alert(msg);
      return;
    }

    // ✅ Success
    showMessage("Registration successful! You can now log in.");
    alert("Registration successful! You can now log in 🙂");

    // Switch to login mode
    setMode("login");
  } catch (err) {
    console.error("Register error:", err);
    showMessage("Something went wrong. Please try again.", true);
    alert("Something went wrong while registering.");
  }
}

// ===== LOGIN =====
async function handleLogin({ email, password }) {
  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok || !data.token) {
      const msg = data.message || "Login failed.";
      showMessage(msg, true);
      alert(msg);
      return;
    }

    // ✅ Save auth data
    localStorage.setItem("flavorhub_token", data.token);
    if (data.name) {
      localStorage.setItem("flavorhub_name", data.name);
    }
    if (data.email) {
      localStorage.setItem("flavorhub_email", data.email);
    } else {
      localStorage.setItem("flavorhub_email", email);
    }

    showMessage("Login successful! Redirecting...");
    alert("Login successful! Welcome back to FlavorHub ✨");

    setTimeout(() => {
      window.location.href = "index.html";
    }, 500);
  } catch (err) {
    console.error("Login error:", err);
    showMessage("Something went wrong. Please try again.", true);
    alert("Something went wrong while logging in.");
  }
}

// set default mode
setMode("login");
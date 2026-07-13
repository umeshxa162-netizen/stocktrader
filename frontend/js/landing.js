// js/landing.js
// -----------------------------------------------------------------------
// Handles: hero "market pulse" bubble cluster, opening/closing the auth
// modal, switching between Login/Sign up, submitting the normal
// email+password form, and wiring up "Login with Google".
// -----------------------------------------------------------------------

// Same-origin API base. When you run `npm start` in /backend, it serves
// this exact frontend folder too, so relative paths like "/login" work.
const API_BASE = "";

// Put your real Google OAuth Client ID here (from Google Cloud Console).
// The button still works visually without one, but Google's popup will
// only complete real sign-in once a valid Client ID is set here AND in
// backend/.env (see GOOGLE_CLIENT_ID in .env.example).
const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

// -------------------------------------------------------------------
// 1. HERO BUBBLE CLUSTER (signature visual — Nifty-50 style pulses)
// -------------------------------------------------------------------
const HERO_STOCKS = [
  { name: "TCS", trend: "bull", change: "+1.8%" },
  { name: "RELIANCE", trend: "bull", change: "+2.3%" },
  { name: "INFY", trend: "bear", change: "-0.6%" },
  { name: "HDFC", trend: "bull", change: "+0.4%" },
  { name: "ITC", trend: "bear", change: "-1.2%" },
  { name: "TATAMTR", trend: "bull", change: "+3.1%" }
];

function renderHeroBubbles() {
  const wrap = document.getElementById("pulseWrap");
  if (!wrap) return;

  const cx = 50, cy = 50, radius = 38; // percentages relative to wrap
  HERO_STOCKS.forEach((s, i) => {
    const angle = (i / HERO_STOCKS.length) * Math.PI * 2 - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    const size = 78 + (i % 3) * 14;

    const el = document.createElement("div");
    el.className = `bubble ${s.trend}`;
    el.style.width = size + "px";
    el.style.height = size + "px";
    el.style.left = `calc(${x}% - ${size / 2}px)`;
    el.style.top = `calc(${y}% - ${size / 2}px)`;
    el.style.animationDelay = `${i * 0.3}s`;
    el.innerHTML = `<span class="b-name">${s.name}</span><span class="b-change">${s.change}</span>`;
    wrap.appendChild(el);
  });

  // Center "index" bubble
  const center = document.createElement("div");
  center.className = "bubble bull";
  center.style.width = "110px";
  center.style.height = "110px";
  center.style.left = "calc(50% - 55px)";
  center.style.top = "calc(50% - 55px)";
  center.innerHTML = `<span class="b-name" style="font-size:15px;">NIFTY50</span><span class="b-change">+1.4%</span>`;
  wrap.appendChild(center);
}
renderHeroBubbles();

// -------------------------------------------------------------------
// 2. AUTH MODAL open / close / switch mode
// -------------------------------------------------------------------
const authModal = document.getElementById("authModal");
const modalTitle = document.getElementById("modalTitle");
const modalSub = document.getElementById("modalSub");
const switchPrompt = document.getElementById("switchPrompt");
const switchModeBtn = document.getElementById("switchModeBtn");
const nameField = document.getElementById("nameField");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const formError = document.getElementById("formError");

let mode = "login"; // "login" | "signup"

function openModal(initialMode) {
  mode = initialMode;
  updateModeUI();
  authModal.classList.add("open");
}
function closeModal() {
  authModal.classList.remove("open");
  formError.classList.remove("show");
}
function updateModeUI() {
  if (mode === "login") {
    modalTitle.textContent = "Welcome back";
    modalSub.textContent = "Log in to keep growing your wealth.";
    nameField.classList.add("hidden");
    authSubmitBtn.textContent = "Log in";
    switchPrompt.textContent = "Don't have an account?";
    switchModeBtn.textContent = "Sign up";
  } else {
    modalTitle.textContent = "Create your account";
    modalSub.textContent = "Start investing with ₹10,00,000 demo cash.";
    nameField.classList.remove("hidden");
    authSubmitBtn.textContent = "Sign up";
    switchPrompt.textContent = "Already have an account?";
    switchModeBtn.textContent = "Log in";
  }
  formError.classList.remove("show");
}

document.getElementById("openLoginBtn").addEventListener("click", () => openModal("login"));
document.getElementById("heroLogin").addEventListener("click", () => openModal("login"));
document.getElementById("openSignupBtn").addEventListener("click", () => openModal("signup"));
document.getElementById("heroCta").addEventListener("click", () => openModal("signup"));
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
switchModeBtn.addEventListener("click", () => {
  mode = mode === "login" ? "signup" : "login";
  updateModeUI();
});
authModal.addEventListener("click", (e) => {
  if (e.target === authModal) closeModal(); // click outside card closes it
});

// -------------------------------------------------------------------
// 3. NORMAL EMAIL/PASSWORD LOGIN + REGISTER
// -------------------------------------------------------------------
function showError(msg) {
  formError.textContent = msg;
  formError.classList.add("show");
}

function saveSession(token, user) {
  localStorage.setItem("sp_token", token);
  localStorage.setItem("sp_user", JSON.stringify(user));
}

document.getElementById("authForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.classList.remove("show");

  const email = document.getElementById("emailInput").value.trim();
  const password = document.getElementById("passwordInput").value;
  const name = document.getElementById("nameInput").value.trim();

  try {
    const endpoint = mode === "login" ? "/login" : "/register";
    const body = mode === "login" ? { email, password } : { name, email, password };

    const res = await fetch(API_BASE + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (!res.ok) {
      showError(data.error || "Something went wrong. Please try again.");
      return;
    }

    saveSession(data.token, data.user);
    window.location.href = "dashboard.html";
  } catch (err) {
    // Backend not running? Fall back to a local demo session so the UI
    // is still explorable without the Node server.
    console.warn("Backend unreachable, using local demo session:", err.message);
    saveSession("demo-token", { name: name || email.split("@")[0], email });
    window.location.href = "dashboard.html";
  }
});

// -------------------------------------------------------------------
// 4. GOOGLE LOGIN (Google Identity Services)
// -------------------------------------------------------------------
async function handleGoogleCredential(response) {
  // response.credential is a signed JWT ID token from Google.
  try {
    const res = await fetch(API_BASE + "/google-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential: response.credential })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Google login failed");
    saveSession(data.token, data.user);
    window.location.href = "dashboard.html";
  } catch (err) {
    console.warn("Google login backend call failed, decoding locally:", err.message);
    // Fallback: decode the JWT payload directly in the browser so the
    // flow still completes even if the backend isn't running.
    try {
      const payload = JSON.parse(atob(response.credential.split(".")[1]));
      saveSession("demo-token", { name: payload.name, email: payload.email, picture: payload.picture });
      window.location.href = "dashboard.html";
    } catch {
      showError("Could not sign in with Google. Please try again.");
    }
  }
}

function initGoogleSignIn() {
  if (typeof google === "undefined" || !google.accounts) {
    // GIS script not loaded yet -- retry shortly.
    setTimeout(initGoogleSignIn, 300);
    return;
  }

  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleGoogleCredential,
    auto_select: false
  });

  // Renders Google's official branded button (shows the real account
  // picker popup when clicked).
  google.accounts.id.renderButton(document.getElementById("g_id_signin_container"), {
    theme: "outline",
    size: "large",
    width: 332,
    text: "continue_with",
    shape: "pill"
  });
}
initGoogleSignIn();

// Fallback button (also useful before the official one has rendered, or
// if you haven't configured a Client ID yet -- shows a friendly hint).
document.getElementById("googleFallbackBtn").addEventListener("click", () => {
  if (GOOGLE_CLIENT_ID.startsWith("YOUR_")) {
    showError(
      "Add your Google OAuth Client ID in js/landing.js to enable the real Google popup. Using the email form below works right now."
    );
    return;
  }
  if (typeof google !== "undefined" && google.accounts) {
    google.accounts.id.prompt(); // triggers the Google account chooser popup
  }
});

// If already logged in, skip straight to dashboard
if (localStorage.getItem("sp_token")) {
  // Comment this out if you want the landing page to always be visible
  // even when logged in.
  // window.location.href = "dashboard.html";
}

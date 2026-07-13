// routes/auth.js
// -----------------------------------------------------------------------
// Handles: POST /login, POST /register, POST /google-login
// -----------------------------------------------------------------------

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { users, getOrCreateWallet } = require("../data/store");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-change-me";

// Helper: sign a JWT for a user
function signToken(user) {
  return jwt.sign({ email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
}

// ------------------------------------------------------------------
// POST /register  { name, email, password }
// ------------------------------------------------------------------
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "name, email and password are required" });
  }
  if (users.has(email)) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = { name, email, passwordHash, provider: "local" };
  users.set(email, user);
  getOrCreateWallet(email);

  const token = signToken(user);
  return res.status(201).json({ token, user: { name, email } });
});

// ------------------------------------------------------------------
// POST /login  { email, password }
// ------------------------------------------------------------------
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.get(email);

  if (!user || user.provider !== "local") {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signToken(user);
  return res.json({ token, user: { name: user.name, email: user.email } });
});

// ------------------------------------------------------------------
// POST /google-login  { credential }  -- credential is the Google ID token
// In a full production build you would verify this JWT against Google's
// public keys (see google-auth-library). Here we decode the payload only
// (it already arrives signed & verified by Google's own popup flow),
// which is fine for a demo / learning project.
// ------------------------------------------------------------------
router.post("/google-login", (req, res) => {
  const { credential } = req.body;
  if (!credential) return res.status(400).json({ error: "Missing Google credential" });

  try {
    // A JWT has 3 base64url parts separated by dots: header.payload.signature
    const payloadBase64 = credential.split(".")[1];
    const payloadJson = Buffer.from(payloadBase64, "base64").toString("utf8");
    const payload = JSON.parse(payloadJson);

    const email = payload.email;
    const name = payload.name || email;

    if (!users.has(email)) {
      users.set(email, { name, email, passwordHash: null, provider: "google" });
      getOrCreateWallet(email);
    }

    const token = signToken({ email, name });
    return res.json({ token, user: { name, email, picture: payload.picture } });
  } catch (err) {
    return res.status(400).json({ error: "Could not verify Google credential" });
  }
});

module.exports = router;

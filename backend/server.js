// server.js
// -----------------------------------------------------------------------
// StockPulse backend -- Node.js + Express
// Run with:  npm install   then   npm start
// Server starts on http://localhost:5000 by default.
// -----------------------------------------------------------------------

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth");
const tradeRoutes = require("./routes/trade");
const marketRoutes = require("./routes/market");

const app = express();
const PORT = process.env.PORT || 5000;

// ---- Middleware ---------------------------------------------------
app.use(cors());
app.use(express.json());

// ---- Serve the frontend statically (so ONE command runs everything) ----
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");
app.use(express.static(FRONTEND_DIR));

// ---- API routes -----------------------------------------------------
app.use("/", authRoutes); // POST /login, /register, /google-login
app.use("/", tradeRoutes); // POST /buy, /sell
app.use("/", marketRoutes); // GET /stock/:symbol, /news/:company, /analysis/:symbol, /videos/:company, /about/:symbol, /market

// ---- Health check -----------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// ---- Fallback: send index.html for any non-API route (SPA-style) ----
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api") || req.method !== "GET") return next();
  res.sendFile(path.join(FRONTEND_DIR, "index.html"), (err) => {
    if (err) next();
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 StockPulse server running at http://localhost:${PORT}`);
  console.log(`   Frontend served from /frontend, API available at same origin.\n`);
});

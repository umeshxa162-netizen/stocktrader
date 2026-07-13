// routes/trade.js
// -----------------------------------------------------------------------
// Handles: POST /buy, POST /sell
// -----------------------------------------------------------------------

const express = require("express");
const { STOCKS } = require("../data/mockStocks");
const { getPortfolio, getOrCreateWallet, walletBalance } = require("../data/store");

const router = express.Router();

// ------------------------------------------------------------------
// POST /buy  { email, symbol, qty }
// ------------------------------------------------------------------
router.post("/buy", (req, res) => {
  const { email, symbol, qty } = req.body;
  const stock = STOCKS[symbol];

  if (!email || !stock || !qty || qty <= 0) {
    return res.status(400).json({ error: "email, valid symbol and positive qty are required" });
  }

  const cost = stock.price * qty;
  const balance = getOrCreateWallet(email);

  if (cost > balance) {
    return res.status(400).json({ error: "Insufficient funds for this trade" });
  }

  walletBalance.set(email, balance - cost);

  const portfolio = getPortfolio(email);
  const existing = portfolio.find((p) => p.symbol === symbol);
  if (existing) {
    const totalQty = existing.qty + qty;
    existing.avgPrice = (existing.avgPrice * existing.qty + cost) / totalQty;
    existing.qty = totalQty;
  } else {
    portfolio.push({ symbol, qty, avgPrice: stock.price });
  }

  return res.json({
    message: `Bought ${qty} shares of ${symbol} at ₹${stock.price}`,
    balance: walletBalance.get(email),
    portfolio
  });
});

// ------------------------------------------------------------------
// POST /sell  { email, symbol, qty }
// ------------------------------------------------------------------
router.post("/sell", (req, res) => {
  const { email, symbol, qty } = req.body;
  const stock = STOCKS[symbol];

  if (!email || !stock || !qty || qty <= 0) {
    return res.status(400).json({ error: "email, valid symbol and positive qty are required" });
  }

  const portfolio = getPortfolio(email);
  const holding = portfolio.find((p) => p.symbol === symbol);

  if (!holding || holding.qty < qty) {
    return res.status(400).json({ error: "You don't own enough shares to sell" });
  }

  holding.qty -= qty;
  if (holding.qty === 0) {
    const idx = portfolio.indexOf(holding);
    portfolio.splice(idx, 1);
  }

  const proceeds = stock.price * qty;
  const balance = getOrCreateWallet(email);
  walletBalance.set(email, balance + proceeds);

  return res.json({
    message: `Sold ${qty} shares of ${symbol} at ₹${stock.price}`,
    balance: walletBalance.get(email),
    portfolio
  });
});

module.exports = router;

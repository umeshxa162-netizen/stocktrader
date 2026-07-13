// routes/market.js
// -----------------------------------------------------------------------
// Handles: GET /stock/:symbol, GET /news/:company, GET /analysis/:symbol,
//          GET /videos/:company, GET /market  (list for the bubble UI)
//
// Each route TRIES the live external API first (if a key is configured
// in .env) and transparently FALLS BACK to local mock data otherwise, or
// if the live call fails. This means the project runs immediately with
// no setup, but "just works" better the moment you add real keys.
// -----------------------------------------------------------------------

const express = require("express");
const fetch = require("node-fetch");
const { STOCKS, generatePriceHistory } = require("../data/mockStocks");
const { mockNewsFor, mockVideosFor } = require("../data/mockNews");
const { buildAnalysis } = require("../utils/analysis");

const router = express.Router();

// ------------------------------------------------------------------
// GET /market  -> list of all stocks for the Nifty-50-style bubble UI
// ------------------------------------------------------------------
router.get("/market", (req, res) => {
  const list = Object.values(STOCKS).map((s) => ({
    symbol: s.symbol,
    name: s.name,
    price: s.price,
    change: s.change,
    trend: s.trend
  }));
  res.json(list);
});

// ------------------------------------------------------------------
// GET /stock/:symbol  -> price + 30 day history for the line chart
// ------------------------------------------------------------------
router.get("/stock/:symbol", async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const stock = STOCKS[symbol];
  if (!stock) return res.status(404).json({ error: "Unknown symbol" });

  const apiKey = process.env.STOCK_API_KEY;

  // Try a real provider (Alpha Vantage) if a key is configured.
  if (apiKey) {
    try {
      const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`;
      const r = await fetch(url);
      const json = await r.json();
      const series = json["Time Series (Daily)"];
      if (series) {
        const history = Object.entries(series)
          .slice(0, 30)
          .reverse()
          .map(([date, vals]) => ({ date, price: Number(vals["4. close"]) }));
        return res.json({ ...stock, history });
      }
    } catch (err) {
      console.warn("Live stock API failed, falling back to mock data:", err.message);
    }
  }

  // Fallback: generated mock history
  return res.json({ ...stock, history: generatePriceHistory(stock.price) });
});

// ------------------------------------------------------------------
// GET /news/:company  -> news articles for the News tab
// ------------------------------------------------------------------
router.get("/news/:company", async (req, res) => {
  const company = req.params.company;
  const apiKey = process.env.NEWS_API_KEY;

  if (apiKey) {
    try {
      const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(
        company
      )}+stock&language=en&sortBy=publishedAt&pageSize=8&apiKey=${apiKey}`;
      const r = await fetch(url);
      const json = await r.json();
      if (json.articles && json.articles.length) {
        const articles = json.articles.map((a) => ({
          title: a.title,
          description: a.description,
          url: a.url,
          image: a.urlToImage || "https://placehold.co/600x340/121826/8892A6?text=News",
          source: a.source?.name || "News",
          publishedAt: a.publishedAt
        }));
        return res.json(articles);
      }
    } catch (err) {
      console.warn("Live NewsAPI failed, falling back to mock data:", err.message);
    }
  }

  return res.json(mockNewsFor(company));
});

// ------------------------------------------------------------------
// GET /videos/:company  -> YouTube video ids for the Video tab
// ------------------------------------------------------------------
router.get("/videos/:company", (req, res) => {
  // A real build would call the YouTube Data API v3 (needs its own key
  // & quota). We use curated mock IDs here to keep the demo key-free.
  res.json(mockVideosFor(req.params.company));
});

// ------------------------------------------------------------------
// GET /analysis/:symbol -> AI-style bullish/bearish analysis
// ------------------------------------------------------------------
router.get("/analysis/:symbol", (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const stock = STOCKS[symbol];
  if (!stock) return res.status(404).json({ error: "Unknown symbol" });
  res.json(buildAnalysis(stock));
});

// ------------------------------------------------------------------
// GET /about/:symbol -> company profile for the About tab
// ------------------------------------------------------------------
router.get("/about/:symbol", (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const stock = STOCKS[symbol];
  if (!stock) return res.status(404).json({ error: "Unknown symbol" });
  res.json({
    symbol: stock.symbol,
    name: stock.name,
    ceo: stock.ceo,
    marketCap: stock.marketCap,
    sector: stock.sector,
    description: stock.description
  });
});

module.exports = router;

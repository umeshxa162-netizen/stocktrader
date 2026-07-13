// utils/analysis.js
// -----------------------------------------------------------------------
// Generates a simple rule-based "AI analysis" sentence for a stock.
// This is NOT real financial advice or a real ML model -- it is a
// lightweight rules engine so the /analysis/:symbol endpoint has
// something meaningful to return without needing a paid AI/data API.
// -----------------------------------------------------------------------

function buildAnalysis(stock) {
  const { name, change, trend, price } = stock;
  const momentum = Math.abs(change) > 2 ? "strong" : Math.abs(change) > 0.8 ? "moderate" : "mild";

  let text;
  if (trend === "bullish") {
    text = `${name} is showing ${momentum} bullish momentum today, up ${change}% to ₹${price}. Buying volume appears to be outpacing selling pressure, and the short-term trend remains positive.`;
  } else {
    text = `${name} is showing ${momentum} bearish pressure today, down ${Math.abs(change)}% to ₹${price}. Sellers currently have the upper hand, and the stock may need to find support before it stabilizes.`;
  }

  return {
    symbol: stock.symbol,
    status: trend, // "bullish" | "bearish"
    confidence: Math.min(95, 55 + Math.abs(change) * 10).toFixed(0), // fake confidence %
    summary: text
  };
}

module.exports = { buildAnalysis };

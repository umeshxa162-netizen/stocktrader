// data/mockStocks.js
// -----------------------------------------------------------------------
// Fallback data so the whole app works out-of-the-box with ZERO API keys.
// If you add real keys in backend/.env, server.js will prefer live data
// and only fall back to this file when a live call fails.
// -----------------------------------------------------------------------

const STOCKS = {
  TCS: {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    ceo: "K. Krithivasan",
    marketCap: "₹13.8 Lakh Cr",
    sector: "Information Technology",
    description:
      "Tata Consultancy Services (TCS) is India's largest IT services and consulting company, delivering digital transformation, cloud, and enterprise solutions to clients across the globe.",
    price: 3891.4,
    change: 1.8,
    trend: "bullish"
  },
  INFY: {
    symbol: "INFY",
    name: "Infosys",
    ceo: "Salil Parekh",
    marketCap: "₹6.4 Lakh Cr",
    sector: "Information Technology",
    description:
      "Infosys is a global leader in next-generation digital services and consulting, enabling clients in more than 50 countries to navigate their digital transformation.",
    price: 1542.75,
    change: -0.6,
    trend: "bearish"
  },
  RELIANCE: {
    symbol: "RELIANCE",
    name: "Reliance Industries",
    ceo: "Mukesh Ambani",
    marketCap: "₹19.2 Lakh Cr",
    sector: "Conglomerate / Energy",
    description:
      "Reliance Industries operates across energy, petrochemicals, retail, and telecommunications, and is one of the most valuable companies listed in India.",
    price: 2984.1,
    change: 2.3,
    trend: "bullish"
  },
  HDFCBANK: {
    symbol: "HDFCBANK",
    name: "HDFC Bank",
    ceo: "Sashidhar Jagdishan",
    marketCap: "₹12.1 Lakh Cr",
    sector: "Banking",
    description:
      "HDFC Bank is one of India's leading private sector banks, offering retail and wholesale banking, treasury, and digital financial services.",
    price: 1642.9,
    change: 0.4,
    trend: "bullish"
  },
  ITC: {
    symbol: "ITC",
    name: "ITC Limited",
    ceo: "Sanjiv Puri",
    marketCap: "₹5.5 Lakh Cr",
    sector: "FMCG / Diversified",
    description:
      "ITC is a diversified conglomerate with businesses spanning FMCG, hotels, paperboards, agribusiness, and information technology.",
    price: 438.55,
    change: -1.2,
    trend: "bearish"
  },
  TATAMOTORS: {
    symbol: "TATAMOTORS",
    name: "Tata Motors",
    ceo: "P. B. Balaji (interim)",
    marketCap: "₹3.6 Lakh Cr",
    sector: "Automobile",
    description:
      "Tata Motors is a leading global automobile manufacturer, producing passenger cars, electric vehicles, and commercial vehicles including via subsidiary Jaguar Land Rover.",
    price: 943.2,
    change: 3.1,
    trend: "bullish"
  },
  WIPRO: {
    symbol: "WIPRO",
    name: "Wipro Limited",
    ceo: "Srini Pallia",
    marketCap: "₹2.4 Lakh Cr",
    sector: "Information Technology",
    description:
      "Wipro provides IT, consulting, and business process services, helping clients build innovative solutions to address business challenges.",
    price: 267.3,
    change: -0.2,
    trend: "bearish"
  },
  SBIN: {
    symbol: "SBIN",
    name: "State Bank of India",
    ceo: "C. S. Setty",
    marketCap: "₹7.1 Lakh Cr",
    sector: "Banking",
    description:
      "State Bank of India is the country's largest public sector bank, serving retail, corporate, and government banking needs nationwide.",
    price: 812.65,
    change: 1.1,
    trend: "bullish"
  }
};

// Generates a deterministic-looking 30 day price history for line charts
function generatePriceHistory(basePrice) {
  const points = [];
  let price = basePrice * 0.92;
  for (let i = 30; i >= 0; i--) {
    const drift = (Math.sin(i / 3) + (Math.random() - 0.5)) * (basePrice * 0.01);
    price = Math.max(price + drift, basePrice * 0.7);
    const d = new Date();
    d.setDate(d.getDate() - i);
    points.push({
      date: d.toISOString().slice(0, 10),
      price: Number(price.toFixed(2))
    });
  }
  points[points.length - 1].price = basePrice; // end exactly at today's price
  return points;
}

module.exports = { STOCKS, generatePriceHistory };

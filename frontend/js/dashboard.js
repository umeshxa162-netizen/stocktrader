// js/dashboard.js
// -----------------------------------------------------------------------
// Powers the whole dashboard: top nav, market pulse bubbles, search,
// tab switching (Overview/News/Videos/Analysis/About), Chart.js charts,
// buy/sell trading, and the portfolio sidebar.
// -----------------------------------------------------------------------

const API_BASE = ""; // same-origin, see backend/server.js static hosting

// ---------------------------------------------------------------------
// Local fallback data — used only if the backend isn't running, so the
// dashboard is still fully explorable straight from the file system.
// ---------------------------------------------------------------------
const FALLBACK_STOCKS = {
  TCS: { symbol: "TCS", name: "Tata Consultancy Services", ceo: "K. Krithivasan", marketCap: "₹13.8 Lakh Cr", sector: "Information Technology", description: "India's largest IT services and consulting company.", price: 3891.4, change: 1.8, trend: "bullish" },
  INFY: { symbol: "INFY", name: "Infosys", ceo: "Salil Parekh", marketCap: "₹6.4 Lakh Cr", sector: "Information Technology", description: "A global leader in next-generation digital services and consulting.", price: 1542.75, change: -0.6, trend: "bearish" },
  RELIANCE: { symbol: "RELIANCE", name: "Reliance Industries", ceo: "Mukesh Ambani", marketCap: "₹19.2 Lakh Cr", sector: "Conglomerate / Energy", description: "Operates across energy, petrochemicals, retail, and telecom.", price: 2984.1, change: 2.3, trend: "bullish" },
  HDFCBANK: { symbol: "HDFCBANK", name: "HDFC Bank", ceo: "Sashidhar Jagdishan", marketCap: "₹12.1 Lakh Cr", sector: "Banking", description: "One of India's leading private sector banks.", price: 1642.9, change: 0.4, trend: "bullish" },
  ITC: { symbol: "ITC", name: "ITC Limited", ceo: "Sanjiv Puri", marketCap: "₹5.5 Lakh Cr", sector: "FMCG / Diversified", description: "A diversified conglomerate spanning FMCG, hotels and agribusiness.", price: 438.55, change: -1.2, trend: "bearish" },
  TATAMOTORS: { symbol: "TATAMOTORS", name: "Tata Motors", ceo: "P. B. Balaji (interim)", marketCap: "₹3.6 Lakh Cr", sector: "Automobile", description: "A leading global automobile manufacturer.", price: 943.2, change: 3.1, trend: "bullish" },
  WIPRO: { symbol: "WIPRO", name: "Wipro Limited", ceo: "Srini Pallia", marketCap: "₹2.4 Lakh Cr", sector: "Information Technology", description: "Provides IT, consulting and business process services.", price: 267.3, change: -0.2, trend: "bearish" },
  SBIN: { symbol: "SBIN", name: "State Bank of India", ceo: "C. S. Setty", marketCap: "₹7.1 Lakh Cr", sector: "Banking", description: "The country's largest public sector bank.", price: 812.65, change: 1.1, trend: "bullish" }
};

function fallbackHistory(basePrice) {
  const points = [];
  let price = basePrice * 0.92;
  for (let i = 30; i >= 0; i--) {
    price += (Math.sin(i / 3) + (Math.random() - 0.5)) * (basePrice * 0.01);
    const d = new Date();
    d.setDate(d.getDate() - i);
    points.push({ date: d.toISOString().slice(0, 10), price: Number(price.toFixed(2)) });
  }
  points[points.length - 1].price = basePrice;
  return points;
}

// A tiny wrapper: try the real API, fall back to local mock data on error.
async function apiGet(path, fallbackFn) {
  try {
    const res = await fetch(API_BASE + path);
    if (!res.ok) throw new Error("Bad response");
    return await res.json();
  } catch (err) {
    console.warn(`API ${path} unavailable, using fallback data.`, err.message);
    return fallbackFn();
  }
}

// ---------------------------------------------------------------------
// 0. AUTH GUARD + GREETING + WALLET
// ---------------------------------------------------------------------
const user = JSON.parse(localStorage.getItem("sp_user") || "null");
if (!user) {
  window.location.href = "index.html";
}

document.getElementById("greetText").textContent = `Welcome back, ${(user?.name || "Investor").split(" ")[0]}`;
const avatarBtn = document.getElementById("userAvatar");
if (user?.picture) {
  avatarBtn.innerHTML = `<img src="${user.picture}" alt="${user.name}" />`;
} else {
  avatarBtn.textContent = (user?.name || "U").charAt(0).toUpperCase();
}
avatarBtn.addEventListener("click", () => {
  if (confirm("Log out of StockPulse?")) {
    localStorage.removeItem("sp_token");
    localStorage.removeItem("sp_user");
    window.location.href = "index.html";
  }
});

let walletBalance = 1000000; // demo cash, mirrors backend starting balance
let portfolio = []; // [{symbol, qty, avgPrice}]

function renderWallet() {
  document.getElementById("walletPill").textContent =
    "₹" + walletBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
renderWallet();

// ---------------------------------------------------------------------
// 1. TOAST NOTIFICATIONS
// ---------------------------------------------------------------------
function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  setTimeout(() => toast.classList.remove("show"), 2600);
}

// ---------------------------------------------------------------------
// 2. MARKET PULSE BUBBLES (Nifty-50 style, glowing green/red)
// ---------------------------------------------------------------------
let marketList = [];

async function loadMarketBubbles() {
  marketList = await apiGet("/market", () => Object.values(FALLBACK_STOCKS));
  const row = document.getElementById("bubbleRow");
  row.innerHTML = "";
  marketList.forEach((s, i) => {
    const trendClass = s.trend === "bullish" ? "bull" : "bear";
    const el = document.createElement("div");
    el.className = `bubble ${trendClass}`;
    el.style.animationDelay = `${i * 0.25}s`;
    el.innerHTML = `<span class="b-name">${s.symbol}</span><span class="b-change">${s.change > 0 ? "+" : ""}${s.change}%</span>`;
    el.addEventListener("click", () => loadStock(s.symbol));
    row.appendChild(el);
  });
}

// ---------------------------------------------------------------------
// 3. SEARCH BAR
// ---------------------------------------------------------------------
const searchInput = document.getElementById("stockSearch");
const searchResults = document.getElementById("searchResults");

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    searchResults.classList.add("hidden");
    return;
  }
  const matches = marketList.filter(
    (s) => s.symbol.toLowerCase().includes(q) || (s.name || "").toLowerCase().includes(q)
  );
  if (!matches.length) {
    searchResults.innerHTML = `<div class="res-item">No matches found</div>`;
  } else {
    searchResults.innerHTML = matches
      .map(
        (s) =>
          `<div class="res-item" data-symbol="${s.symbol}"><span>${s.symbol}</span><span class="mono">₹${s.price}</span></div>`
      )
      .join("");
  }
  searchResults.classList.remove("hidden");
});

searchResults.addEventListener("click", (e) => {
  const item = e.target.closest(".res-item");
  if (item?.dataset.symbol) {
    loadStock(item.dataset.symbol);
    searchInput.value = "";
    searchResults.classList.add("hidden");
  }
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-wrap")) searchResults.classList.add("hidden");
});

// ---------------------------------------------------------------------
// 4. SELECTED STOCK STATE + OVERVIEW CHART
// ---------------------------------------------------------------------
let currentStock = null;
let priceChart = null;

async function loadStock(symbol) {
  const data = await apiGet(`/stock/${symbol}`, () => ({
    ...FALLBACK_STOCKS[symbol],
    history: fallbackHistory(FALLBACK_STOCKS[symbol].price)
  }));
  currentStock = data;
  renderStockHeader(data);
  renderPriceChart(data.history);

  // Refresh whichever tab is currently active so its content matches
  const activeTab = document.querySelector(".tab-btn.active").dataset.tab;
  loadTabContent(activeTab);
}

function renderStockHeader(s) {
  document.getElementById("stockName").textContent = s.name;
  document.getElementById("stockSymbol").textContent = `${s.symbol} · NSE`;
  document.getElementById("stockPrice").textContent = "₹" + s.price.toLocaleString("en-IN", { minimumFractionDigits: 2 });
  const chg = document.getElementById("stockChange");
  const up = s.change >= 0;
  chg.textContent = `${up ? "+" : ""}${s.change}%`;
  chg.className = `chg mono ${up ? "up" : "down"}`;
}

function renderPriceChart(history) {
  const ctx = document.getElementById("priceChart").getContext("2d");
  const labels = history.map((h) => h.date.slice(5)); // MM-DD
  const prices = history.map((h) => h.price);
  const rising = prices[prices.length - 1] >= prices[0];

  if (priceChart) priceChart.destroy();
  priceChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Price",
          data: prices,
          borderColor: rising ? "#23d18b" : "#ff4d5e",
          backgroundColor: rising ? "rgba(35,209,139,0.12)" : "rgba(255,77,94,0.12)",
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.35,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: "#545e73", maxTicksLimit: 7 } },
        y: { grid: { color: "#1a2233" }, ticks: { color: "#545e73" } }
      }
    }
  });
}

// ---------------------------------------------------------------------
// 5. TAB SYSTEM — no page reload, dynamic content per tab
// ---------------------------------------------------------------------
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`panel-${btn.dataset.tab}`).classList.add("active");
    loadTabContent(btn.dataset.tab);
  });
});

// Cache so switching tabs back and forth doesn't refetch every time
const tabCache = { news: {}, videos: {}, analysis: {}, about: {} };

async function loadTabContent(tab) {
  if (!currentStock || tab === "overview") return;
  const symbol = currentStock.symbol;

  if (tab === "news") return loadNews(symbol);
  if (tab === "videos") return loadVideos(symbol);
  if (tab === "analysis") return loadAnalysis(symbol);
  if (tab === "about") return loadAbout(symbol);
}

// ---- NEWS TAB ----
async function loadNews(symbol) {
  const grid = document.getElementById("newsGrid");
  if (tabCache.news[symbol]) return renderNews(tabCache.news[symbol]);
  grid.innerHTML = `<div class="skeleton" style="height:210px;"></div><div class="skeleton" style="height:210px;"></div>`;

  const articles = await apiGet(`/news/${currentStock.name}`, () => [
    { title: `${currentStock.name} in focus today`, description: "Market participants are watching this stock closely amid sector-wide moves.", url: "https://www.google.com/finance/", image: `https://placehold.co/600x340/121826/23D18B?text=${symbol}`, source: "Market Wire" },
    { title: `Analysts revise outlook on ${currentStock.name}`, description: "Brokerages have shared updated price targets following recent developments.", url: "https://www.google.com/finance/", image: `https://placehold.co/600x340/121826/F5B942?text=${symbol}`, source: "Trade Desk Daily" }
  ]);
  tabCache.news[symbol] = articles;
  renderNews(articles);
}

function renderNews(articles) {
  const grid = document.getElementById("newsGrid");
  grid.innerHTML = articles
    .map(
      (a) => `
    <div class="news-card" data-url="${a.url}">
      <img src="${a.image}" alt="" onerror="this.style.display='none'" />
      <div class="nc-body">
        <div class="nc-source">${a.source || "News"}</div>
        <h4>${a.title}</h4>
        <p>${a.description || ""}</p>
      </div>
    </div>`
    )
    .join("");

  // REQUIRED BEHAVIOUR: clicking a news card opens the article in a new tab
  grid.querySelectorAll(".news-card").forEach((card) => {
    card.addEventListener("click", () => {
      const url = card.dataset.url;
      if (url) window.open(url, "_blank");
    });
  });
}

// ---- VIDEOS TAB ----
async function loadVideos(symbol) {
  const grid = document.getElementById("videoGrid");
  if (tabCache.videos[symbol]) return renderVideos(tabCache.videos[symbol]);
  grid.innerHTML = `<div class="skeleton" style="height:200px;"></div><div class="skeleton" style="height:200px;"></div>`;

  const videos = await apiGet(`/videos/${currentStock.name}`, () => [
    { title: `${currentStock.name} Stock Analysis & Outlook`, youtubeId: "gdKmi7GkHYQ" },
    { title: "How to Read Stock Charts (Beginner Guide)", youtubeId: "p7HKvqRI_Bo" }
  ]);
  tabCache.videos[symbol] = videos;
  renderVideos(videos);
}

function renderVideos(videos) {
  const grid = document.getElementById("videoGrid");
  grid.innerHTML = videos
    .map(
      (v) => `
    <div class="video-card">
      <iframe src="https://www.youtube.com/embed/${v.youtubeId}" title="${v.title}" allowfullscreen loading="lazy"></iframe>
      <div class="vc-title">${v.title}</div>
    </div>`
    )
    .join("");
}

// ---- ANALYSIS TAB ----
async function loadAnalysis(symbol) {
  const el = document.getElementById("analysisContent");
  if (tabCache.analysis[symbol]) return renderAnalysis(tabCache.analysis[symbol]);
  el.innerHTML = `<div class="skeleton" style="height:120px;"></div>`;

  const s = currentStock;
  const fallback = {
    status: s.trend,
    confidence: Math.min(95, 55 + Math.abs(s.change) * 10).toFixed(0),
    summary:
      s.trend === "bullish"
        ? `${s.name} is showing strong bullish momentum today, up ${s.change}% to ₹${s.price}. Buying interest currently outweighs selling pressure.`
        : `${s.name} is showing bearish pressure today, down ${Math.abs(s.change)}% to ₹${s.price}. Sellers currently have the upper hand.`
  };
  const analysis = await apiGet(`/analysis/${symbol}`, () => fallback);
  tabCache.analysis[symbol] = analysis;
  renderAnalysis(analysis);
}

function renderAnalysis(a) {
  const el = document.getElementById("analysisContent");
  const isBull = a.status === "bullish";
  el.innerHTML = `
    <div class="analysis-status ${a.status}">
      <span class="pulse-dot"></span>
      ${isBull ? "Bullish" : "Bearish"} signal
    </div>
    <p class="analysis-text">${a.summary}</p>
    <div class="confidence-bar">
      <div class="cb-label"><span>Model confidence</span><span>${a.confidence}%</span></div>
      <div class="confidence-track">
        <div class="confidence-fill" style="width:${a.confidence}%; background:${isBull ? "#23d18b" : "#ff4d5e"};"></div>
      </div>
    </div>
  `;
}

// ---- ABOUT TAB ----
async function loadAbout(symbol) {
  const el = document.getElementById("aboutContent");
  if (tabCache.about[symbol]) return renderAbout(tabCache.about[symbol]);
  el.innerHTML = `<div class="skeleton" style="height:160px;"></div>`;

  const s = currentStock;
  const about = await apiGet(`/about/${symbol}`, () => ({
    name: s.name,
    ceo: FALLBACK_STOCKS[symbol]?.ceo || "—",
    marketCap: FALLBACK_STOCKS[symbol]?.marketCap || "—",
    sector: FALLBACK_STOCKS[symbol]?.sector || "—",
    description: FALLBACK_STOCKS[symbol]?.description || ""
  }));
  tabCache.about[symbol] = about;
  renderAbout(about);
}

function renderAbout(a) {
  const el = document.getElementById("aboutContent");
  el.innerHTML = `
    <div class="about-grid">
      <div class="about-stat"><div class="al">CEO</div><div class="av">${a.ceo}</div></div>
      <div class="about-stat"><div class="al">Market cap</div><div class="av">${a.marketCap}</div></div>
      <div class="about-stat"><div class="al">Sector</div><div class="av">${a.sector}</div></div>
    </div>
    <p class="about-desc">${a.description}</p>
  `;
}

// ---------------------------------------------------------------------
// 6. BUY / SELL TRADING
// ---------------------------------------------------------------------
document.getElementById("buyBtn").addEventListener("click", () => trade("buy"));
document.getElementById("sellBtn").addEventListener("click", () => trade("sell"));

async function trade(action) {
  if (!currentStock) return;
  const qty = parseInt(document.getElementById("qtyInput").value, 10);
  if (!qty || qty <= 0) return showToast("Enter a valid quantity", "error");

  const email = user?.email || "demo@stockpulse.app";
  let reachedServer = false;

  try {
    const res = await fetch(`${API_BASE}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, symbol: currentStock.symbol, qty })
    });
    reachedServer = true;
    const data = await res.json();
    if (!res.ok) {
      // Real error from the server (e.g. insufficient funds) — show it
      // as-is, don't fall back to local trading.
      showToast(data.error || "Trade failed", "error");
      return;
    }

    walletBalance = data.balance;
    portfolio = data.portfolio;
    showToast(data.message, "success");
  } catch (err) {
    if (reachedServer) throw err; // a real bug, don't mask it
    // Server unreachable (e.g. backend not running) — fall back to
    // local, in-browser trading so the demo still works.
    try {
      handleLocalTrade(action, qty);
      showToast(
        action === "buy"
          ? `Bought ${qty} shares of ${currentStock.symbol}`
          : `Sold ${qty} shares of ${currentStock.symbol}`,
        "success"
      );
    } catch (localErr) {
      showToast(localErr.message, "error");
      return;
    }
  }

  renderWallet();
  renderPortfolio();
}

function handleLocalTrade(action, qty) {
  const symbol = currentStock.symbol;
  const price = currentStock.price;
  const existing = portfolio.find((p) => p.symbol === symbol);

  if (action === "buy") {
    const cost = price * qty;
    if (cost > walletBalance) throw new Error("Insufficient funds");
    walletBalance -= cost;
    if (existing) {
      const totalQty = existing.qty + qty;
      existing.avgPrice = (existing.avgPrice * existing.qty + cost) / totalQty;
      existing.qty = totalQty;
    } else {
      portfolio.push({ symbol, qty, avgPrice: price });
    }
  } else {
    if (!existing || existing.qty < qty) throw new Error("Not enough shares to sell");
    existing.qty -= qty;
    walletBalance += price * qty;
    if (existing.qty === 0) portfolio = portfolio.filter((p) => p.symbol !== symbol);
  }
}

// ---------------------------------------------------------------------
// 7. PORTFOLIO SIDEBAR — pie chart + holdings list
// ---------------------------------------------------------------------
let portfolioChart = null;
const PIE_COLORS = ["#23d18b", "#5b8cff", "#f5b942", "#ff4d5e", "#a78bfa", "#22d3ee"];

function renderPortfolio() {
  const listEl = document.getElementById("holdingsList");

  if (!portfolio.length) {
    listEl.innerHTML = `<div class="empty-state">No holdings yet — buy your first stock!</div>`;
  } else {
    listEl.innerHTML = portfolio
      .map(
        (p) => `
      <div class="holding-row">
        <span class="hn">${p.symbol}</span>
        <span class="hq">${p.qty} qty · avg ₹${p.avgPrice.toFixed(2)}</span>
      </div>`
      )
      .join("");
  }

  const ctx = document.getElementById("portfolioChart").getContext("2d");
  if (portfolioChart) portfolioChart.destroy();

  if (!portfolio.length) {
    // Show an empty ring placeholder
    portfolioChart = new Chart(ctx, {
      type: "doughnut",
      data: { labels: ["No holdings"], datasets: [{ data: [1], backgroundColor: ["#171f30"], borderWidth: 0 }] },
      options: { plugins: { legend: { display: false }, tooltip: { enabled: false } }, cutout: "68%" }
    });
    return;
  }

  const labels = portfolio.map((p) => p.symbol);
  const values = portfolio.map((p) => {
    const live = marketList.find((m) => m.symbol === p.symbol);
    return (live ? live.price : p.avgPrice) * p.qty;
  });

  portfolioChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{ data: values, backgroundColor: PIE_COLORS, borderColor: "#121826", borderWidth: 3 }]
    },
    options: {
      cutout: "62%",
      plugins: {
        legend: { position: "bottom", labels: { color: "#8892a6", boxWidth: 10, padding: 14, font: { size: 11 } } }
      }
    }
  });
}

// ---------------------------------------------------------------------
// 8. INIT
// ---------------------------------------------------------------------
(async function init() {
  await loadMarketBubbles();
  renderPortfolio();
  const first = marketList[0]?.symbol || "TCS";
  loadStock(first);
})();

<<<<<<< HEAD
# StockPulse — Full-Stack Stock Trading Web App

A production-style fintech demo: a landing page ("Grow Your Wealth"), Google +
email login, and a Google-style dashboard with tabs (Overview / News / Videos
/ Analysis / About Company), glowing market bubbles, Chart.js charts, and a
Node.js + Express backend.

**Works immediately with zero API keys** (uses realistic mock data), and
automatically switches to live data the moment you add real keys.

---

## 📁 File structure

```
stocktrader/
├── backend/
│   ├── server.js            # Express app entry point
│   ├── package.json
│   ├── .env.example         # copy to .env and fill in your keys
│   ├── routes/
│   │   ├── auth.js          # POST /login /register /google-login
│   │   ├── trade.js         # POST /buy /sell
│   │   └── market.js        # GET /stock /news /videos /analysis /about /market
│   ├── data/
│   │   ├── mockStocks.js    # fallback stock + company data
│   │   ├── mockNews.js      # fallback news + video data
│   │   └── store.js         # in-memory users / portfolios / wallets
│   └── utils/
│       └── analysis.js      # rule-based bullish/bearish "AI" text generator
│
└── frontend/
    ├── index.html            # landing page + login/signup modal
    ├── dashboard.html        # main app (tabs, bubbles, charts, trading)
    ├── css/
    │   └── style.css         # full design system
    └── js/
        ├── landing.js        # hero bubbles + auth modal + Google login
        └── dashboard.js       # tabs, charts, search, buy/sell, portfolio
```

---

## 🚀 Run it (2 minutes)

```bash
cd backend
npm install
cp .env.example .env       # optional — works without editing it
npm start
```

Then open **http://localhost:5000** in your browser. The Express server
serves the `frontend` folder AND the API from the same origin, so there's
nothing else to configure.

> Prefer to just open `frontend/index.html` directly as a file? It still
> works — every fetch call has a local fallback, so the whole UI (login,
> tabs, charts, trading) runs in a "demo mode" using in-browser data. You
> only need the backend running for real persistence and real API data.

---

## 🔑 Adding real API keys (optional)

Open `backend/.env` and fill in any of these — each one is independently
optional, and the app gracefully falls back to mock data if a call fails:

| Key | Where to get it | Powers |
|---|---|---|
| `NEWS_API_KEY` | https://newsapi.org (free tier) | Real headlines in the News tab |
| `STOCK_API_KEY` | https://www.alphavantage.co/support/#api-key (free) | Real daily price history for the line chart |
| `GOOGLE_CLIENT_ID` | https://console.cloud.google.com/apis/credentials | Verifying real Google sign-ins server-side |

### Enabling real "Login with Google"

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials),
   create an **OAuth 2.0 Client ID** of type "Web application".
2. Add `http://localhost:5000` to **Authorized JavaScript origins**.
3. Copy the generated Client ID into **two places**:
   - `backend/.env` → `GOOGLE_CLIENT_ID`
   - `frontend/js/landing.js` → the `GOOGLE_CLIENT_ID` constant at the top
4. Restart the server. The "Continue with Google" button will now open the
   real Google account-picker popup and log the selected account straight
   into the dashboard.

Without a Client ID, the Google button still renders and is clickable, but
shows a friendly message pointing you to this step — the email/password
form works right away regardless.

---

## 🧩 API reference

| Method | Route | Body / Params | Description |
|---|---|---|---|
| POST | `/register` | `{ name, email, password }` | Create a local account |
| POST | `/login` | `{ email, password }` | Log in with email/password |
| POST | `/google-login` | `{ credential }` | Log in with a Google ID token |
| POST | `/buy` | `{ email, symbol, qty }` | Buy shares (demo cash) |
| POST | `/sell` | `{ email, symbol, qty }` | Sell shares |
| GET | `/market` | — | List of all stocks (for the bubble UI) |
| GET | `/stock/:symbol` | — | Price + 30-day history |
| GET | `/news/:company` | — | News articles |
| GET | `/videos/:company` | — | YouTube video list |
| GET | `/analysis/:symbol` | — | Bullish/bearish AI-style analysis |
| GET | `/about/:symbol` | — | Company profile |

Try it with curl once the server is running:

```bash
curl http://localhost:5000/market
curl http://localhost:5000/analysis/TCS
```

---

## 🎨 Design notes

- **Palette**: deep navy-black base (`#0b0f1a`) with electric emerald for
  bullish signals, coral for bearish, and warm amber as the brand accent.
- **Type**: Space Grotesk (headings), Inter (body), JetBrains Mono (prices
  and tickers) — loaded from Google Fonts.
- **Signature element**: the glowing "Market Pulse" bubble cluster, used on
  both the landing hero and the dashboard, directly answering the "circular
  bubbles like Nifty 50" requirement.
- Tabs switch content with plain JavaScript (`classList` toggling) — **no
  page reloads**, and each tab's data is fetched once and cached.

---

## ⚠️ Notes on production-readiness

This is a learning/demo project, not a real brokerage:

- The in-memory `data/store.js` resets on every server restart — swap in a
  real database (PostgreSQL/MongoDB) for persistence.
- Passwords are hashed with bcrypt, but the Google ID token is decoded
  without verifying its signature against Google's public keys — for real
  production use, verify it with `google-auth-library`'s `verifyIdToken`.
- Trading is simulated with demo cash only; no real brokerage or payment
  integration is included.
=======
# stocktrader
A full-stack stock trading web app (Node.js + Express) with Google &amp; email login, a Groww-style dashboard with News/Videos/Analysis tabs, animated Nifty-50-style market bubbles, Chart.js price &amp; portfolio charts, and simulated buy/sell trading with demo cash.
>>>>>>> cc88730f24903ac515dff0ab11c753399e72155a

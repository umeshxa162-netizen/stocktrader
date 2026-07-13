// data/store.js
// -----------------------------------------------------------------------
// Very small IN-MEMORY database so the project runs with zero setup.
// Swap this out for MongoDB / PostgreSQL in a real production deployment.
// Data resets whenever the server restarts.
// -----------------------------------------------------------------------

const users = new Map(); // key: email -> { email, name, passwordHash, provider }
const portfolios = new Map(); // key: email -> [{ symbol, qty, avgPrice }]
const walletBalance = new Map(); // key: email -> number

function getOrCreateWallet(email) {
  if (!walletBalance.has(email)) walletBalance.set(email, 1000000); // ₹10,00,000 demo cash
  return walletBalance.get(email);
}

function getPortfolio(email) {
  if (!portfolios.has(email)) portfolios.set(email, []);
  return portfolios.get(email);
}

module.exports = { users, portfolios, walletBalance, getOrCreateWallet, getPortfolio };

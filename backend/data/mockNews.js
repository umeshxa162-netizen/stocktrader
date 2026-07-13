// data/mockNews.js
// Fallback news + video data, used when NEWS_API_KEY is not set (or the
// live call fails). Keeps the Videos tab fully working with zero setup.

function mockNewsFor(company) {
  const now = new Date().toISOString();
  return [
    {
      title: `${company} shares react to latest quarterly earnings`,
      description: `Analysts weigh in after ${company} posted its latest quarterly results, with focus on margins and future guidance.`,
      url: "https://www.google.com/finance/",
      image: "https://placehold.co/600x340/121826/23D18B?text=" + encodeURIComponent(company),
      source: "Market Wire",
      publishedAt: now
    },
    {
      title: `Brokerages issue fresh price targets for ${company}`,
      description: `Several brokerage firms have revised their outlook on ${company}, citing sector trends and macro conditions.`,
      url: "https://www.google.com/finance/",
      image: "https://placehold.co/600x340/121826/F5B942?text=" + encodeURIComponent(company),
      source: "Trade Desk Daily",
      publishedAt: now
    },
    {
      title: `${company} in focus as sector rotation continues`,
      description: `Investors are rotating between sectors this week, and ${company} has been one of the more actively traded names.`,
      url: "https://www.google.com/finance/",
      image: "https://placehold.co/600x340/121826/FF4D5E?text=" + encodeURIComponent(company),
      source: "Street Signals",
      publishedAt: now
    },
    {
      title: `What analysts are saying about ${company} this week`,
      description: `A roundup of analyst commentary and institutional activity around ${company} over the past trading week.`,
      url: "https://www.google.com/finance/",
      image: "https://placehold.co/600x340/121826/60A5FA?text=" + encodeURIComponent(company),
      source: "Capital View",
      publishedAt: now
    }
  ];
}

function mockVideosFor(company) {
  // Well known finance / market explainer videos used as safe placeholders.
  return [
    { title: `${company} Stock Analysis & Outlook`, youtubeId: "gdKmi7GkHYQ" },
    { title: `How to Read Stock Charts (Beginner Guide)`, youtubeId: "p7HKvqRI_Bo" },
    { title: `${company} Quarterly Earnings Breakdown`, youtubeId: "1q2S1lPmoUQ" }
  ];
}

module.exports = { mockNewsFor, mockVideosFor };

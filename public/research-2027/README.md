# IGOUDAR RESEARCH 2027 — Picks Tracker

A live dashboard that tracks every stock pick and Sharia-compliant ETF shared with clients on **5 December 2026**, priced from **Google Finance** and refreshed **every hour**.

Pages: **Overview** (portfolio return vs S&P 500 / Nasdaq 100, alpha, hit rate, best/worst pick, drawdown, sector returns, heatmap, leaders & laggards, return distribution, hourly log) · **Stock Picks** (sortable table or cards, search, sector/watchlist/gainer filters, 52-week range, sparklines, CSV export) · **Sectors** · **Sharia ETFs** (SPUS, HLAL, IGDA, UMMA, ISDE with Sharia boards, 2024/2025/2026 figures and live returns) · **Investor Tools** (investment simulator, compare up to 5 tickers, price alerts, performance summary). Click any stock for its detail panel: price chart (since pick / 1M / 3M / YTD / 1Y), key stats, position calculator and a Google Finance link. English / Arabic (RTL), dark / light theme, print / PDF.

## How prices get from Google Finance to the page

Google Finance has no public API. The official way to read it is the `GOOGLEFINANCE()` function in Google Sheets, so:

```
Google Sheet (GOOGLEFINANCE formulas) → Apps Script web app (JSON) → this dashboard (refreshes hourly)
```

### One-time setup (about 5 minutes)

1. Create a new Google Sheet, e.g. "IGOUDAR RESEARCH 2027 feed".
2. **Extensions → Apps Script**, delete the sample code and paste `apps-script/Code.gs`. Save.
3. Choose `setup` in the function list and click **Run**, then accept the permissions. It creates the `Quotes`, `History` and `Log` tabs, turns on hourly recalculation, and adds an hourly trigger.
4. **Deploy → New deployment → Web app**. Set Execute as **Me** and Who has access to **Anyone**. Copy the URL that ends in `/exec`.
5. Paste that URL into `config.js` as `FEED_URL`.

To test without editing the file, open `index.html?feed=<your /exec URL>`.

### Hosting

- **Inside the CRM:** this folder is in `public/`, so the running app serves it at `/research-2027/index.html` with no login.
- **Anywhere else:** it is a static folder (HTML, CSS, JS), so you can drop it on Netlify, GitHub Pages, Vercel or any web host.

## Editing the picks

- Add or remove a stock in **both** `picks.js` (name, sector, logo) and the `SYMBOLS` list in `apps-script/Code.gs`, then run `setup()` again.
- `PICK_DATE` lives in `config.js` and `Code.gs`. The entry price is the last close on or before that date. Because 5 Dec 2026 was a Saturday, that is Friday 4 Dec. To fix a different entry price for one stock, add `pickPrice: 123.45` to it in `picks.js`.
- Returns for non-US listings (SK hynix in KRW, Siemens and Iberdrola in EUR, ABB in CHF, G Mining Ventures in CAD, IGDA and ISDE on the LSE) are in local currency.
- Anthropic is a private company, so it is listed but not tracked.

## Notes

- `GOOGLEFINANCE` quotes can be delayed by up to 20 minutes. Some fields, such as P/E, are blank for ETFs and some foreign listings.
- The Apps Script caches the feed for 55 minutes, and the page re-reads it every 60 minutes and whenever the tab regains focus after that.
- The watchlist, alerts and simulator inputs are saved in each visitor's browser only.

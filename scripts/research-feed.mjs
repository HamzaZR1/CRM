// IGOUDAR RESEARCH 2027 — builds the price feed the dashboard reads.
// Runs hourly in GitHub Actions (.github/workflows/research-feed.yml).
// Output: data/research-2027/feed.json  (same shape as the Google Sheet feed)
import fs from "node:fs";
import path from "node:path";

const PICK_DATE = "2026-12-05";
const HISTORY_FROM = "2025-12-01";
const YTD_BASE = "2025-12-31";
const OUT = "data/research-2027/feed.json";

// dashboard id -> Yahoo Finance symbol
const SYMBOLS = {
  SNDK: "SNDK", MU: "MU", CRWD: "CRWD", PANW: "PANW", NET: "NET", "000660": "000660.KS", ZS: "ZS", FTNT: "FTNT",
  TER: "TER", TSM: "TSM", APH: "APH", PLTR: "PLTR", META: "META", BB: "BB", GOOGL: "GOOGL", VZ: "VZ", GEN: "GEN",
  QLYS: "QLYS", OKTA: "OKTA", DDOG: "DDOG",
  FIX: "FIX", GEV: "GEV", ABBN: "ABBN.SW", WM: "WM", ETN: "ETN", SIE: "SIE.DE",
  WELL: "WELL", PSA: "PSA", SPG: "SPG", VTR: "VTR", O: "O", DLR: "DLR",
  NUE: "NUE", GMIN: "GMIN.TO", NEM: "NEM", SHW: "SHW", SCCO: "SCCO",
  IBN: "IBN", V: "V", AJG: "AJG", BAC: "BAC", SCHW: "SCHW", "BRK.B": "BRK-B",
  CDNA: "CDNA", CNC: "CNC", BTSG: "BTSG", LLY: "LLY", ENSG: "ENSG", VRTX: "VRTX",
  MPC: "MPC", VLO: "VLO", PSX: "PSX", LNG: "LNG",
  COST: "COST", PG: "PG", WMT: "WMT",
  IBE: "IBE.MC", AEP: "AEP", NEE: "NEE",
  SPUS: "SPUS", HLAL: "HLAL", IGDA: "IGDA.L", UMMA: "UMMA", ISDE: "ISDE.L",
  SPY: "SPY", QQQ: "QQQ",
};
const NOT_PICKS = new Set(["SPUS", "HLAL", "IGDA", "UMMA", "ISDE", "SPY", "QQQ"]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dayIn = (sec, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz || "America/New_York" }).format(new Date(sec * 1000));

async function chart(sym) {
  const p1 = Math.floor(Date.parse(HISTORY_FROM + "T00:00:00Z") / 1000), p2 = Math.floor(Date.now() / 1000) + 86400;
  let last;
  for (let i = 0; i < 6; i++) {
    const host = i % 2 ? "query2" : "query1";
    try {
      const res = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?period1=${p1}&period2=${p2}&interval=1d&includePrePost=false`, {
        headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", Accept: "application/json" },
      });
      if (res.ok) { const j = await res.json(); const r = j.chart && j.chart.result && j.chart.result[0]; if (r) return r; last = "empty"; }
      else last = "HTTP " + res.status;
    } catch (e) { last = e.message; }
    await sleep(1500 * (i + 1));
  }
  throw new Error(sym + ": " + last);
}

function build(r) {
  const m = r.meta, tz = m.exchangeTimezoneName;
  const div = m.currency === "GBp" || m.currency === "GBX" ? 100 : 1;
  const closes = (r.indicators.quote[0] || {}).close || [];
  const hist = [];
  (r.timestamp || []).forEach((t, i) => { const c = closes[i]; if (typeof c === "number") { const d = dayIn(t, tz); if (hist.length && hist[hist.length - 1][0] === d) hist[hist.length - 1][1] = c / div; else hist.push([d, +(c / div).toFixed(4)]); } });
  const price = typeof m.regularMarketPrice === "number" ? m.regularMarketPrice / div : hist.length ? hist[hist.length - 1][1] : null;
  const today = m.regularMarketTime ? dayIn(m.regularMarketTime, tz) : null;
  const prevPt = hist.length && hist[hist.length - 1][0] === today ? hist[hist.length - 2] : hist[hist.length - 1];
  const prev = prevPt ? prevPt[1] : null;
  return {
    quote: {
      price, changepct: price && prev ? +((price / prev - 1) * 100).toFixed(4) : null, closeyest: prev,
      high52: typeof m.fiftyTwoWeekHigh === "number" ? m.fiftyTwoWeekHigh / div : null,
      low52: typeof m.fiftyTwoWeekLow === "number" ? m.fiftyTwoWeekLow / div : null,
      marketcap: null, pe: null, eps: null,
      volume: m.regularMarketVolume ?? null, currency: div === 100 ? "GBP" : m.currency || "USD",
      name: m.longName || m.shortName || null,
      tradetime: m.regularMarketTime ? new Date(m.regularMarketTime * 1000).toISOString() : null,
    },
    history: hist,
  };
}

const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : null;
const quotes = {}, history = {}, failed = [];
for (const [id, sym] of Object.entries(SYMBOLS)) {
  try { const b = build(await chart(sym)); quotes[id] = b.quote; history[id] = b.history; }
  catch (e) {
    failed.push(e.message);
    if (prev && prev.quotes[id]) { quotes[id] = prev.quotes[id]; history[id] = prev.history[id] || []; }
  }
  await sleep(350);
}
if (Object.keys(quotes).length < 10) { console.error("Too many failures, keeping the old feed.\n" + failed.join("\n")); process.exit(1); }

// hourly portfolio log (equal weight, since pick)
const ret = (id) => { const h = history[id] || []; let base = null; for (const p of h) if (p[0] <= PICK_DATE) base = p[1]; const px = quotes[id] && quotes[id].price; return base && px ? px / base - 1 : null; };
const rets = Object.keys(SYMBOLS).filter((id) => !NOT_PICKS.has(id)).map(ret).filter((v) => v !== null);
const log = ((prev && prev.log) || []).slice(-24 * 60);
if (rets.length) log.push([new Date().toISOString(), +((rets.reduce((a, b) => a + b, 0) / rets.length) * 100).toFixed(4), +(((ret("SPY") || 0)) * 100).toFixed(4)]);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ source: "Yahoo Finance (GitHub Actions, hourly)", updated: new Date().toISOString(), pickDate: PICK_DATE, ytdBase: YTD_BASE, quotes, history, log, failed }));
console.log(`feed written: ${Object.keys(quotes).length} symbols, ${failed.length} failed`);
if (failed.length) console.log(failed.join("\n"));

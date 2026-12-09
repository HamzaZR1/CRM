/* IGOUDAR RESEARCH 2027 — picks tracker. Vanilla JS, no build step. */
(function () {
  "use strict";
  const CFG = window.IGR_CONFIG, SECTORS = window.IGR_SECTORS, STOCKS = window.IGR_STOCKS, ETFS = window.IGR_ETFS, BENCH = window.IGR_BENCH;
  const SEC = Object.fromEntries(SECTORS.map((s) => [s.key, s]));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem("igr_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("igr_" + k, JSON.stringify(v)); } catch {} },
  };
  const qs = new URLSearchParams(location.search);
  const FEED_URL = qs.get("feed") || CFG.FEED_URL;
  const PICK = CFG.PICK_DATE;

  /* ---------- i18n ---------- */
  const I18N = {
    en: {
      nav_overview: "Overview", nav_stocks: "Stock Picks", nav_sectors: "Sectors", nav_etfs: "Sharia ETFs", nav_tools: "Investor Tools",
      t_overview: "Portfolio overview", t_stocks: "Stock picks", t_sectors: "Sector breakdown", t_etfs: "Sharia-compliant ETFs", t_tools: "Investor tools",
      sub: (n, d) => `${n} picks shared with clients on ${d} · tracked live from Google Finance`,
      next_update: "Next update", updated: "Updated", never: "Not loaded yet",
      mkt_open: "NYSE open", mkt_closed: "NYSE closed", mkt_pre: "Pre-market", mkt_post: "After hours",
      feed_ok: "Live · Google Finance", feed_err: "Feed unreachable", feed_none: "Feed not connected", feed_cache: "Showing last saved prices",
      hero_eyebrow: "2027 Stock Picks", hero_title: "Our 2027 picks, tracked from the day we shared them",
      hero_text: (d) => `Equal-weight return of every listed pick since ${d}, measured from the last close on or before the publication date and refreshed every hour.`,
      since_pick: "Since pick", vs_spy: "vs S&P 500", picks: "Picks", days: "Days tracked", winners: "Winners", losers: "Losers",
      k_port: "Portfolio return", k_alpha: "Alpha vs S&P 500", k_hit: "Hit rate", k_best: "Best pick", k_worst: "Worst pick", k_dd: "Max drawdown", k_today: "Today (avg)",
      k_alpha_s: "Equal-weight picks minus SPY", k_hit_s: (w, n) => `${w} of ${n} picks positive`, k_dd_s: "Peak-to-trough since pick", k_today_s: "Average daily move",
      c_perf: "Performance since pick", c_perf_s: "Equal-weight picks vs benchmarks, cumulative %",
      c_sector: "Return by sector", c_sector_s: "Average since pick", c_heat: "Heatmap", c_heat_s: "Every pick, colored by return",
      c_movers: "Leaders & laggards", c_dist: "Return distribution", c_dist_s: "Number of picks per return bucket", c_log: "Hourly portfolio log", c_log_s: "Portfolio return recorded every hour",
      top: "Top", bottom: "Bottom", today: "Today",
      search: "Search company or ticker…", all: "All", watchlist: "Watchlist", gainers: "Gainers", decliners: "Decliners",
      export: "Export CSV", table: "Table", cards: "Cards",
      h_company: "Company", h_sector: "Sector", h_pick: "Pick price", h_price: "Price", h_since: "Since pick", h_day: "Today", h_ytd: "YTD 2026", h_range: "52-week range", h_mcap: "Mkt cap", h_pe: "P/E", h_trend: "Trend",
      private: "Private company — not listed", no_match: "No pick matches these filters.",
      avg: "Average", members: "picks", best: "Best", worst: "Worst",
      etf_title: "Best Sharia-compliant investment funds", etf_sub: "The five ETFs we shared, with their Sharia supervisory boards",
      h_fund: "Fund & issuer", h_ticker: "Ticker", h_board: "Sharia board", h_2024: "2024", h_2025: "2025", h_2026pub: "2026 (published)", h_2026live: "YTD 2026 (live)",
      etf_cmp: "ETFs since pick", etf_cmp_s: "Cumulative % vs S&P 500", sharia: "Sharia",
      sim_t: "Investment simulator", sim_s: "What an investment at the pick date is worth today",
      amount: "Amount (USD)", basket: "Basket", b_all: "All stock picks (equal weight)", b_watch: "My watchlist", b_etf: "Sharia ETFs", value_now: "Value now", pnl: "Profit / loss",
      cmp_t: "Compare", cmp_s: "Pick up to 5 tickers — normalized % return", period: "Period",
      al_t: "Price alerts", al_s: "Checked on every refresh while this page is open (saved in this browser)",
      al_add: "Add alert", above: "Above", below: "Below", al_none: "No alerts yet.", al_hit: (s, op, p) => `${s} is ${op} ${p}`,
      calc_t: "Position calculator", calc_s: "If you invested at the pick price",
      d_stats: "Key statistics", d_chart: "Price history", d_open_gf: "Open in Google Finance",
      prev_close: "Prev. close", h52: "52w high", l52: "52w low", eps: "EPS", vol: "Volume", currency: "Currency", from_high: "From 52w high",
      setup_title: "Connect the Google Finance feed", disclaimer_short: "For information only. Not investment advice.",
      foot_src: "Prices: Google Finance (GOOGLEFINANCE), delayed up to 20 minutes. Returns are price returns in each stock's local currency, measured from the last close on or before the pick date.",
      disclaimer: "This dashboard is provided for information only and does not constitute investment advice. Past performance does not guarantee future results.",
      refreshed: "Prices refreshed", local_ccy: "local currency",
    },
    ar: {
      nav_overview: "نظرة عامة", nav_stocks: "الأسهم المختارة", nav_sectors: "القطاعات", nav_etfs: "صناديق شرعية", nav_tools: "أدوات المستثمر",
      t_overview: "نظرة عامة على المحفظة", t_stocks: "الأسهم المختارة", t_sectors: "توزيع القطاعات", t_etfs: "الصناديق المتوافقة مع الشريعة", t_tools: "أدوات المستثمر",
      sub: (n, d) => `${n} سهماً تمت مشاركتها مع العملاء بتاريخ ${d} · متابعة مباشرة من Google Finance`,
      next_update: "التحديث القادم", updated: "آخر تحديث", never: "لم يتم التحميل بعد",
      mkt_open: "السوق مفتوح", mkt_closed: "السوق مغلق", mkt_pre: "ما قبل الافتتاح", mkt_post: "ما بعد الإغلاق",
      feed_ok: "مباشر · Google Finance", feed_err: "تعذّر الوصول للبيانات", feed_none: "مصدر البيانات غير مربوط", feed_cache: "عرض آخر أسعار محفوظة",
      hero_eyebrow: "اختيارات 2027", hero_title: "أسهمنا لعام 2027، نتابعها منذ يوم مشاركتها",
      hero_text: (d) => `العائد بأوزان متساوية لكل الأسهم المدرجة منذ ${d}، محسوباً من آخر إغلاق في تاريخ النشر أو قبله، ويُحدَّث كل ساعة.`,
      since_pick: "منذ الاختيار", vs_spy: "مقابل S&P 500", picks: "الأسهم", days: "أيام المتابعة", winners: "رابحة", losers: "خاسرة",
      k_port: "عائد المحفظة", k_alpha: "ألفا مقابل S&P 500", k_hit: "نسبة النجاح", k_best: "أفضل سهم", k_worst: "أضعف سهم", k_dd: "أقصى تراجع", k_today: "اليوم (متوسط)",
      k_alpha_s: "المحفظة ناقص SPY", k_hit_s: (w, n) => `${w} من ${n} أسهم إيجابية`, k_dd_s: "من القمة إلى القاع منذ الاختيار", k_today_s: "متوسط التغير اليومي",
      c_perf: "الأداء منذ الاختيار", c_perf_s: "المحفظة مقابل المؤشرات، تراكمي %",
      c_sector: "العائد حسب القطاع", c_sector_s: "المتوسط منذ الاختيار", c_heat: "الخريطة الحرارية", c_heat_s: "كل سهم ملوّن حسب العائد",
      c_movers: "الأفضل والأضعف", c_dist: "توزيع العوائد", c_dist_s: "عدد الأسهم في كل شريحة", c_log: "سجل المحفظة كل ساعة", c_log_s: "عائد المحفظة المسجل كل ساعة",
      top: "الأفضل", bottom: "الأضعف", today: "اليوم",
      search: "ابحث عن شركة أو رمز…", all: "الكل", watchlist: "قائمتي", gainers: "الرابحة", decliners: "الخاسرة",
      export: "تصدير CSV", table: "جدول", cards: "بطاقات",
      h_company: "الشركة", h_sector: "القطاع", h_pick: "سعر الاختيار", h_price: "السعر", h_since: "منذ الاختيار", h_day: "اليوم", h_ytd: "منذ بداية 2026", h_range: "نطاق 52 أسبوعاً", h_mcap: "القيمة السوقية", h_pe: "مكرر الربحية", h_trend: "الاتجاه",
      private: "شركة خاصة — غير مدرجة", no_match: "لا توجد أسهم مطابقة.",
      avg: "المتوسط", members: "أسهم", best: "الأفضل", worst: "الأضعف",
      etf_title: "أفضل الصناديق الاستثمارية المتوافقة مع الشريعة الإسلامية", etf_sub: "الصناديق الخمسة التي شاركناها مع هيئات الرقابة الشرعية",
      h_fund: "الصندوق والجهة المُصدرة", h_ticker: "الرمز", h_board: "هيئة الرقابة الشرعية", h_2024: "أداء 2024", h_2025: "أداء 2025", h_2026pub: "أداء 2026 (المنشور)", h_2026live: "2026 حتى الآن (مباشر)",
      etf_cmp: "الصناديق منذ الاختيار", etf_cmp_s: "تراكمي % مقابل S&P 500", sharia: "شرعي",
      sim_t: "محاكي الاستثمار", sim_s: "قيمة استثمارك اليوم لو استثمرت يوم الاختيار",
      amount: "المبلغ (دولار)", basket: "السلة", b_all: "كل الأسهم (أوزان متساوية)", b_watch: "قائمتي", b_etf: "الصناديق الشرعية", value_now: "القيمة الآن", pnl: "الربح / الخسارة",
      cmp_t: "المقارنة", cmp_s: "اختر حتى 5 رموز — عائد % موحّد", period: "الفترة",
      al_t: "تنبيهات الأسعار", al_s: "تُفحص مع كل تحديث ما دامت الصفحة مفتوحة (محفوظة في هذا المتصفح)",
      al_add: "إضافة تنبيه", above: "فوق", below: "تحت", al_none: "لا توجد تنبيهات.", al_hit: (s, op, p) => `${s} ${op} ${p}`,
      calc_t: "حاسبة المركز", calc_s: "لو استثمرت بسعر الاختيار",
      d_stats: "إحصائيات رئيسية", d_chart: "تاريخ السعر", d_open_gf: "فتح في Google Finance",
      prev_close: "الإغلاق السابق", h52: "أعلى 52 أسبوعاً", l52: "أدنى 52 أسبوعاً", eps: "ربحية السهم", vol: "الحجم", currency: "العملة", from_high: "عن أعلى 52 أسبوعاً",
      setup_title: "اربط مصدر بيانات Google Finance", disclaimer_short: "للمعلومات فقط، وليست نصيحة استثمارية.",
      foot_src: "الأسعار: Google Finance (GOOGLEFINANCE) بتأخير حتى 20 دقيقة. العوائد سعرية بعملة كل سهم المحلية، محسوبة من آخر إغلاق في تاريخ الاختيار أو قبله.",
      disclaimer: "هذه اللوحة للمعلومات فقط ولا تمثل نصيحة استثمارية. الأداء السابق لا يضمن النتائج المستقبلية.",
      refreshed: "تم تحديث الأسعار", local_ccy: "العملة المحلية",
    },
  };
  let lang = store.get("lang", "en");
  const t = (k, ...a) => { const v = (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k; return typeof v === "function" ? v(...a) : v; };
  const secName = (k) => (SEC[k] ? SEC[k][lang] || SEC[k].en : k);

  /* ---------- formatting ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isNum = (v) => typeof v === "number" && isFinite(v);
  const loc = () => (lang === "ar" ? "ar-MA-u-nu-latn" : "en-US");
  const pct = (v, d = 2) => (isNum(v) ? (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v * 100).toFixed(d) + "%" : "—");
  const cls = (v) => (!isNum(v) ? "flat" : v > 0.00005 ? "up" : v < -0.00005 ? "down" : "flat");
  const money = (v, ccy) => {
    if (!isNum(v)) return "—";
    try { return new Intl.NumberFormat(loc(), { style: "currency", currency: ccy || "USD", maximumFractionDigits: v >= 1000 ? 0 : 2, minimumFractionDigits: v >= 1000 ? 0 : 2 }).format(v); }
    catch { return v.toFixed(2); }
  };
  const compact = (v) => (isNum(v) ? new Intl.NumberFormat(loc(), { notation: "compact", maximumFractionDigits: 1 }).format(v) : "—");
  const fmtDate = (d, o = { day: "numeric", month: "short", year: "numeric" }) => { if (!d) return "—"; const x = typeof d === "string" && d.length === 10 ? new Date(d + "T12:00:00") : new Date(d); return x.toLocaleDateString(loc(), o); };
  const iso = (d) => d.toISOString().slice(0, 10);
  const addDays = (s, n) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const nyToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());

  /* ---------- logos ---------- */
  window.igrLogoErr = function (img) {
    const step = Number(img.dataset.step || 0);
    if (step === 0 && img.dataset.domain) { img.dataset.step = 1; img.src = "https://www.google.com/s2/favicons?sz=128&domain=" + img.dataset.domain; return; }
    const d = document.createElement("span");
    d.className = img.className + " mono"; d.textContent = img.dataset.mono; d.style.background = img.dataset.color;
    img.replaceWith(d);
  };
  const logo = (it, extra = "") => {
    const color = SEC[it.sector] ? SEC[it.sector].color : "#10b981";
    const mono = (it.id === "000660" ? "SK" : it.id).replace(/[^A-Z0-9]/g, "").slice(0, 4);
    const src = it.logo ? `https://financialmodelingprep.com/image-stock/${encodeURIComponent(it.logo)}.png` : `https://www.google.com/s2/favicons?sz=128&domain=${it.domain}`;
    return `<img class="logo ${extra}" loading="lazy" alt="" src="${src}" data-step="${it.logo ? 0 : 1}" data-domain="${esc(it.domain || "")}" data-mono="${esc(mono)}" data-color="${color}" onerror="igrLogoErr(this)">`;
  };
  const displayTicker = (it) => (it.id === "000660" ? "000660.KS" : it.id);

  /* ---------- data model ---------- */
  let feed = null, feedStatus = "none", lastLoad = 0, ROWS = [], EROWS = [], BROWS = {}, PORT = null;
  const lastOnOrBefore = (h, d) => { let r = null; for (const p of h) { if (p[0] <= d) r = p; else break; } return r; };

  function buildRow(it) {
    const q = (feed && feed.quotes && feed.quotes[it.id]) || {};
    const h = (feed && feed.history && feed.history[it.id]) || [];
    const basePt = lastOnOrBefore(h, PICK);
    const base = isNum(it.pickPrice) ? it.pickPrice : basePt ? basePt[1] : null;
    const last = h.length ? h[h.length - 1] : null;
    const price = isNum(q.price) ? q.price : last ? last[1] : null;
    const ytdPt = lastOnOrBefore(h, (feed && feed.ytdBase) || "2025-12-31");
    const today = nyToday();
    const series = h.slice();
    if (isNum(price) && (!last || last[0] < today)) series.push([today, price]);
    else if (isNum(price) && last && last[0] === today) series[series.length - 1] = [today, price];
    return {
      ...it, q, hist: series, base, baseDate: basePt ? basePt[0] : PICK, price,
      since: isNum(base) && isNum(price) ? price / base - 1 : null,
      day: isNum(q.changepct) ? q.changepct / 100 : null,
      ytd: ytdPt && isNum(price) ? price / ytdPt[1] - 1 : null,
      ccy: q.currency || "USD",
      listed: it.listed !== false,
    };
  }

  function portfolioSeries(rows, refId = "SPY") {
    const ref = BROWS[refId];
    const live = rows.filter((r) => r.listed && isNum(r.base));
    if (!live.length) return [];
    let dates = ref && ref.hist.length ? ref.hist.map((p) => p[0]).filter((d) => d >= live[0].baseDate) : [];
    const start = live.reduce((m, r) => (r.baseDate < m ? r.baseDate : m), "9999");
    if (!dates.length) { const s = new Set(); live.forEach((r) => r.hist.forEach((p) => p[0] >= start && s.add(p[0]))); dates = [...s].sort(); }
    dates = dates.filter((d) => d >= start);
    return dates.map((d) => {
      let sum = 0, n = 0;
      for (const r of live) { const p = lastOnOrBefore(r.hist, d); if (p && p[0] >= addDays(r.baseDate, -10)) { sum += d <= r.baseDate ? 0 : p[1] / r.base - 1; n++; } }
      return [d, n ? sum / n : 0];
    });
  }
  const relSeries = (r, from) => {
    if (!r || !r.hist.length) return [];
    const b = lastOnOrBefore(r.hist, from) || r.hist[0];
    return r.hist.filter((p) => p[0] >= b[0]).map((p) => [p[0], p[1] / b[1] - 1]);
  };

  function compute() {
    ROWS = STOCKS.map(buildRow);
    EROWS = ETFS.map((e) => buildRow({ ...e, sector: "etf" }));
    BROWS = Object.fromEntries(BENCH.map((b) => [b.id, buildRow(b)]));
    const live = ROWS.filter((r) => r.listed && isNum(r.since));
    const series = portfolioSeries(ROWS);
    let peak = 0, dd = 0;
    series.forEach(([, v]) => { const w = 1 + v; peak = Math.max(peak, w); dd = Math.min(dd, w / peak - 1); });
    const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
    const sorted = live.slice().sort((a, b) => b.since - a.since);
    const days = live.filter((r) => isNum(r.day));
    PORT = {
      ret: avg(live.map((r) => r.since)), n: live.length, series,
      winners: live.filter((r) => r.since > 0).length, losers: live.filter((r) => r.since < 0).length,
      best: sorted[0], worst: sorted[sorted.length - 1], dd: series.length ? dd : null,
      today: avg(days.map((r) => r.day)), spy: BROWS.SPY ? BROWS.SPY.since : null, qqq: BROWS.QQQ ? BROWS.QQQ.since : null,
      sectors: SECTORS.map((s) => { const m = live.filter((r) => r.sector === s.key); return { ...s, avg: avg(m.map((r) => r.since)), n: m.length }; }),
    };
    PORT.alpha = isNum(PORT.ret) && isNum(PORT.spy) ? PORT.ret - PORT.spy : null;
  }

  /* ---------- fetch ---------- */
  async function load(manual) {
    const btn = $("#refreshBtn"); btn.classList.add("spin");
    if (!FEED_URL) {
      const cached = store.get("feed", null);
      feed = cached; feedStatus = "none";
    } else {
      try {
        const sep = FEED_URL.includes("?") ? "&" : "?";
        const res = await fetch(FEED_URL + sep + "t=" + Date.now(), { redirect: "follow", cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const j = await res.json();
        if (!j || !j.quotes) throw new Error("bad feed");
        feed = j; feedStatus = "ok"; store.set("feed", j);
        if (manual) toast(t("refreshed"));
      } catch (e) {
        console.warn("feed error", e);
        feed = store.get("feed", null); feedStatus = feed ? "cache" : "err";
      }
    }
    lastLoad = Date.now();
    btn.classList.remove("spin");
    compute(); render(); checkAlerts(); tick();
  }

  /* ---------- chrome ---------- */
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $("#langBtn").textContent = lang === "ar" ? "EN" : "عربي";
    $$("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  }
  function applyTheme(th) { document.documentElement.dataset.theme = th; store.set("theme", th); }

  function marketStatus() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const m = (Number(p.hour) % 24) * 60 + Number(p.minute), wk = !["Sat", "Sun"].includes(p.weekday);
    if (wk && m >= 570 && m < 960) return ["open", t("mkt_open")];
    if (wk && m >= 240 && m < 570) return ["pre", t("mkt_pre")];
    if (wk && m >= 960 && m < 1200) return ["post", t("mkt_post")];
    return ["closed", t("mkt_closed")];
  }
  function tick() {
    const [k, label] = marketStatus();
    const mk = $("#mkt"); mk.className = "mkt " + k; $("span", mk).textContent = label;
    const left = Math.max(0, lastLoad + CFG.REFRESH_MINUTES * 60000 - Date.now());
    $("#countdown").textContent = `${String(Math.floor(left / 60000)).padStart(2, "0")}:${String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}`;
    if (lastLoad && left === 0) load();
  }
  function chrome() {
    const fs = $("#feedState");
    fs.className = "feed-state " + (feedStatus === "ok" ? "ok" : feedStatus === "err" ? "err" : "");
    $("span", fs).textContent = t({ ok: "feed_ok", err: "feed_err", none: "feed_none", cache: "feed_cache" }[feedStatus]);
    $("#updAt").textContent = feed && feed.updated ? `${t("updated")} ${new Date(feed.updated).toLocaleString(loc(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}` : t("never");
    const b = $("#banner");
    if (!FEED_URL) {
      b.hidden = false;
      b.innerHTML = lang === "ar"
        ? `<b>${t("setup_title")}</b> — أنشئ ورقة Google Sheets، والصق ملف <code>apps-script/Code.gs</code> في Apps Script، وشغّل <code>setup()</code>، ثم انشره كتطبيق ويب وضع الرابط في <code>config.js</code> (FEED_URL). التفاصيل في README.md.`
        : `<b>${t("setup_title")}</b> — create a Google Sheet, paste <code>apps-script/Code.gs</code> into Extensions → Apps Script, run <code>setup()</code>, deploy it as a web app and put the <code>/exec</code> URL in <code>config.js</code> (FEED_URL). Step-by-step in README.md.`;
    } else if (feedStatus === "err" || feedStatus === "cache") {
      b.hidden = false; b.textContent = t(feedStatus === "err" ? "feed_err" : "feed_cache") + " — " + FEED_URL;
    } else b.hidden = true;
    // ticker tape
    const items = ROWS.filter((r) => r.listed).map((r) => `<span class="tape-item" data-open="${esc(r.id)}">${logo(r)}<b>${esc(displayTicker(r))}</b><span class="num">${money(r.price, r.ccy)}</span><span class="num ${cls(r.since)}">${pct(r.since)}</span></span>`).join("");
    $("#tapeTrack").innerHTML = items + items;
  }

  /* ---------- tooltip ---------- */
  const tip = $("#tip");
  function showTip(e, html) { tip.innerHTML = html; tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 14, y = e.clientY + 14; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14; tip.style.left = x + "px"; tip.style.top = y + "px"; }
  const hideTip = () => (tip.hidden = true);

  const ts = (d) => +new Date(String(d).length === 10 ? d + "T12:00:00Z" : d);
  /* ---------- charts ---------- */
  function lineChart(el, series, o = {}) {
    const W = Math.max(280, el.clientWidth || 600), H = o.height || 280, P = { l: 8, r: 54, t: 12, b: 26 };
    series = series.filter((s) => s.pts && s.pts.length);
    if (!series.length) { el.innerHTML = `<div class="empty">—</div>`; return; }
    const xs = series.flatMap((s) => s.pts.map((p) => ts(p[0])));
    const ys = series.flatMap((s) => s.pts.map((p) => p[1])).concat(o.ref != null ? [o.ref] : []);
    let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) { x0 -= 864e5; x1 += 864e5; }
    let y0 = Math.min(...ys), y1 = Math.max(...ys); const pad = (y1 - y0) * 0.12 || Math.abs(y1) * 0.05 || 0.01; y0 -= pad; y1 += pad;
    if (o.pct && y0 > 0) y0 = Math.min(y0, -pad / 2); if (o.pct && y1 < 0) y1 = Math.max(y1, pad / 2);
    const X = (v) => P.l + ((v - x0) / (x1 - x0)) * (W - P.l - P.r), Y = (v) => P.t + (1 - (v - y0) / (y1 - y0)) * (H - P.t - P.b);
    const fy = o.pct ? (v) => pct(v, Math.abs(y1 - y0) < 0.1 ? 1 : 0) : (v) => money(v, o.ccy);
    const ticks = 5, g = [];
    for (let i = 0; i <= ticks; i++) { const v = y0 + ((y1 - y0) * i) / ticks; g.push(`<line class="grid-l" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${W - P.r + 6}" y="${Y(v) + 3}">${fy(v)}</text>`); }
    const span = (x1 - x0) / 864e5, nx = Math.min(6, Math.max(2, Math.floor(W / 110)));
    for (let i = 0; i <= nx; i++) { const v = x0 + ((x1 - x0) * i) / nx; const d = new Date(v); g.push(`<text class="ax" x="${X(v)}" y="${H - 6}" text-anchor="${i === 0 ? "start" : i === nx ? "end" : "middle"}">${d.toLocaleDateString(loc(), span > 200 ? { month: "short", year: "2-digit" } : { day: "numeric", month: "short" })}</text>`); }
    if (o.pct) g.push(`<line class="zero" x1="${P.l}" x2="${W - P.r}" y1="${Y(0)}" y2="${Y(0)}"/>`);
    if (o.ref != null) g.push(`<line class="zero" x1="${P.l}" x2="${W - P.r}" y1="${Y(o.ref)}" y2="${Y(o.ref)}" style="stroke:var(--gold)"/><text class="ax" x="${P.l + 4}" y="${Y(o.ref) - 5}" style="fill:var(--gold)">${esc(o.refLabel || "")}</text>`);
    if (o.mark) { const mx = X(ts(o.mark)); if (mx >= P.l && mx <= W - P.r) g.push(`<line x1="${mx}" x2="${mx}" y1="${P.t}" y2="${H - P.b}" stroke="var(--gold)" stroke-dasharray="2 3"/><text class="ax" x="${mx + 4}" y="${P.t + 10}" style="fill:var(--gold)">${esc(o.markLabel || "")}</text>`); }
    const uid = "g" + Math.random().toString(36).slice(2, 8);
    const paths = series.map((s, i) => {
      const d = s.pts.map((p, j) => `${j ? "L" : "M"}${X(ts(p[0])).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("");
      const area = i === 0 && o.area !== false ? `<path d="${d}L${X(ts(s.pts[s.pts.length - 1][0]))},${H - P.b}L${X(ts(s.pts[0][0]))},${H - P.b}Z" fill="url(#${uid})"/>` : "";
      return `${area}<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${i === 0 ? 2.4 : 1.6}" ${s.dash ? 'stroke-dasharray="5 4"' : ""} stroke-linejoin="round" stroke-linecap="round"/>`;
    }).join("");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}"><defs><linearGradient id="${uid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${series[0].color}" stop-opacity=".28"/><stop offset="1" stop-color="${series[0].color}" stop-opacity="0"/></linearGradient></defs>${g.join("")}${paths}<g class="hov" style="display:none"><line class="hair" y1="${P.t}" y2="${H - P.b}"/>${series.map((s) => `<circle r="4" fill="${s.color}" stroke="var(--panel)" stroke-width="2"/>`).join("")}</g><rect x="${P.l}" y="${P.t}" width="${W - P.l - P.r}" height="${H - P.t - P.b}" fill="transparent"/></svg>` + (o.legend !== false && series.length > 1 ? `<div class="legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join("")}</div>` : "");
    const svg = $("svg", el), hov = $(".hov", svg), rect = $("rect", svg);
    const all = series[0].pts;
    rect.addEventListener("mousemove", (e) => {
      const b = svg.getBoundingClientRect(), mx = ((e.clientX - b.left) / b.width) * W;
      const tv = x0 + ((mx - P.l) / (W - P.l - P.r)) * (x1 - x0);
      let best = all[0]; for (const p of all) if (Math.abs(ts(p[0]) - tv) < Math.abs(ts(best[0]) - tv)) best = p;
      const bx = X(ts(best[0]));
      hov.style.display = ""; $("line", hov).setAttribute("x1", bx); $("line", hov).setAttribute("x2", bx);
      const circles = $$("circle", hov);
      const rows = series.map((s, i) => { const p = lastOnOrBefore(s.pts, best[0]); if (p) { circles[i].setAttribute("cx", bx); circles[i].setAttribute("cy", Y(p[1])); circles[i].style.display = ""; } else circles[i].style.display = "none"; return `<div class="t-r"><span><i style="background:${s.color}"></i>${esc(s.name)}</span><b class="num ${o.pct ? cls(p && p[1]) : ""}">${p ? (o.pct ? pct(p[1]) : money(p[1], o.ccy)) : "—"}</b></div>`; });
      showTip(e, `<div class="t-h">${fmtDate(best[0], { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</div>${rows.join("")}`);
    });
    rect.addEventListener("mouseleave", () => { hov.style.display = "none"; hideTip(); });
  }

  function spark(pts, w = 96, h = 30) {
    if (!pts || pts.length < 2) return `<svg class="spark" viewBox="0 0 ${w} ${h}"></svg>`;
    const ys = pts.map((p) => p[1]), a = Math.min(...ys), b = Math.max(...ys) || 1, r = b - a || 1;
    const d = pts.map((p, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * (w - 2) + 1).toFixed(1)},${(h - 3 - ((p[1] - a) / r) * (h - 6)).toFixed(1)}`).join("");
    const c = ys[ys.length - 1] >= ys[0] ? "var(--up)" : "var(--down)";
    return `<svg class="spark" viewBox="0 0 ${w} ${h}"><path d="${d}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }

  function barsHTML(items) {
    const m = Math.max(0.005, ...items.map((i) => Math.abs(i.v || 0)));
    return `<div class="bars">${items.map((i) => {
      const w = (Math.abs(i.v || 0) / m) * 50, pos = (i.v || 0) >= 0;
      const side = lang === "ar" ? (pos ? "right" : "left") : pos ? "left" : "right";
      return `<div class="bar-row" ${i.open ? `data-open="${esc(i.open)}"` : ""}><span class="nm">${i.icon || ""}${esc(i.label)}</span><div class="bar-track"><span class="mid"></span><span class="bar-fill" style="${side}:50%;width:${w}%;background:${i.color || (pos ? "var(--up)" : "var(--down)")}"></span></div><span class="pv num ${cls(i.v)}">${pct(i.v)}</span></div>`;
    }).join("")}</div>`;
  }

  function heatColor(v, m) {
    if (!isNum(v)) return "#3a4560";
    const k = Math.max(-1, Math.min(1, v / m));
    const mix = (a, b, f) => a.map((x, i) => Math.round(x + (b[i] - x) * f));
    const n = [58, 69, 96], up = [10, 160, 100], dn = [200, 45, 55];
    const c = k >= 0 ? mix(n, up, Math.pow(k, 0.7)) : mix(n, dn, Math.pow(-k, 0.7));
    return `rgb(${c.join(",")})`;
  }

  /* ---------- pages ---------- */
  let page = "overview";
  const TITLES = { overview: "t_overview", stocks: "t_stocks", sectors: "t_sectors", etfs: "t_etfs", tools: "t_tools" };

  function render() {
    applyLang(); chrome();
    $("#pageTitle").textContent = t(TITLES[page]);
    $("#pageSub").textContent = t("sub", ROWS.length, fmtDate(PICK));
    $$(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.page === page));
    $$(".page").forEach((p) => (p.hidden = p.id !== "page-" + page));
    ({ overview: renderOverview, stocks: renderStocks, sectors: renderSectors, etfs: renderEtfs, tools: renderTools })[page]();
  }

  function kpi(label, val, sub, accent, valCls = "") {
    return `<div class="card kpi" style="--accent:${accent}"><div class="lbl">${label}</div><div class="v num ${valCls}">${val}</div><div class="s">${sub}</div></div>`;
  }

  function renderOverview() {
    const P = PORT, el = $("#page-overview");
    const days = Math.max(0, Math.round((new Date(nyToday()) - new Date(PICK)) / 864e5));
    el.innerHTML = `
      <div class="hero">
        <div>
          <span class="eyebrow">${t("hero_eyebrow")}</span>
          <h2>${t("hero_title")}</h2>
          <p>${t("hero_text", fmtDate(PICK))}</p>
          <div class="hero-meta">
            <div>${t("picks")}<b class="num">${P.n}</b></div>
            <div>${t("days")}<b class="num">${days}</b></div>
            <div>${t("winners")}<b class="num up">${P.winners}</b></div>
            <div>${t("losers")}<b class="num down">${P.losers}</b></div>
            <div>S&amp;P 500<b class="num ${cls(P.spy)}">${pct(P.spy)}</b></div>
            <div>Nasdaq 100<b class="num ${cls(P.qqq)}">${pct(P.qqq)}</b></div>
          </div>
        </div>
        <div class="hero-big"><small>${t("k_port")} · ${t("since_pick")}</small><div class="val num ${cls(P.ret)}">${pct(P.ret)}</div><small class="num ${cls(P.alpha)}">${pct(P.alpha)} ${t("vs_spy")}</small></div>
      </div>
      <div class="grid kpis">
        ${kpi(t("k_alpha"), pct(P.alpha), t("k_alpha_s"), "#d4af37", cls(P.alpha))}
        ${kpi(t("k_hit"), P.n ? Math.round((P.winners / P.n) * 100) + "%" : "—", t("k_hit_s", P.winners, P.n), "#3b82f6")}
        ${kpi(t("k_best"), P.best ? pct(P.best.since) : "—", P.best ? `${logo(P.best)}${esc(P.best.name)}` : "—", "#16c784", "up")}
        ${kpi(t("k_worst"), P.worst ? pct(P.worst.since) : "—", P.worst ? `${logo(P.worst)}${esc(P.worst.name)}` : "—", "#ea3943", cls(P.worst && P.worst.since))}
        ${kpi(t("k_today"), pct(P.today), t("k_today_s"), "#a855f7", cls(P.today))}
        ${kpi(t("k_dd"), pct(P.dd), t("k_dd_s"), "#f97316", P.dd < 0 ? "down" : "")}
      </div>
      <div class="grid g2">
        <div class="card" id="perfCard">
          <div class="card-h"><div><h3>${t("c_perf")}</h3><p>${t("c_perf_s")}</p></div></div>
          <div class="chart" id="perfChart"></div>
        </div>
        <div class="card" id="sectorCard">
          <div class="card-h"><div><h3>${t("c_sector")}</h3><p>${t("c_sector_s")}</p></div></div>
          ${barsHTML(P.sectors.filter((s) => s.n).sort((a, b) => (b.avg ?? -9) - (a.avg ?? -9)).map((s) => ({ label: secName(s.key), v: s.avg, icon: `<i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${s.color};margin-inline-end:7px"></i>` })))}
        </div>
      </div>
      <div class="grid g2">
        <div class="card" id="heatCard">
          <div class="card-h"><div><h3>${t("c_heat")}</h3><p>${t("c_heat_s")}</p></div><div class="seg" id="heatMode"><button data-m="since" class="${heatMode === "since" ? "on" : ""}">${t("since_pick")}</button><button data-m="day" class="${heatMode === "day" ? "on" : ""}">${t("today")}</button></div></div>
          <div class="heat" id="heat"></div>
        </div>
        <div class="card" id="moversCard">
          <div class="card-h"><div><h3>${t("c_movers")}</h3></div><div class="seg" id="mvMode"><button data-m="top" class="${mvMode === "top" ? "on" : ""}">${t("top")}</button><button data-m="bottom" class="${mvMode === "bottom" ? "on" : ""}">${t("bottom")}</button><button data-m="day" class="${mvMode === "day" ? "on" : ""}">${t("today")}</button></div></div>
          <div class="movers" id="movers"></div>
        </div>
      </div>
      <div class="grid g2e">
        <div class="card" id="distCard"><div class="card-h"><div><h3>${t("c_dist")}</h3><p>${t("c_dist_s")}</p></div></div><div class="chart" id="dist"></div></div>
        <div class="card" id="logCard"><div class="card-h"><div><h3>${t("c_log")}</h3><p>${t("c_log_s")}</p></div></div><div class="chart" id="logChart"></div></div>
      </div>`;
    lineChart($("#perfChart"), [
      { name: lang === "ar" ? "اختيارات IGOUDAR" : "IGOUDAR picks", color: "#d4af37", pts: P.series },
      { name: "S&P 500 (SPY)", color: "#3b82f6", pts: relSeries(BROWS.SPY, PICK) },
      { name: "Nasdaq 100 (QQQ)", color: "#a855f7", pts: relSeries(BROWS.QQQ, PICK), dash: true },
    ], { pct: true, height: 300 });
    drawHeat(); drawMovers(); drawDist();
    const log = (feed && feed.log) || [];
    if (log.length > 1) {
      const pts = log.map((r) => [String(r[0]), r[1] / 100]);
      lineChart($("#logChart"), [{ name: t("k_port"), color: "#10b981", pts }], { pct: true, height: 220 });
    } else $("#logChart").innerHTML = `<div class="empty">${lang === "ar" ? "يبدأ التسجيل بعد أول تحديث كل ساعة." : "Recording starts after the first hourly update."}</div>`;
    $$("#heatMode button").forEach((b) => b.onclick = () => { heatMode = b.dataset.m; $$("#heatMode button").forEach((x) => x.classList.toggle("on", x === b)); drawHeat(); });
    $$("#mvMode button").forEach((b) => b.onclick = () => { mvMode = b.dataset.m; $$("#mvMode button").forEach((x) => x.classList.toggle("on", x === b)); drawMovers(); });
  }
  let heatMode = "since", mvMode = "top";
  function drawHeat() {
    const key = heatMode, live = ROWS.filter((r) => r.listed);
    const m = Math.max(key === "day" ? 0.02 : 0.04, ...live.map((r) => Math.abs(r[key] || 0)).sort((a, b) => b - a).slice(2, 3));
    $("#heat").innerHTML = SECTORS.map((s) => {
      const items = live.filter((r) => r.sector === s.key).sort((a, b) => (b[key] ?? -9) - (a[key] ?? -9));
      if (!items.length) return "";
      const sa = PORT.sectors.find((x) => x.key === s.key);
      return `<div class="heat-sec"><h4><span>${secName(s.key)}</span><span class="num ${cls(key === "since" ? sa.avg : null)}">${key === "since" ? pct(sa.avg) : ""}</span></h4><div class="heat-tiles">${items.map((r) => `<div class="tile" data-open="${esc(r.id)}" style="background:${heatColor(r[key], m)}" data-tip="${esc(r.name)}"><b>${esc(displayTicker(r))}</b><span>${pct(r[key], 1)}</span></div>`).join("")}</div></div>`;
    }).join("");
  }
  function drawMovers() {
    const live = ROWS.filter((r) => r.listed && isNum(mvMode === "day" ? r.day : r.since));
    const k = mvMode === "day" ? "day" : "since";
    let list = live.slice().sort((a, b) => b[k] - a[k]);
    if (mvMode === "bottom") list.reverse();
    if (mvMode === "day") list = list.slice(0, 4).concat(list.slice(-4).reverse().filter((x) => !list.slice(0, 4).includes(x)));
    $("#movers").innerHTML = list.slice(0, 8).map((r) => `<div class="mv" data-open="${esc(r.id)}">${logo(r)}<div class="nm"><b>${esc(r.name)}</b><small>${esc(displayTicker(r))} · ${money(r.price, r.ccy)}</small></div>${spark(relSeries(r, r.baseDate))}<span class="pill ${cls(r[k])}">${pct(r[k])}</span></div>`).join("") || `<div class="empty">—</div>`;
  }
  function drawDist() {
    const live = ROWS.filter((r) => r.listed && isNum(r.since));
    const el = $("#dist");
    if (!live.length) { el.innerHTML = `<div class="empty">—</div>`; return; }
    const step = Math.max(0.01, Math.ceil((Math.max(...live.map((r) => Math.abs(r.since))) / 5) * 100) / 100);
    const lo = Math.floor(Math.min(...live.map((r) => r.since)) / step), hi = Math.floor(Math.max(...live.map((r) => r.since)) / step);
    const bins = []; for (let i = lo; i <= hi; i++) bins.push({ a: i * step, b: (i + 1) * step, items: live.filter((r) => Math.floor(r.since / step) === i) });
    const W = Math.max(280, el.clientWidth), H = 220, bw = (W - 20) / bins.length, mx = Math.max(...bins.map((b) => b.items.length));
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}">${bins.map((b, i) => { const h = (b.items.length / mx) * (H - 50); const c = b.b <= 0 ? "var(--down)" : b.a >= 0 ? "var(--up)" : "var(--flat)"; return `<g data-bin="${i}"><rect x="${10 + i * bw + 3}" y="${H - 26 - h}" width="${bw - 6}" height="${h}" rx="5" fill="${c}" opacity=".85"/><text class="ax" x="${10 + i * bw + bw / 2}" y="${H - 30 - h}" text-anchor="middle" style="fill:var(--text)">${b.items.length || ""}</text><text class="ax" x="${10 + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle">${pct(b.a, 0)}</text></g>`; }).join("")}</svg>`;
    $$("[data-bin]", el).forEach((g) => { const b = bins[g.dataset.bin]; g.addEventListener("mousemove", (e) => showTip(e, `<div class="t-h">${pct(b.a, 1)} → ${pct(b.b, 1)}</div>${b.items.map((r) => `<div class="t-r"><span>${esc(displayTicker(r))}</span><b class="num ${cls(r.since)}">${pct(r.since)}</b></div>`).join("")}`)); g.addEventListener("mouseleave", hideTip); });
  }

  /* stocks page */
  const ST = { q: "", sector: "all", filter: "all", sort: "since", asc: false, view: store.get("view", "table") };
  let watch = new Set(store.get("watch", []));
  function stockList() {
    let r = ROWS.slice();
    if (ST.sector !== "all") r = r.filter((x) => x.sector === ST.sector);
    if (ST.filter === "watch") r = r.filter((x) => watch.has(x.id));
    if (ST.filter === "up") r = r.filter((x) => x.since > 0);
    if (ST.filter === "down") r = r.filter((x) => x.since < 0);
    if (ST.q) { const q = ST.q.toLowerCase(); r = r.filter((x) => x.name.toLowerCase().includes(q) || x.id.toLowerCase().includes(q)); }
    const get = { name: (x) => x.name, sector: (x) => x.sector, base: (x) => x.base, price: (x) => x.price, since: (x) => x.since, day: (x) => x.day, ytd: (x) => x.ytd, mcap: (x) => x.q.marketcap, pe: (x) => x.q.pe }[ST.sort];
    r.sort((a, b) => { const va = get(a), vb = get(b); if (va == null && vb == null) return 0; if (va == null) return 1; if (vb == null) return -1; const c = typeof va === "string" ? va.localeCompare(vb) : va - vb; return ST.asc ? c : -c; });
    return r;
  }
  function renderStocks() {
    const el = $("#page-stocks");
    el.innerHTML = `
      <div class="toolbar">
        <label class="search"><svg viewBox="0 0 24 24"><path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg><input id="q" placeholder="${t("search")}" value="${esc(ST.q)}"></label>
        <div class="chips" id="flt">${[["all", t("all")], ["watch", "★ " + t("watchlist")], ["up", t("gainers")], ["down", t("decliners")]].map(([k, l]) => `<button class="chip ${ST.filter === k ? "on" : ""}" data-f="${k}">${l}</button>`).join("")}</div>
        <div style="flex:1"></div>
        <div class="seg" id="viewSeg"><button data-v="table" class="${ST.view === "table" ? "on" : ""}">${t("table")}</button><button data-v="cards" class="${ST.view === "cards" ? "on" : ""}">${t("cards")}</button></div>
        <button class="btn" id="csvBtn"><svg viewBox="0 0 24 24"><path d="M12 3v10.6l3.3-3.3 1.4 1.4L12 16.4l-4.7-4.7 1.4-1.4 3.3 3.3V3zM4 18h16v2H4z"/></svg>${t("export")}</button>
      </div>
      <div class="chips" id="secChips"><button class="chip ${ST.sector === "all" ? "on" : ""}" data-s="all">${t("all")} · ${ROWS.length}</button>${SECTORS.map((s) => `<button class="chip ${ST.sector === s.key ? "on" : ""}" data-s="${s.key}"><i style="background:${s.color}"></i>${secName(s.key)} · ${ROWS.filter((r) => r.sector === s.key).length}</button>`).join("")}</div>
      <div id="stockBody"></div>`;
    drawStockBody();
    $("#q").oninput = (e) => { ST.q = e.target.value; drawStockBody(); };
    $$("#flt .chip").forEach((b) => b.onclick = () => { ST.filter = b.dataset.f; $$("#flt .chip").forEach((x) => x.classList.toggle("on", x === b)); drawStockBody(); });
    $$("#secChips .chip").forEach((b) => b.onclick = () => { ST.sector = b.dataset.s; $$("#secChips .chip").forEach((x) => x.classList.toggle("on", x === b)); drawStockBody(); });
    $$("#viewSeg button").forEach((b) => b.onclick = () => { ST.view = b.dataset.v; store.set("view", ST.view); $$("#viewSeg button").forEach((x) => x.classList.toggle("on", x === b)); drawStockBody(); });
    $("#csvBtn").onclick = exportCsv;
  }
  function rangeBar(r) {
    const lo = r.q.low52, hi = r.q.high52;
    if (!isNum(lo) || !isNum(hi) || !isNum(r.price) || hi <= lo) return "—";
    const p = Math.max(0, Math.min(100, ((r.price - lo) / (hi - lo)) * 100));
    return `<div class="range" title="${money(lo, r.ccy)} – ${money(hi, r.ccy)}"><i style="left:${lang === "ar" ? 100 - p : p}%"></i></div>`;
  }
  function drawStockBody() {
    const list = stockList(), el = $("#stockBody");
    if (!list.length) { el.innerHTML = `<div class="card empty">${t("no_match")}</div>`; return; }
    if (ST.view === "cards") {
      el.innerHTML = `<div class="cards-view">${list.map((r) => `<div class="card scard ${r.listed ? "" : "private"}" data-open="${esc(r.id)}"><div class="row"><div class="co">${logo(r)}<div><b>${esc(r.name)}</b><small>${esc(displayTicker(r))}</small></div></div><button class="star ${watch.has(r.id) ? "on" : ""}" data-star="${esc(r.id)}">★</button></div>${r.listed ? `<div class="row"><div><div class="px num">${money(r.price, r.ccy)}</div><small class="muted">${t("h_pick")} ${money(r.base, r.ccy)}</small></div><span class="pill ${cls(r.since)}">${pct(r.since)}</span></div>${spark(relSeries(r, r.baseDate), 220, 44).replace('class="spark"', 'class="spark" style="width:100%;height:44px"')}<div class="row"><span class="sec-tag"><i style="background:${SEC[r.sector].color}"></i>${secName(r.sector)}</span><span class="num ${cls(r.day)}" style="font-size:12px">${t("today")} ${pct(r.day)}</span></div>` : `<div class="muted">${t("private")}</div>`}</div>`).join("")}</div>`;
    } else {
      const th = (k, l, r = "") => `<th data-sort="${k}" class="${r} ${ST.sort === k ? "sorted" + (ST.asc ? " asc" : "") : ""}">${l}</th>`;
      el.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th style="width:34px"></th>${th("name", t("h_company"))}${th("sector", t("h_sector"))}${th("base", t("h_pick"), "r")}${th("price", t("h_price"), "r")}${th("since", t("h_since"), "r")}${th("day", t("h_day"), "r")}${th("ytd", t("h_ytd"), "r")}<th>${t("h_range")}</th>${th("mcap", t("h_mcap"), "r")}${th("pe", t("h_pe"), "r")}<th>${t("h_trend")}</th></tr></thead><tbody>${list.map((r) => `<tr data-open="${esc(r.id)}" class="${r.listed ? "" : "private"}"><td><button class="star ${watch.has(r.id) ? "on" : ""}" data-star="${esc(r.id)}">★</button></td><td><div class="co">${logo(r)}<div><b>${esc(r.name)}</b><small>${esc(displayTicker(r))}${r.listed && r.ccy !== "USD" ? " · " + esc(r.ccy) : ""}</small></div></div></td><td><span class="sec-tag"><i style="background:${SEC[r.sector].color}"></i>${secName(r.sector)}</span></td>${r.listed ? `<td class="r num">${money(r.base, r.ccy)}</td><td class="r num"><b>${money(r.price, r.ccy)}</b></td><td class="r"><span class="pill ${cls(r.since)}">${pct(r.since)}</span></td><td class="r num ${cls(r.day)}">${pct(r.day)}</td><td class="r num ${cls(r.ytd)}">${pct(r.ytd, 1)}</td><td>${rangeBar(r)}</td><td class="r num">${compact(r.q.marketcap)}</td><td class="r num">${isNum(r.q.pe) ? r.q.pe.toFixed(1) : "—"}</td><td>${spark(relSeries(r, r.baseDate))}</td>` : `<td colspan="9" class="muted">${t("private")}</td>`}</tr>`).join("")}</tbody></table></div>`;
      $$("th[data-sort]", el).forEach((h) => h.onclick = () => { const k = h.dataset.sort; if (ST.sort === k) ST.asc = !ST.asc; else { ST.sort = k; ST.asc = k === "name" || k === "sector"; } drawStockBody(); });
    }
  }
  function exportCsv() {
    const head = ["Ticker", "Company", "Sector", "Currency", "Pick date", "Pick price", "Price", "Since pick %", "Today %", "YTD 2026 %", "52w low", "52w high", "Market cap", "P/E"];
    const n = (v, d = 2) => (isNum(v) ? v.toFixed(d) : "");
    const rows = stockList().filter((r) => r.listed).map((r) => [displayTicker(r), r.name, SEC[r.sector].en, r.ccy, r.baseDate, n(r.base), n(r.price), n(r.since * 100), n(r.day * 100), n(r.ytd * 100), n(r.q.low52), n(r.q.high52), n(r.q.marketcap, 0), n(r.q.pe)]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = `igoudar-research-2027-picks-${nyToday()}.csv`; a.click();
  }

  /* sectors page */
  function renderSectors() {
    const el = $("#page-sectors");
    const secs = PORT.sectors.filter((s) => ROWS.some((r) => r.sector === s.key));
    el.innerHTML = `
      <div class="grid g2">
        <div class="card"><div class="card-h"><div><h3>${t("c_sector")}</h3><p>${t("c_sector_s")}</p></div></div><div class="chart" id="secChart"></div></div>
        <div class="card"><div class="card-h"><div><h3>${t("c_sector")}</h3><p>${t("vs_spy")}</p></div></div>${barsHTML(secs.slice().sort((a, b) => (b.avg ?? -9) - (a.avg ?? -9)).map((s) => ({ label: secName(s.key), v: isNum(s.avg) && isNum(PORT.spy) ? s.avg - PORT.spy : null, color: s.color })))}</div>
      </div>
      <div class="grid g3">${secs.map((s) => {
        const m = ROWS.filter((r) => r.sector === s.key).sort((a, b) => (b.since ?? -9) - (a.since ?? -9));
        return `<div class="card sec-card"><div class="sec-top"><h3><i style="background:${s.color}"></i>${secName(s.key)}</h3><span class="avg num ${cls(s.avg)}">${pct(s.avg)}</span></div><div class="muted" style="font-size:12px;margin:-6px 0 10px">${s.n} ${t("members")} · ${t("avg")}</div><div class="sec-list">${m.map((r) => `<div class="sec-item" data-open="${esc(r.id)}">${logo(r)}<span>${esc(r.name)} <small class="muted">${esc(displayTicker(r))}</small></span>${r.listed ? `<b class="num ${cls(r.since)}">${pct(r.since)}</b>` : `<small class="muted">—</small>`}</div>`).join("")}</div></div>`;
      }).join("")}</div>`;
    const series = secs.filter((s) => s.n).map((s) => ({ name: secName(s.key), color: s.color, pts: portfolioSeries(ROWS.filter((r) => r.sector === s.key)) }));
    lineChart($("#secChart"), series, { pct: true, height: 300, area: false });
  }

  /* ETF page */
  function renderEtfs() {
    const el = $("#page-etfs");
    el.innerHTML = `
      <div class="hero" style="grid-template-columns:1fr">
        <div><span class="eyebrow">${t("sharia")} · ETF</span><h2 ${lang === "ar" ? "" : ""}>${t("etf_title")}</h2><p>${t("etf_sub")}</p></div>
      </div>
      <div class="etf-hero">${EROWS.map((e) => `<div class="card etf-card" data-open="${esc(e.id)}"><span class="badge">☾ ${t("sharia")}</span>${logo(e)}<h4>${esc(e.id)}</h4><div class="sub">${esc(e.short)}</div><div class="px-row"><span class="num" style="font-size:20px;font-weight:700">${money(e.price, e.ccy)}</span><span class="pill ${cls(e.since)}">${pct(e.since)}</span></div><div class="muted" style="font-size:11px;margin-top:4px">${t("since_pick")} · ${t("today")} <span class="num ${cls(e.day)}">${pct(e.day)}</span></div><div class="yrs"><div>2024<b class="${cls(e.y2024 / 100)}">${pct(e.y2024 / 100, 1)}</b></div><div>2025<b class="${cls(e.y2025 / 100)}">${pct(e.y2025 / 100, 1)}</b></div><div>2026<b class="${cls(e.ytd)}">${pct(e.ytd, 1)}</b></div></div></div>`).join("")}</div>
      <div class="tbl-wrap"><table class="tbl" style="min-width:980px"><thead><tr><th>${t("h_fund")}</th><th>${t("h_ticker")}</th><th>${t("h_board")}</th><th class="r">${t("h_2024")}</th><th class="r">${t("h_2025")}</th><th class="r">${t("h_2026pub")}</th><th class="r">${t("h_2026live")}</th><th class="r">${t("h_price")}</th><th class="r">${t("h_since")}</th><th>${t("h_trend")}</th></tr></thead><tbody>${EROWS.map((e) => `<tr data-open="${esc(e.id)}"><td><div class="co">${logo(e)}<div><b>${esc(e.short)}</b><small>${esc(e.region)}</small></div></div></td><td><b style="color:var(--gold)">${esc(e.id)}</b></td><td class="muted">${esc(e.board)}</td><td class="r num ${cls(e.y2024 / 100)}">${pct(e.y2024 / 100, 1)}</td><td class="r num ${cls(e.y2025 / 100)}">${pct(e.y2025 / 100, 1)}</td><td class="r num ${cls(e.y2026pub / 100)}">${pct(e.y2026pub / 100, 1)}</td><td class="r num ${cls(e.ytd)}">${pct(e.ytd, 1)}</td><td class="r num"><b>${money(e.price, e.ccy)}</b></td><td class="r"><span class="pill ${cls(e.since)}">${pct(e.since)}</span></td><td>${spark(relSeries(e, e.baseDate))}</td></tr>`).join("")}</tbody></table></div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><div><h3>${t("etf_cmp")}</h3><p>${t("etf_cmp_s")}</p></div><div class="seg" id="etfPer">${periodBtns(etfPer)}</div></div><div class="chart" id="etfChart"></div></div>
        <div class="card"><div class="card-h"><div><h3>${t("h_2024")} · ${t("h_2025")} · 2026</h3><p>${t("h_fund")}</p></div></div><div class="chart" id="etfYears"></div></div>
      </div>`;
    const colors = ["#d4af37", "#10b981", "#3b82f6", "#a855f7", "#f97316"];
    const drawCmp = () => lineChart($("#etfChart"), EROWS.map((e, i) => ({ name: e.id, color: colors[i], pts: relSeries(e, periodFrom(etfPer)) })).concat([{ name: "S&P 500", color: "#64748b", pts: relSeries(BROWS.SPY, periodFrom(etfPer)), dash: true }]), { pct: true, height: 290, area: false });
    drawCmp();
    $$("#etfPer button").forEach((b) => b.onclick = () => { etfPer = b.dataset.p; $$("#etfPer button").forEach((x) => x.classList.toggle("on", x === b)); drawCmp(); });
    groupedBars($("#etfYears"), EROWS.map((e) => ({ label: e.id, vals: [e.y2024 / 100, e.y2025 / 100, isNum(e.ytd) ? e.ytd : e.y2026pub / 100] })), ["2024", "2025", "2026"], ["#64748b", "#3b82f6", "#d4af37"]);
  }
  let etfPer = "pick";
  const PERIODS = [["pick", () => t("since_pick")], ["1M", () => "1M"], ["3M", () => "3M"], ["YTD", () => "YTD"], ["1Y", () => "1Y"]];
  const periodBtns = (cur) => PERIODS.map(([k, l]) => `<button data-p="${k}" class="${cur === k ? "on" : ""}">${l()}</button>`).join("");
  const periodFrom = (k) => { const td = nyToday(); return { pick: PICK, "1M": addDays(td, -30), "3M": addDays(td, -91), YTD: (feed && feed.ytdBase) || "2025-12-31", "1Y": addDays(td, -365) }[k]; };

  function groupedBars(el, groups, keys, colors) {
    const W = Math.max(280, el.clientWidth), H = 260, P = { l: 10, r: 10, t: 16, b: 40 };
    const all = groups.flatMap((g) => g.vals).filter(isNum), mx = Math.max(0.05, ...all), mn = Math.min(0, ...all);
    const Y = (v) => P.t + (1 - (v - mn) / (mx - mn)) * (H - P.t - P.b), gw = (W - P.l - P.r) / groups.length, bw = Math.min(26, (gw - 16) / keys.length);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}"><line class="zero" x1="${P.l}" x2="${W - P.r}" y1="${Y(0)}" y2="${Y(0)}"/>${groups.map((g, i) => { const cx = P.l + gw * i + gw / 2 - (bw * keys.length) / 2; return g.vals.map((v, j) => isNum(v) ? `<rect data-g="${i}" data-k="${j}" x="${cx + j * bw + 1}" y="${Math.min(Y(v), Y(0))}" width="${bw - 3}" height="${Math.abs(Y(v) - Y(0))}" rx="3" fill="${colors[j]}"/>` : "").join("") + `<text class="ax" x="${P.l + gw * i + gw / 2}" y="${H - 18}" text-anchor="middle" style="fill:var(--text);font-weight:600">${esc(g.label)}</text>`; }).join("")}</svg><div class="legend">${keys.map((k, i) => `<span><i style="background:${colors[i]}"></i>${k}</span>`).join("")}</div>`;
    $$("rect[data-g]", el).forEach((r) => { r.addEventListener("mousemove", (e) => { const g = groups[r.dataset.g], k = r.dataset.k; showTip(e, `<div class="t-h">${esc(g.label)} · ${keys[k]}</div><b class="num ${cls(g.vals[k])}">${pct(g.vals[k], 1)}</b>`); }); r.addEventListener("mouseleave", hideTip); });
  }

  /* tools page */
  let cmpSel = store.get("cmp", ["MU", "PLTR", "LLY", "SPY"]), cmpPer = "pick";
  let alerts = store.get("alerts", []);
  const ALL = () => ROWS.filter((r) => r.listed).concat(EROWS, Object.values(BROWS));
  const findRow = (id) => ALL().find((r) => r.id === id) || ROWS.find((r) => r.id === id);
  function renderTools() {
    const el = $("#page-tools");
    const opts = ALL().map((r) => `<option value="${esc(r.id)}">${esc(displayTicker(r))} — ${esc(r.name || r.short)}</option>`).join("");
    el.innerHTML = `
      <div class="grid g2e">
        <div class="card" id="simCard"><div class="card-h"><div><h3>${t("sim_t")}</h3><p>${t("sim_s")}</p></div></div>
          <div class="form" style="grid-template-columns:1fr 1.4fr">
            <label class="field">${t("amount")}<input id="simAmt" type="number" min="100" step="100" value="${store.get("simAmt", 10000)}"></label>
            <label class="field">${t("basket")}<select id="simBasket"><option value="all">${t("b_all")}</option>${SECTORS.map((s) => `<option value="s:${s.key}">${secName(s.key)}</option>`).join("")}<option value="watch">★ ${t("b_watch")}</option><option value="etf">${t("b_etf")}</option></select></label>
          </div>
          <div id="simOut" style="margin-top:16px"></div>
        </div>
        <div class="card" id="cmpCard"><div class="card-h"><div><h3>${t("cmp_t")}</h3><p>${t("cmp_s")}</p></div><div class="seg" id="cmpPer">${periodBtns(cmpPer)}</div></div>
          <div class="toolbar" style="margin-bottom:10px"><select class="btn" id="cmpAdd" style="flex:1"><option value="">+ ${t("cmp_t")}…</option>${opts}</select></div>
          <div class="chips" id="cmpChips" style="margin-bottom:10px"></div>
          <div class="chart" id="cmpChart"></div>
        </div>
      </div>
      <div class="grid g2e">
        <div class="card" id="alertCard"><div class="card-h"><div><h3>${t("al_t")}</h3><p>${t("al_s")}</p></div></div>
          <div class="form" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));align-items:end">
            <label class="field">${t("h_ticker")}<select id="alSym">${opts}</select></label>
            <label class="field">&nbsp;<select id="alOp"><option value="above">${t("above")}</option><option value="below">${t("below")}</option></select></label>
            <label class="field">${t("h_price")}<input id="alPx" type="number" step="0.01"></label>
            <button class="btn gold" id="alAdd">${t("al_add")}</button>
          </div>
          <div id="alList" style="margin-top:12px"></div>
        </div>
        <div class="card" id="statsCard"><div class="card-h"><div><h3>${lang === "ar" ? "ملخص الأداء" : "Performance summary"}</h3><p>${t("since_pick")} · ${fmtDate(PICK)}</p></div></div><div id="statsBody"></div></div>
      </div>`;
    const sim = () => {
      const amt = Number($("#simAmt").value) || 0, b = $("#simBasket").value; store.set("simAmt", amt);
      let set = b === "etf" ? EROWS : ROWS.filter((r) => r.listed);
      if (b.startsWith("s:")) set = set.filter((r) => r.sector === b.slice(2));
      if (b === "watch") set = set.filter((r) => watch.has(r.id));
      set = set.filter((r) => isNum(r.since));
      if (!set.length) { $("#simOut").innerHTML = `<div class="empty">—</div>`; return; }
      const each = amt / set.length, vals = set.map((r) => ({ r, v: each * (1 + r.since) })).sort((a, b) => b.v - a.v);
      const tot = vals.reduce((s, x) => s + x.v, 0), pl = tot - amt;
      $("#simOut").innerHTML = `<div class="stat-grid"><div class="stat"><small>${t("value_now")}</small><b class="res-big num">${money(tot)}</b></div><div class="stat"><small>${t("pnl")}</small><b class="res-big num ${cls(pl)}">${pl >= 0 ? "+" : "−"}${money(Math.abs(pl))}</b><div class="num ${cls(pl)}">${pct(amt ? pl / amt : null)}</div></div></div><div style="max-height:220px;overflow:auto;margin-top:12px">${vals.map((x) => `<div class="alert-row" data-open="${esc(x.r.id)}" style="cursor:pointer">${logo(x.r, "sm")}<b>${esc(displayTicker(x.r))}</b><span class="muted">${money(each)} →</span><b class="num x ${cls(x.r.since)}">${money(x.v)}</b></div>`).join("")}</div>`;
    };
    $("#simAmt").oninput = sim; $("#simBasket").onchange = sim; sim();
    const cmp = () => {
      cmpSel = cmpSel.filter((id) => findRow(id)).slice(0, 5); store.set("cmp", cmpSel);
      const colors = ["#d4af37", "#3b82f6", "#10b981", "#a855f7", "#f97316"];
      $("#cmpChips").innerHTML = cmpSel.map((id, i) => `<button class="chip on" data-rm="${esc(id)}"><i style="background:${colors[i]}"></i>${esc(displayTicker(findRow(id)))} ✕</button>`).join("");
      $$("#cmpChips [data-rm]").forEach((b) => b.onclick = () => { cmpSel = cmpSel.filter((x) => x !== b.dataset.rm); cmp(); });
      lineChart($("#cmpChart"), cmpSel.map((id, i) => ({ name: displayTicker(findRow(id)), color: colors[i], pts: relSeries(findRow(id), periodFrom(cmpPer)) })), { pct: true, height: 260, area: false });
    };
    $("#cmpAdd").onchange = (e) => { const v = e.target.value; if (v && !cmpSel.includes(v)) { cmpSel.push(v); if (cmpSel.length > 5) cmpSel.shift(); } e.target.value = ""; cmp(); };
    $$("#cmpPer button").forEach((b) => b.onclick = () => { cmpPer = b.dataset.p; $$("#cmpPer button").forEach((x) => x.classList.toggle("on", x === b)); cmp(); });
    cmp();
    $("#alSym").onchange = () => { const r = findRow($("#alSym").value); $("#alPx").value = r && isNum(r.price) ? r.price.toFixed(2) : ""; };
    $("#alSym").onchange();
    $("#alAdd").onclick = () => { const px = Number($("#alPx").value); if (!px) return; alerts.push({ id: $("#alSym").value, op: $("#alOp").value, px, hit: false }); store.set("alerts", alerts); drawAlerts(); if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); };
    drawAlerts();
    const live = ROWS.filter((r) => r.listed && isNum(r.since)), med = live.map((r) => r.since).sort((a, b) => a - b);
    const median = med.length ? (med.length % 2 ? med[(med.length - 1) / 2] : (med[med.length / 2 - 1] + med[med.length / 2]) / 2) : null;
    const sd = live.length > 1 ? Math.sqrt(live.reduce((s, r) => s + Math.pow(r.since - PORT.ret, 2), 0) / (live.length - 1)) : null;
    const etfAvg = EROWS.filter((e) => isNum(e.since)); const ea = etfAvg.length ? etfAvg.reduce((s, e) => s + e.since, 0) / etfAvg.length : null;
    $("#statsBody").innerHTML = `<div class="stat-grid">${[[t("k_port"), pct(PORT.ret), cls(PORT.ret)], [lang === "ar" ? "الوسيط" : "Median pick", pct(median), cls(median)], ["S&P 500", pct(PORT.spy), cls(PORT.spy)], ["Nasdaq 100", pct(PORT.qqq), cls(PORT.qqq)], [t("k_alpha"), pct(PORT.alpha), cls(PORT.alpha)], [lang === "ar" ? "متوسط الصناديق الشرعية" : "Sharia ETFs (avg)", pct(ea), cls(ea)], [lang === "ar" ? "التشتت (انحراف معياري)" : "Dispersion (st. dev.)", pct(sd), ""], [t("k_hit"), PORT.n ? Math.round((PORT.winners / PORT.n) * 100) + "%" : "—", ""], [t("k_dd"), pct(PORT.dd), PORT.dd < 0 ? "down" : ""]].map(([l, v, c]) => `<div class="stat"><small>${l}</small><b class="num ${c}">${v}</b></div>`).join("")}</div>`;
  }
  function drawAlerts() {
    const el = $("#alList"); if (!el) return;
    el.innerHTML = alerts.length ? alerts.map((a, i) => { const r = findRow(a.id); return `<div class="alert-row">${r ? logo(r, "sm") : ""}<b>${esc(r ? displayTicker(r) : a.id)}</b><span class="muted">${t(a.op)} ${money(a.px, r && r.ccy)}</span><span class="num muted">${r ? money(r.price, r.ccy) : ""}</span>${a.hit ? `<span class="pill up">✓</span>` : ""}<button class="icon-btn x" data-del="${i}" aria-label="Delete"><svg viewBox="0 0 24 24"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg></button></div>`; }).join("") : `<div class="muted" style="padding:10px 0">${t("al_none")}</div>`;
    $$("[data-del]", el).forEach((b) => b.onclick = () => { alerts.splice(Number(b.dataset.del), 1); store.set("alerts", alerts); drawAlerts(); });
  }
  function checkAlerts() {
    let changed = false;
    alerts.forEach((a) => {
      const r = findRow(a.id); if (!r || !isNum(r.price) || a.hit) return;
      if ((a.op === "above" && r.price >= a.px) || (a.op === "below" && r.price <= a.px)) {
        a.hit = true; changed = true;
        const msg = t("al_hit", displayTicker(r), t(a.op).toLowerCase(), money(a.px, r.ccy));
        toast("🔔 " + msg);
        if ("Notification" in window && Notification.permission === "granted") new Notification("IGOUDAR RESEARCH 2027", { body: msg });
      }
    });
    if (changed) { store.set("alerts", alerts); drawAlerts(); }
  }

  /* ---------- detail drawer ---------- */
  let dPer = "pick";
  function openDetail(id) {
    const r = findRow(id); if (!r) return;
    const body = $("#drawerBody"), isEtf = ETFS.some((e) => e.id === id);
    const gfUrl = r.gf ? "https://www.google.com/finance/quote/" + (r.gf.includes(":") ? r.gf.split(":").reverse().join(":") : r.gf) : null;
    if (!r.listed) {
      body.innerHTML = `<div class="d-head">${logo(r, "lg")}<div><h2>${esc(r.name)}</h2><p>${secName(r.sector)}</p></div></div><div class="card muted">${t("private")}</div>`;
    } else {
      const fromHigh = isNum(r.q.high52) && isNum(r.price) ? r.price / r.q.high52 - 1 : null;
      body.innerHTML = `
        <div class="d-head">${logo(r, "lg")}<div><h2>${esc(r.name || r.short)}</h2><p>${esc(displayTicker(r))} · ${isEtf ? esc(r.board) : secName(r.sector)}${r.ccy !== "USD" ? " · " + esc(r.ccy) : ""}</p></div></div>
        <div class="d-price"><span class="px num">${money(r.price, r.ccy)}</span><span class="num ${cls(r.day)}">${pct(r.day)} ${t("today")}</span></div>
        <div class="stat-grid">
          <div class="stat"><small>${t("h_since")}</small><b class="num ${cls(r.since)}">${pct(r.since)}</b></div>
          <div class="stat"><small>${t("h_pick")} · ${fmtDate(r.baseDate, { day: "numeric", month: "short" })}</small><b class="num">${money(r.base, r.ccy)}</b></div>
          <div class="stat"><small>${t("h_ytd")}</small><b class="num ${cls(r.ytd)}">${pct(r.ytd)}</b></div>
          <div class="stat"><small>${t("vs_spy")}</small><b class="num ${cls(isNum(r.since) && isNum(PORT.spy) ? r.since - PORT.spy : null)}">${isNum(r.since) && isNum(PORT.spy) ? pct(r.since - PORT.spy) : "—"}</b></div>
        </div>
        <div class="d-sec"><div class="card-h" style="margin-bottom:8px"><h4 style="margin:0">${t("d_chart")}</h4><div class="seg" id="dPer">${periodBtns(dPer)}</div></div><div class="chart" id="dChart"></div></div>
        <div class="d-sec"><h4>${t("d_stats")}</h4><div class="stat-grid">
          ${[[t("prev_close"), money(r.q.closeyest, r.ccy)], [t("h52"), money(r.q.high52, r.ccy)], [t("l52"), money(r.q.low52, r.ccy)], [t("from_high"), pct(fromHigh)], [t("h_mcap"), compact(r.q.marketcap)], [t("h_pe"), isNum(r.q.pe) ? r.q.pe.toFixed(1) : "—"], [t("eps"), isNum(r.q.eps) ? r.q.eps.toFixed(2) : "—"], [t("vol"), compact(r.q.volume)], [t("currency"), esc(r.ccy)]].map(([l, v]) => `<div class="stat"><small>${l}</small><b class="num">${v}</b></div>`).join("")}
        </div></div>
        <div class="d-sec card"><h4>${t("calc_t")}</h4><p class="muted" style="margin:-4px 0 10px;font-size:12px">${t("calc_s")} (${money(r.base, r.ccy)})</p>
          <div class="form" style="grid-template-columns:1fr 1fr 1fr;align-items:end"><label class="field">${t("amount")} (${esc(r.ccy)})<input id="dAmt" type="number" value="${store.get("dAmt", 1000)}" step="100"></label><div class="stat"><small>${t("value_now")}</small><b class="num" id="dVal">—</b></div><div class="stat"><small>${t("pnl")}</small><b class="num" id="dPl">—</b></div></div>
        </div>
        ${gfUrl ? `<div class="d-sec"><a class="btn gold" href="${esc(gfUrl)}" target="_blank" rel="noopener">${t("d_open_gf")} ↗</a> <button class="btn" id="dStar">${watch.has(r.id) ? "★" : "☆"} ${t("watchlist")}</button></div>` : ""}`;
      const drawD = () => { const from = periodFrom(dPer); const pts = r.hist.filter((p) => p[0] >= (lastOnOrBefore(r.hist, from) || r.hist[0] || [""])[0]); lineChart($("#dChart"), [{ name: displayTicker(r), color: (pts.length && pts[pts.length - 1][1] >= pts[0][1]) ? "#16c784" : "#ea3943", pts }], { ccy: r.ccy, height: 250, ref: r.base, refLabel: t("h_pick"), mark: dPer !== "pick" ? r.baseDate : null, markLabel: t("since_pick") }); };
      const calc = () => { const a = Number($("#dAmt").value) || 0; store.set("dAmt", a); const v = isNum(r.since) ? a * (1 + r.since) : null; $("#dVal").textContent = money(v, r.ccy); const pl = isNum(v) ? v - a : null; $("#dPl").textContent = isNum(pl) ? (pl >= 0 ? "+" : "−") + money(Math.abs(pl), r.ccy) : "—"; $("#dPl").className = "num " + cls(pl); };
      $("#drawer").classList.add("open");
      requestAnimationFrame(drawD);
      $$("#dPer button").forEach((b) => b.onclick = () => { dPer = b.dataset.p; $$("#dPer button").forEach((x) => x.classList.toggle("on", x === b)); drawD(); });
      $("#dAmt").oninput = calc; calc();
      const sb = $("#dStar"); if (sb) sb.onclick = () => { toggleWatch(r.id); sb.textContent = (watch.has(r.id) ? "★ " : "☆ ") + t("watchlist"); };
    }
    $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false");
  }
  const closeDetail = () => { $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); };
  function toggleWatch(id) { watch.has(id) ? watch.delete(id) : watch.add(id); store.set("watch", [...watch]); }

  function toast(msg) { const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; $("#toasts").appendChild(d); setTimeout(() => d.remove(), 5000); }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const star = e.target.closest("[data-star]");
    if (star) { e.stopPropagation(); toggleWatch(star.dataset.star); star.classList.toggle("on"); if (ST.filter === "watch") drawStockBody(); return; }
    if (e.target.closest("[data-close]")) return closeDetail();
    const o = e.target.closest("[data-open]");
    if (o) { openDetail(o.dataset.open); $("#side").classList.remove("open"); }
  });
  document.addEventListener("mousemove", (e) => { const tl = e.target.closest(".tile[data-tip]"); if (tl) { const r = findRow(tl.dataset.open); showTip(e, `<div class="t-h">${esc(tl.dataset.tip)}</div><div class="t-r"><span>${t("h_since")}</span><b class="num ${cls(r.since)}">${pct(r.since)}</b></div><div class="t-r"><span>${t("today")}</span><b class="num ${cls(r.day)}">${pct(r.day)}</b></div><div class="t-r"><span>${t("h_price")}</span><b class="num">${money(r.price, r.ccy)}</b></div>`); } else if (!e.target.closest(".chart svg, [data-bin], rect[data-g]")) hideTip(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDetail(); if (e.key === "/" && page === "stocks" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); $("#q").focus(); } });
  $("#refreshBtn").onclick = () => load(true);
  $("#langBtn").onclick = () => { lang = lang === "ar" ? "en" : "ar"; store.set("lang", lang); render(); };
  $("#themeBtn").onclick = () => { applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); render(); };
  $("#printBtn").onclick = () => window.print();
  $("#menuBtn").onclick = () => $("#side").classList.toggle("open");
  const route = () => { const p = (location.hash || "#overview").slice(1); page = TITLES[p] ? p : "overview"; closeDetail(); $("#side").classList.remove("open"); render(); window.scrollTo(0, 0); };
  window.addEventListener("hashchange", route);
  let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(render, 200); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - lastLoad > CFG.REFRESH_MINUTES * 60000) load(); });

  applyTheme(store.get("theme", "dark"));
  page = TITLES[(location.hash || "#overview").slice(1)] ? location.hash.slice(1) : "overview";
  compute(); render(); load();
  setInterval(tick, 1000);
})();

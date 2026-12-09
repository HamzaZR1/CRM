/* IGOUDAR RESEARCH 2027 — the published picks.
 * id      : key used everywhere (must match the Apps Script list)
 * gf      : symbol as GOOGLEFINANCE() expects it
 * logo    : ticker for the logo service (exchange suffix for non-US)
 * domain  : company website, used as a logo fallback
 * listed  : false for private companies (shown, but not tracked)
 * pickPrice (optional): fixed entry price; otherwise the close on/before PICK_DATE is used
 */
window.IGR_SECTORS = [
  { key: "tech", en: "Information, Technology & Security", ar: "التكنولوجيا والمعلومات والأمن السيبراني", color: "#6366f1" },
  { key: "ind", en: "Industrials", ar: "الصناعة", color: "#f97316" },
  { key: "re", en: "Real Estate", ar: "العقارات", color: "#14b8a6" },
  { key: "mat", en: "Materials", ar: "المواد الأساسية", color: "#a3a635" },
  { key: "fin", en: "Financials", ar: "القطاع المالي", color: "#3b82f6" },
  { key: "hc", en: "Health Care", ar: "الرعاية الصحية", color: "#ec4899" },
  { key: "en", en: "Energy", ar: "الطاقة", color: "#eab308" },
  { key: "cs", en: "Consumer Staples", ar: "السلع الاستهلاكية الأساسية", color: "#22c55e" },
  { key: "ut", en: "Utilities", ar: "المرافق العامة", color: "#06b6d4" },
];

window.IGR_STOCKS = [
  // Information, Technology & Security
  { id: "SNDK", name: "Sandisk", sector: "tech", gf: "NASDAQ:SNDK", logo: "SNDK", domain: "sandisk.com" },
  { id: "MU", name: "Micron Technology", sector: "tech", gf: "NASDAQ:MU", logo: "MU", domain: "micron.com" },
  { id: "CRWD", name: "CrowdStrike", sector: "tech", gf: "NASDAQ:CRWD", logo: "CRWD", domain: "crowdstrike.com" },
  { id: "PANW", name: "Palo Alto Networks", sector: "tech", gf: "NASDAQ:PANW", logo: "PANW", domain: "paloaltonetworks.com" },
  { id: "NET", name: "Cloudflare", sector: "tech", gf: "NYSE:NET", logo: "NET", domain: "cloudflare.com" },
  { id: "000660", name: "SK hynix", sector: "tech", gf: "KRX:000660", logo: "000660.KS", domain: "skhynix.com" },
  { id: "ZS", name: "Zscaler", sector: "tech", gf: "NASDAQ:ZS", logo: "ZS", domain: "zscaler.com" },
  { id: "FTNT", name: "Fortinet", sector: "tech", gf: "NASDAQ:FTNT", logo: "FTNT", domain: "fortinet.com" },
  { id: "TER", name: "Teradyne", sector: "tech", gf: "NASDAQ:TER", logo: "TER", domain: "teradyne.com" },
  { id: "TSM", name: "TSMC", sector: "tech", gf: "NYSE:TSM", logo: "TSM", domain: "tsmc.com" },
  { id: "APH", name: "Amphenol", sector: "tech", gf: "NYSE:APH", logo: "APH", domain: "amphenol.com" },
  { id: "PLTR", name: "Palantir Technologies", sector: "tech", gf: "NASDAQ:PLTR", logo: "PLTR", domain: "palantir.com" },
  { id: "META", name: "Meta Platforms", sector: "tech", gf: "NASDAQ:META", logo: "META", domain: "meta.com" },
  { id: "BB", name: "BlackBerry", sector: "tech", gf: "NYSE:BB", logo: "BB", domain: "blackberry.com" },
  { id: "GOOGL", name: "Alphabet (Google)", sector: "tech", gf: "NASDAQ:GOOGL", logo: "GOOGL", domain: "google.com" },
  { id: "VZ", name: "Verizon", sector: "tech", gf: "NYSE:VZ", logo: "VZ", domain: "verizon.com" },
  { id: "GEN", name: "Gen Digital", sector: "tech", gf: "NASDAQ:GEN", logo: "GEN", domain: "gendigital.com" },
  { id: "QLYS", name: "Qualys", sector: "tech", gf: "NASDAQ:QLYS", logo: "QLYS", domain: "qualys.com" },
  { id: "OKTA", name: "Okta", sector: "tech", gf: "NASDAQ:OKTA", logo: "OKTA", domain: "okta.com" },
  { id: "DDOG", name: "Datadog", sector: "tech", gf: "NASDAQ:DDOG", logo: "DDOG", domain: "datadoghq.com" },
  { id: "ANTHROPIC", name: "Anthropic", sector: "tech", listed: false, domain: "anthropic.com" },

  // Industrials
  { id: "FIX", name: "Comfort Systems USA", sector: "ind", gf: "NYSE:FIX", logo: "FIX", domain: "comfortsystemsusa.com" },
  { id: "GEV", name: "GE Vernova", sector: "ind", gf: "NYSE:GEV", logo: "GEV", domain: "gevernova.com" },
  { id: "ABBN", name: "ABB", sector: "ind", gf: "SWX:ABBN", logo: "ABBN.SW", domain: "abb.com" },
  { id: "WM", name: "Waste Management", sector: "ind", gf: "NYSE:WM", logo: "WM", domain: "wm.com" },
  { id: "ETN", name: "Eaton", sector: "ind", gf: "NYSE:ETN", logo: "ETN", domain: "eaton.com" },
  { id: "SIE", name: "Siemens", sector: "ind", gf: "ETR:SIE", logo: "SIE.DE", domain: "siemens.com" },

  // Real Estate
  { id: "WELL", name: "Welltower", sector: "re", gf: "NYSE:WELL", logo: "WELL", domain: "welltower.com" },
  { id: "PSA", name: "Public Storage", sector: "re", gf: "NYSE:PSA", logo: "PSA", domain: "publicstorage.com" },
  { id: "SPG", name: "Simon Property Group", sector: "re", gf: "NYSE:SPG", logo: "SPG", domain: "simon.com" },
  { id: "VTR", name: "Ventas", sector: "re", gf: "NYSE:VTR", logo: "VTR", domain: "ventasreit.com" },
  { id: "O", name: "Realty Income", sector: "re", gf: "NYSE:O", logo: "O", domain: "realtyincome.com" },
  { id: "DLR", name: "Digital Realty", sector: "re", gf: "NYSE:DLR", logo: "DLR", domain: "digitalrealty.com" },

  // Materials
  { id: "NUE", name: "Nucor", sector: "mat", gf: "NYSE:NUE", logo: "NUE", domain: "nucor.com" },
  { id: "GMIN", name: "G Mining Ventures", sector: "mat", gf: "TSE:GMIN", logo: "GMIN.TO", domain: "gmin.gold" },
  { id: "NEM", name: "Newmont", sector: "mat", gf: "NYSE:NEM", logo: "NEM", domain: "newmont.com" },
  { id: "SHW", name: "Sherwin-Williams", sector: "mat", gf: "NYSE:SHW", logo: "SHW", domain: "sherwin-williams.com" },
  { id: "SCCO", name: "Southern Copper", sector: "mat", gf: "NYSE:SCCO", logo: "SCCO", domain: "southernperu.com" },

  // Financials
  { id: "IBN", name: "ICICI Bank", sector: "fin", gf: "NYSE:IBN", logo: "IBN", domain: "icicibank.com" },
  { id: "V", name: "Visa", sector: "fin", gf: "NYSE:V", logo: "V", domain: "visa.com" },
  { id: "AJG", name: "Arthur J. Gallagher", sector: "fin", gf: "NYSE:AJG", logo: "AJG", domain: "ajg.com" },
  { id: "BAC", name: "Bank of America", sector: "fin", gf: "NYSE:BAC", logo: "BAC", domain: "bankofamerica.com" },
  { id: "SCHW", name: "Charles Schwab", sector: "fin", gf: "NYSE:SCHW", logo: "SCHW", domain: "schwab.com" },
  { id: "BRK.B", name: "Berkshire Hathaway", sector: "fin", gf: "NYSE:BRK.B", logo: "BRK-B", domain: "berkshirehathaway.com" },

  // Health Care
  { id: "CDNA", name: "CareDx", sector: "hc", gf: "NASDAQ:CDNA", logo: "CDNA", domain: "caredx.com" },
  { id: "CNC", name: "Centene", sector: "hc", gf: "NYSE:CNC", logo: "CNC", domain: "centene.com" },
  { id: "BTSG", name: "BrightSpring Health", sector: "hc", gf: "NASDAQ:BTSG", logo: "BTSG", domain: "brightspringhealth.com" },
  { id: "LLY", name: "Eli Lilly", sector: "hc", gf: "NYSE:LLY", logo: "LLY", domain: "lilly.com" },
  { id: "ENSG", name: "The Ensign Group", sector: "hc", gf: "NASDAQ:ENSG", logo: "ENSG", domain: "ensigngroup.net" },
  { id: "VRTX", name: "Vertex Pharmaceuticals", sector: "hc", gf: "NASDAQ:VRTX", logo: "VRTX", domain: "vrtx.com" },

  // Energy
  { id: "MPC", name: "Marathon Petroleum", sector: "en", gf: "NYSE:MPC", logo: "MPC", domain: "marathonpetroleum.com" },
  { id: "VLO", name: "Valero Energy", sector: "en", gf: "NYSE:VLO", logo: "VLO", domain: "valero.com" },
  { id: "PSX", name: "Phillips 66", sector: "en", gf: "NYSE:PSX", logo: "PSX", domain: "phillips66.com" },
  { id: "LNG", name: "Cheniere Energy", sector: "en", gf: "LNG", logo: "LNG", domain: "cheniere.com" },

  // Consumer Staples
  { id: "COST", name: "Costco Wholesale", sector: "cs", gf: "NASDAQ:COST", logo: "COST", domain: "costco.com" },
  { id: "PG", name: "Procter & Gamble", sector: "cs", gf: "NYSE:PG", logo: "PG", domain: "pg.com" },
  { id: "WMT", name: "Walmart", sector: "cs", gf: "WMT", logo: "WMT", domain: "walmart.com" },

  // Utilities
  { id: "IBE", name: "Iberdrola", sector: "ut", gf: "BME:IBE", logo: "IBE.MC", domain: "iberdrola.com" },
  { id: "AEP", name: "American Electric Power", sector: "ut", gf: "NASDAQ:AEP", logo: "AEP", domain: "aep.com" },
  { id: "NEE", name: "NextEra Energy", sector: "ut", gf: "NYSE:NEE", logo: "NEE", domain: "nexteraenergy.com" },
];

/* Sharia-compliant ETFs. y2024 / y2025 / y2026pub are the figures published with the picks. */
window.IGR_ETFS = [
  { id: "SPUS", name: "SP Funds S&P 500 Sharia Industry Exclusions ETF", short: "SP Funds S&P 500 Shariah", gf: "NYSEARCA:SPUS", logo: "SPUS", domain: "sp-funds.com", board: "Minhaj Advisory · MSCI ESG AA", y2024: 26.5, y2025: 24.5, y2026pub: 9.4, region: "USA" },
  { id: "HLAL", name: "Wahed FTSE USA Shariah ETF", short: "Wahed FTSE USA Shariah", gf: "NASDAQ:HLAL", logo: "HLAL", domain: "wahedinvest.com", board: "Yasaar Limited (quarterly audit)", y2024: 18.7, y2025: 19.5, y2026pub: 8.2, region: "USA" },
  { id: "IGDA", name: "Invesco Dow Jones Islamic Global Developed Markets UCITS ETF", short: "Invesco DJ Islamic Developed", gf: "LON:IGDA", logo: "IGDA.L", domain: "invesco.com", board: "DJ Islamic Market Sharia Board", y2024: 18.2, y2025: 19.8, y2026pub: 9.0, region: "Developed markets" },
  { id: "UMMA", name: "Wahed Dow Jones Islamic World ETF", short: "Wahed DJ Islamic World", gf: "NASDAQ:UMMA", logo: "UMMA", domain: "wahedinvest.com", board: "Wahed Board / Yasaar Limited", y2024: 4.7, y2025: 11.4, y2026pub: 12.1, region: "World ex-US" },
  { id: "ISDE", name: "iShares MSCI EM Islamic UCITS ETF", short: "iShares MSCI EM Islamic", gf: "LON:ISDE", logo: "ISDE.L", domain: "ishares.com", board: "MSCI Sharia Advisory Board", y2024: -3.9, y2025: 30.2, y2026pub: 17.9, region: "Emerging markets" },
];

/* Benchmarks drawn against the picks. */
window.IGR_BENCH = [
  { id: "SPY", name: "S&P 500 (SPY)", gf: "NYSEARCA:SPY" },
  { id: "QQQ", name: "Nasdaq 100 (QQQ)", gf: "NASDAQ:QQQ" },
];

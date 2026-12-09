/**
 * IGOUDAR RESEARCH 2027 — Google Finance price feed.
 *
 * Paste this file into a new Google Sheet (Extensions → Apps Script), run setup() once,
 * then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * The dashboard reads the web-app URL. Every price comes from GOOGLEFINANCE().
 */

var PICK_DATE = '2026-12-05';     // date the picks were shared with clients
var HISTORY_FROM = '2025-12-01';  // history kept for YTD / 1Y charts
var YTD_BASE = '2025-12-31';

// id | GOOGLEFINANCE symbol. Keep in sync with picks.js.
var SYMBOLS = [
  ['SNDK','NASDAQ:SNDK'],['MU','NASDAQ:MU'],['CRWD','NASDAQ:CRWD'],['PANW','NASDAQ:PANW'],['NET','NYSE:NET'],
  ['000660','KRX:000660'],['ZS','NASDAQ:ZS'],['FTNT','NASDAQ:FTNT'],['TER','NASDAQ:TER'],['TSM','NYSE:TSM'],
  ['APH','NYSE:APH'],['PLTR','NASDAQ:PLTR'],['META','NASDAQ:META'],['BB','NYSE:BB'],['GOOGL','NASDAQ:GOOGL'],
  ['VZ','NYSE:VZ'],['GEN','NASDAQ:GEN'],['QLYS','NASDAQ:QLYS'],['OKTA','NASDAQ:OKTA'],['DDOG','NASDAQ:DDOG'],
  ['FIX','NYSE:FIX'],['GEV','NYSE:GEV'],['ABBN','SWX:ABBN'],['WM','NYSE:WM'],['ETN','NYSE:ETN'],['SIE','ETR:SIE'],
  ['WELL','NYSE:WELL'],['PSA','NYSE:PSA'],['SPG','NYSE:SPG'],['VTR','NYSE:VTR'],['O','NYSE:O'],['DLR','NYSE:DLR'],
  ['NUE','NYSE:NUE'],['GMIN','TSE:GMIN'],['NEM','NYSE:NEM'],['SHW','NYSE:SHW'],['SCCO','NYSE:SCCO'],
  ['IBN','NYSE:IBN'],['V','NYSE:V'],['AJG','NYSE:AJG'],['BAC','NYSE:BAC'],['SCHW','NYSE:SCHW'],['BRK.B','NYSE:BRK.B'],
  ['CDNA','NASDAQ:CDNA'],['CNC','NYSE:CNC'],['BTSG','NASDAQ:BTSG'],['LLY','NYSE:LLY'],['ENSG','NASDAQ:ENSG'],['VRTX','NASDAQ:VRTX'],
  ['MPC','NYSE:MPC'],['VLO','NYSE:VLO'],['PSX','NYSE:PSX'],['LNG','LNG'],
  ['COST','NASDAQ:COST'],['PG','NYSE:PG'],['WMT','WMT'],
  ['IBE','BME:IBE'],['AEP','NASDAQ:AEP'],['NEE','NYSE:NEE'],
  // ETFs
  ['SPUS','NYSEARCA:SPUS'],['HLAL','NASDAQ:HLAL'],['IGDA','LON:IGDA'],['UMMA','NASDAQ:UMMA'],['ISDE','LON:ISDE'],
  // Benchmarks
  ['SPY','NYSEARCA:SPY'],['QQQ','NASDAQ:QQQ']
];

var ATTRS = ['price','changepct','closeyest','high52','low52','marketcap','pe','eps','volume','currency','name','tradetime'];

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setRecalculationInterval(SpreadsheetApp.RecalculationInterval.HOUR);

  var q = sheet_(ss, 'Quotes');
  q.clear();
  q.getRange(1, 1, 1, ATTRS.length + 2).setValues([['id', 'symbol'].concat(ATTRS)]).setFontWeight('bold');
  var rows = SYMBOLS.map(function (s, i) {
    var r = i + 2;
    return [s[0], s[1]].concat(ATTRS.map(function (a) {
      return '=IFERROR(GOOGLEFINANCE($B' + r + ',"' + a + '"),"")';
    }));
  });
  q.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  q.setFrozenRows(1);

  var h = sheet_(ss, 'History');
  h.clear();
  if (h.getMaxColumns() < SYMBOLS.length * 2) h.insertColumnsAfter(h.getMaxColumns(), SYMBOLS.length * 2 - h.getMaxColumns());
  var from = HISTORY_FROM.split('-');
  SYMBOLS.forEach(function (s, i) {
    var c = i * 2 + 1;
    h.getRange(1, c).setValue(s[0]);
    h.getRange(2, c).setFormula('=IFERROR(GOOGLEFINANCE("' + s[1] + '","close",DATE(' + from[0] + ',' + Number(from[1]) + ',' + Number(from[2]) + '),TODAY()+1,"DAILY"),"")');
  });

  var log = sheet_(ss, 'Log');
  if (log.getLastRow() === 0) log.appendRow(['time', 'portfolio_since_pick_pct', 'spy_since_pick_pct']);

  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('hourly').timeBased().everyHours(1).create();
  SpreadsheetApp.flush();
}

function sheet_(ss, name) { return ss.getSheetByName(name) || ss.insertSheet(name); }

/** Runs every hour: refreshes, caches the feed and logs the portfolio return. */
function hourly() {
  SpreadsheetApp.flush();
  var feed = build_();
  putCache_(JSON.stringify(feed));
  var ids = SYMBOLS.map(function (s) { return s[0]; });
  var bench = ['SPUS','HLAL','IGDA','UMMA','ISDE','SPY','QQQ'];
  var rets = [];
  ids.forEach(function (id) {
    if (bench.indexOf(id) >= 0) return;
    var r = ret_(feed, id); if (r !== null) rets.push(r);
  });
  if (!rets.length) return;
  var avg = rets.reduce(function (a, b) { return a + b; }, 0) / rets.length;
  sheet_(SpreadsheetApp.getActiveSpreadsheet(), 'Log').appendRow([new Date(), avg * 100, (ret_(feed, 'SPY') || 0) * 100]);
}

function ret_(feed, id) {
  var q = feed.quotes[id], hist = feed.history[id] || [];
  var base = null;
  for (var i = 0; i < hist.length; i++) if (hist[i][0] <= PICK_DATE) base = hist[i][1];
  var p = q && typeof q.price === 'number' ? q.price : null;
  return base && p ? p / base - 1 : null;
}

function doGet() {
  var json = getCache_();
  if (!json) { json = JSON.stringify(build_()); putCache_(json); }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function build_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tz = ss.getSpreadsheetTimeZone();
  var fmt = function (d) { return Utilities.formatDate(d, tz, 'yyyy-MM-dd'); };

  var q = ss.getSheetByName('Quotes').getDataRange().getValues();
  var head = q[0], quotes = {};
  for (var r = 1; r < q.length; r++) {
    var o = {};
    for (var c = 2; c < head.length; c++) {
      var v = q[r][c];
      if (v instanceof Date) v = v.toISOString();
      o[head[c]] = v === '' ? null : v;
    }
    quotes[q[r][0]] = o;
  }

  var h = ss.getSheetByName('History').getDataRange().getValues(), history = {};
  for (var col = 0; col + 1 < h[0].length; col += 2) {
    var id = h[0][col]; if (!id) continue;
    var pts = [];
    for (var row = 2; row < h.length; row++) {
      var d = h[row][col], v2 = h[row][col + 1];
      if (d instanceof Date && typeof v2 === 'number') pts.push([fmt(d), Math.round(v2 * 10000) / 10000]);
    }
    history[id] = pts;
  }

  var logSheet = ss.getSheetByName('Log'), log = [];
  if (logSheet && logSheet.getLastRow() > 1) {
    var lv = logSheet.getRange(2, 1, logSheet.getLastRow() - 1, 3).getValues();
    log = lv.slice(-24 * 60).map(function (x) { return [x[0] instanceof Date ? x[0].toISOString() : x[0], x[1], x[2]]; });
  }

  return { source: 'Google Finance via Google Sheets', updated: new Date().toISOString(), pickDate: PICK_DATE, ytdBase: YTD_BASE, quotes: quotes, history: history, log: log };
}

// CacheService holds 100 KB per key, so the feed is split into chunks (55 min).
function putCache_(s) {
  var cache = CacheService.getScriptCache(), size = 90000, n = Math.ceil(s.length / size), o = { feed_n: String(n) };
  for (var i = 0; i < n; i++) o['feed_' + i] = s.substr(i * size, size);
  cache.putAll(o, 3300);
}
function getCache_() {
  var cache = CacheService.getScriptCache(), n = Number(cache.get('feed_n') || 0);
  if (!n) return null;
  var keys = []; for (var i = 0; i < n; i++) keys.push('feed_' + i);
  var got = cache.getAll(keys), out = '';
  for (var j = 0; j < n; j++) { if (got['feed_' + j] == null) return null; out += got['feed_' + j]; }
  return out;
}

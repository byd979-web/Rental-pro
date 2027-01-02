// Rental Pro → Google жадвал, «Учет бизнеса» кўринишида (v2, 25.12).
// Жадвал 19.12 даги «Учет бизнеса» нусхасидан ясалган. Скрипт ФАҚАТ пул катакларини ёзади:
//  - ойлик варақ: ҳар кун ҳар машинанинг «Карта» ва «Нал» катаги, пастида машина харажатлари (сумма | «кун.ой изоҳ»);
//  - «Расходы»: шу ойнинг блоки (Дата, Наличные, Карта, Итого, Комментарии, кимга);
//  - «Год»: шу ой қаторидаги формулалар.
// Формулалар, ранглар, «Осмотр», «Средний пробег», машина варақлари ва эски ойларга тегилмайди.
// FROM дан олдинги ойлар 19.12 даги нусхадагидек қолади. Суммалар минг сўмда (300 = 300 000 сўм).
// Пул катагини қўлда ўзгартирсангиз, кейинги юборишда Rental Pro'даги рақам қайта ёзилади.

var FROM = 2026 * 12 + 11; // 2026 декабр
var MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
var MONTHS_LOW = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
var KNOWN = { '188': 'Yuan Up', '808': 'Seagull 808', '889': 'Hongqi 889', '332': 'Seagull 332', '358': 'Hongqi 358', '260': 'Song Plus 260', '285': 'Hongqi 285', '738': 'BYD E2 738', '821': 'BYD E2 821', '056': 'Song Plus 056', '008': 'Seagull 008', '497': 'Song Plus 497' };
var EXP_TOP = 35, EXP_ROWS = 40, DAY_TOP = 3, DAY_LAST = 33, TOTAL_ROW = 34;
// Кунлик Excel учун калит. GitHub'даги нусхада бўш (экспорт ўчиқ); эганинг нусхасида махфий калит ёзилган.
var EXPORT_KEY = '';
var R_FIRST = 2025 * 12 + 9, R_STARTS = [1, 9, 17, 25, 34, 43, 52, 61, 70, 79, 88, 97, 106, 115, 124]; // «Расходы» блоклари (1-устундан)

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) return out_({ ok: false, error: 'busy' });
  try {
    var p = JSON.parse(e.postData.contents);
    if (p && p.app === 'rental-pro' && p.export) {
      if (!EXPORT_KEY || p.key !== EXPORT_KEY) return out_({ ok: false, error: 'key' });
      return out_(export_(SpreadsheetApp.getActiveSpreadsheet()));
    }
    if (!p || p.app !== 'rental-pro' || !Array.isArray(p.ops)) return out_({ ok: false, error: 'format' });
    build_(SpreadsheetApp.getActiveSpreadsheet(), p);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err).slice(0, 200) });
  } finally { lock.releaseLock(); }
}
// Кунлик Excel: шу жадвалнинг ўзини Excel (.xlsx) қилиб қайтаради. Фақат тўғри калит билан.
// Google бунинг учун Drive рухсатини сўрайди: DriveApp.getFiles() (бу сатр фақат рухсат учун, ишлатилмайди)
function export_(ss) {
  SpreadsheetApp.flush();
  var r = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + ss.getId() + '/export?format=xlsx', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return { ok: false, error: 'export ' + r.getResponseCode() };
  return { ok: true, name: ss.getName(), b64: Utilities.base64Encode(r.getBlob().getBytes()) };
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheetName_(y, m) {
  if ((y === 2025 && m >= 9) || (y === 2026 && m <= 8)) return MONTHS[m];
  return MONTHS[m] + ' ' + String(y).slice(2);
}
function k_(n) { return Math.round(n / 10) / 100; }
function isCash_(m) { return /нақд|нал|naqd|cash/i.test(m || ''); }
function plateNo_(plate) { var m = String(plate || '').match(/\d{3}/); return m ? m[0] : ''; }
function carName_(v) {
  var no = plateNo_(v.plate);
  if (no === '008' && /сотилган|эски/i.test(v.name)) return 'Song Plus 008';
  if (KNOWN[no]) return KNOWN[no];
  var nm = String(v.name || '').replace(/^byd\s+/i, '').replace(/\s+/g, ' ').trim();
  return (nm ? nm + ' ' : '') + (no || v.plate || v.id);
}
function dd_(s) { return s.slice(8, 10) + '.' + s.slice(5, 7); }
function col_(c) { var s = ''; while (c > 0) { var m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; }

function build_(ss, p) {
  var vById = {}; (p.vehicles || []).forEach(function (v) { vById[v.id] = v; });
  var contracts = {}; (p.contracts || []).forEach(function (c) { contracts[c.id] = c; });
  var props = {}; (p.properties || []).forEach(function (x) { props[x.id] = x.name; });
  var inv = {}; (p.investors || []).forEach(function (x) { inv[x.id] = x.name; });
  var placeOf = function (o) {
    if (o.vehicle && vById[o.vehicle]) return carName_(vById[o.vehicle]);
    var c = contracts[o.contract]; if (c && props[c.property]) return 'Уй: ' + props[c.property];
    return '';
  };
  var ok = function (o) { return !o.void && /^\d{4}-\d{2}-\d{2}$/.test(o.date) && o.amount > 0; };
  var months = {};
  // Include void-only months if their managed worksheet already exists, so the last deleted
  // entry also clears its old cell. Never create an empty month for a void-only record.
  var touch = function (o, field) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) return;
    if (ok(o)) { add_(months, o.date)[field].push(o); return; }
    if (o.void && ss.getSheetByName(sheetName_(+o.date.slice(0,4), +o.date.slice(5,7)-1))) add_(months, o.date);
  };
  (p.ops || []).forEach(function (o) { touch(o,'ops'); });
  (p.payouts || []).forEach(function (x) { touch(x,'pay'); });
  Object.keys(months).map(Number).sort(function (a, b) { return a - b; }).forEach(function (key) {
    if (key < FROM) return;
    var M = months[key];
    var sh = monthSheet_(ss, M);
    var tot = fillMonth_(sh, M, placeOf);
    var rx = fillExpenses_(ss, M, placeOf, inv);
    fillYear_(ss, M, sh.getName(), tot, rx);
  });
}
function add_(months, d) {
  var y = +d.slice(0, 4), m = +d.slice(5, 7) - 1, key = y * 12 + m;
  return months[key] = months[key] || { y: y, m: m, key: key, ops: [], pay: [] };
}

// Ой варағи йўқ бўлса (масалан «Январь 27»), энг охирги ой варағидан нусха олиниб, рақамлари тозаланади.
function monthSheet_(ss, M) {
  var name = sheetName_(M.y, M.m), sh = ss.getSheetByName(name);
  if (sh) return sh;
  var prev = null;
  for (var k = M.key - 1; k >= M.key - 24 && !prev; k--) prev = ss.getSheetByName(sheetName_(Math.floor(k / 12), k % 12));
  if (!prev) throw new Error('ой варағи топилмади: ' + name);
  sh = prev.copyTo(ss).setName(name);
  ss.setActiveSheet(sh); ss.moveActiveSheet(prev.getIndex() + 1);
  var g = groups_(sh);
  g.cars.forEach(function (c) { sh.getRange(DAY_TOP, c.col, DAY_LAST - DAY_TOP + 1, 2).clearContent(); sh.getRange(EXP_TOP, c.col, EXP_ROWS, 2).clearContent(); });
  sh.getRange(1, 1).setValue(MONTHS[M.m]);
  var days = new Date(M.y, M.m + 1, 0).getDate();
  for (var d = 1; d <= DAY_LAST - DAY_TOP + 1; d++) sh.getRange(DAY_TOP + d - 1, 1).setValue(d <= days ? new Date(M.y, M.m, d) : '');
  return sh;
}
// 1-қаторда машина номи, 2-қаторда «Карта» турган устунлар; «Итог карта» устуни
function groups_(sh) {
  var w = sh.getLastColumn(), r1 = sh.getRange(1, 1, 1, w).getValues()[0], r2 = sh.getRange(2, 1, 1, w).getValues()[0];
  var cars = [], total = 0;
  for (var c = 1; c < w; c++) {
    var h = String(r1[c] || '').trim();
    if (/^Итог карта/i.test(h)) { total = c + 1; break; }
    if (h && String(r2[c]).trim() === 'Карта') cars.push({ name: h, col: c + 1 });
  }
  return { cars: cars, total: total };
}
function same_(a, b) {
  var na = plateNo_(a), nb = plateNo_(b);
  if (na && nb) return na === nb && (na !== '008' || /song/i.test(a) === /song/i.test(b));
  return a.toLowerCase() === b.toLowerCase();
}
// Янги машина ёки уй: «Итог карта» олдига 3 устун қўшилади, жами формулалари янгиланади
function addGroup_(sh, g, name) {
  var at = g.total, from = g.cars[g.cars.length - 1].col;
  sh.insertColumnsBefore(at, 3);
  sh.getRange(1, from, TOTAL_ROW, 3).copyFormatToRange(sh, at, at + 2, 1, TOTAL_ROW);
  sh.getRange(1, at, 2, 3).setValues([[name, '', ''], ['Карта', 'Нал', 'Сумма']]);
  for (var r = DAY_TOP; r <= DAY_LAST; r++) sh.getRange(r, at + 2).setFormula('=+' + col_(at + 1) + r + '+' + col_(at) + r);
  for (var j = 0; j < 3; j++) sh.getRange(TOTAL_ROW, at + j).setFormula('=SUM(' + col_(at + j) + '2:' + col_(at + j) + DAY_LAST + ')');
  var g2 = groups_(sh), T = g2.total;
  for (var r2 = DAY_TOP; r2 <= TOTAL_ROW; r2++) { // «Итог» қатори ҳам (34-қатор)
    sh.getRange(r2, T).setFormula('=' + g2.cars.map(function (c) { return col_(c.col) + r2; }).join('+'));
    sh.getRange(r2, T + 1).setFormula('=' + g2.cars.map(function (c) { return col_(c.col + 1) + r2; }).join('+'));
  }
  return g2;
}
function fillMonth_(sh, M, placeOf) {
  var g = groups_(sh), days = new Date(M.y, M.m + 1, 0).getDate();
  var inc = {}, exp = {}, names = [];
  M.ops.forEach(function (o) {
    var pl = placeOf(o); if (!pl) return;
    if (o.kind === 'in') { if (names.indexOf(pl) < 0) names.push(pl); var k = pl + '|' + (+o.date.slice(8, 10)) + '|' + (isCash_(o.method) ? 1 : 0); inc[k] = (inc[k] || 0) + o.amount; }
    else (exp[pl] = exp[pl] || []).push(o);
  });
  names.forEach(function (n) { if (!g.cars.some(function (c) { return same_(c.name, n); })) g = addGroup_(sh, g, n); });
  g.cars.forEach(function (c) {
    var pl = null; names.concat(Object.keys(exp)).forEach(function (n) { if (same_(c.name, n)) pl = n; });
    var known = pl || Object.keys(KNOWN).some(function (no) { return same_(c.name, KNOWN[no]); });
    if (!known) return; // номи таниш бўлмаган устунга тегилмайди
    var vals = [];
    for (var d = 1; d <= DAY_LAST - DAY_TOP + 1; d++) {
      var a = d <= days && pl ? inc[pl + '|' + d + '|0'] : 0, b = d <= days && pl ? inc[pl + '|' + d + '|1'] : 0;
      vals.push([a ? k_(a) : '', b ? k_(b) : '']);
    }
    sh.getRange(DAY_TOP, c.col, vals.length, 1).setValues(vals.map(function (x) { return [x[0]]; }));
    sh.getRange(DAY_TOP, c.col + 1, vals.length, 1).setValues(vals.map(function (x) { return [x[1]]; }));
    // «Сумма» катаги ҳар кун учун формула бўлсин (19.12 нусхада баъзи кунларда формула йўқ эди, шунда жами нотўғри чиқарди)
    var f = []; for (var r = DAY_TOP; r <= DAY_LAST; r++) f.push(['=+' + col_(c.col + 1) + r + '+' + col_(c.col) + r]);
    sh.getRange(DAY_TOP, c.col + 2, f.length, 1).setFormulas(f);
    var ex = (pl && exp[pl] || []).slice(0, EXP_ROWS), rows = [];
    for (var i = 0; i < EXP_ROWS; i++) { var o = ex[i]; rows.push(o ? [k_(o.amount), dd_(o.date) + ' ' + [o.type, o.note].filter(String).join(' ') + (isCash_(o.method) ? ' (нал)' : '')] : ['', '']); }
    sh.getRange(EXP_TOP, c.col, EXP_ROWS, 2).setValues(rows);
  });
  return { card: col_(g.total) + TOTAL_ROW, cash: col_(g.total + 1) + TOTAL_ROW };
}
// «Расходы»: шу ой блоки. Ҳамма чиқим (машина, уй, бошқа) ва инвесторга ўтказмалар.
function fillExpenses_(ss, M, placeOf, inv) {
  var sh = ss.getSheetByName('Расходы'); if (!sh) return null;
  var i = M.key - R_FIRST; if (i < 0) return null;
  var s = i < R_STARTS.length ? R_STARTS[i] : R_STARTS[R_STARTS.length - 1] + 9 * (i - R_STARTS.length + 1);
  var list = M.ops.filter(function (o) { return o.kind === 'out'; }).map(function (o) { return { d: o.date, a: o.amount, cash: isCash_(o.method), t: [o.type, o.note].filter(String).join(' '), w: placeOf(o) || o.type || '' }; })
    .concat(M.pay.map(function (x) { return { d: x.date, a: x.amount, cash: isCash_(x.method), t: ['Инвесторга', x.note].filter(String).join(' '), w: 'Инвестор: ' + (inv[x.investor] || '') }; }))
    .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
  var H = Math.max(sh.getLastRow(), list.length + 3), rows = [];
  for (var r = 0; r < H - 1; r++) rows.push(['', '', '', '', '', '']);
  list.forEach(function (x, n) {
    rows[n] = [new Date(+x.d.slice(0, 4), +x.d.slice(5, 7) - 1, +x.d.slice(8, 10)), x.cash ? k_(x.a) : '', x.cash ? '' : k_(x.a), '=' + col_(s + 1) + (n + 2) + '+' + col_(s + 2) + (n + 2), x.t, x.w];
  });
  var t = list.length + 2;
  rows[t - 2] = ['Итог', '=SUM(' + col_(s + 1) + '2:' + col_(s + 1) + (t - 1) + ')', '=SUM(' + col_(s + 2) + '2:' + col_(s + 2) + (t - 1) + ')', '=' + col_(s + 1) + t + '+' + col_(s + 2) + t, '', ''];
  sh.getRange(1, s, 1, 5).setValues([[i === 0 ? MONTHS_LOW[M.m] : 'Дата', 'Наличные', 'Карта', 'Итого', 'Комментарии']]);
  sh.getRange(2, s, rows.length, 6).setValues(rows);
  sh.getRange(2, s, rows.length, 1).setNumberFormat('dd.MM.yyyy');
  return { cash: "'Расходы'!" + col_(s + 1) + t, card: "'Расходы'!" + col_(s + 2) + t };
}
// «Год»: шу ой қатори. Йил блоки бўлмаса тегилмайди.
function fillYear_(ss, M, name, tot, rx) {
  var sh = ss.getSheetByName('Год'); if (!sh || !rx) return;
  var w = sh.getLastColumn(), r1 = sh.getRange(1, 1, 1, w).getValues()[0], c = -1;
  for (var j = 0; j < w; j++) if (String(r1[j]).trim() === String(M.y)) c = j + 1;
  if (c < 0) return;
  var r = 3 + M.m, q = "'" + name + "'!";
  sh.getRange(r, c + 1, 1, 6).setFormulas([['=' + q + tot.cash, '=' + q + tot.card, '=' + rx.cash, '=' + rx.card, '=' + col_(c + 2) + r + '-' + col_(c + 4) + r, '=' + col_(c + 1) + r + '-' + col_(c + 3) + r]]);
}

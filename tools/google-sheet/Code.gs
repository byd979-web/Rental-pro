// Rental Pro → Google жадвал (25.12). Бу скриптни ЯНГИ Google жадвалга қўйинг («Учет бизнеса» файлига эмас).
// Rental Pro сервери ҳар ўзгаришдан кейин бутун ҳисобни шу ерга юборади, скрипт варақларни қайта тўлдиради.
// Ёзувлар фақат Rental Pro'дан келади: жадвалда қўлда ўзгартирилган рақам кейинги юборишда қайта ёзилади.
// Суммалар «Учет бизнеса»даги каби минг сўмда (300 = 300 000 сўм).

var MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
var MONTHS_LOW = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) return out_({ ok: false, error: 'busy' });
  try {
    var p = JSON.parse(e.postData.contents);
    if (!p || p.app !== 'rental-pro' || !Array.isArray(p.ops)) return out_({ ok: false, error: 'format' });
    build_(SpreadsheetApp.getActiveSpreadsheet(), p);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err).slice(0, 200) });
  } finally { lock.releaseLock(); }
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// «Учет бизнеса»даги варақ номлари: 2025 окт–2026 сен оддий ном, кейин «Октябрь 26», «Январь 27»...
function sheetName_(y, m) {
  if ((y === 2025 && m >= 9) || (y === 2026 && m <= 8)) return MONTHS[m];
  return MONTHS[m] + ' ' + String(y).slice(2);
}
function k_(n) { return Math.round(n / 10) / 100; } // сўм → минг сўм, 2 хона
function isCash_(m) { return /нақд|нал|naqd|cash/i.test(m || ''); }
function plateNo_(plate) { var m = String(plate || '').match(/\d{3}/); return m ? m[0] : ''; }
// Машина номи «Учет бизнеса»даги каби: «Seagull 808», «Hongqi 889», «Yuan Up»
var KNOWN = { '188': 'Yuan Up', '808': 'Seagull 808', '889': 'Hongqi 889', '332': 'Seagull 332', '358': 'Hongqi 358', '260': 'Song Plus 260', '285': 'Hongqi 285', '738': 'BYD E2 738', '821': 'BYD E2 821', '056': 'Song Plus 056', '497': 'Song Plus 497' };
function carName_(v) {
  var no = plateNo_(v.plate);
  if (KNOWN[no]) return KNOWN[no];
  if (no === '008') return /сотилган|эски/i.test(v.name) ? 'Song Plus 008 (эски)' : 'Seagull 008';
  var nm = String(v.name || '').replace(/^byd\s+/i, '').replace(/\s+/g, ' ').trim();
  return (nm ? nm + ' ' : '') + (no || v.plate || v.id);
}
function fmtDate_(s) { var p = String(s).split('-'); return p.length === 3 ? p[2] + '.' + p[1] : String(s); }

function build_(ss, p) {
  var cars = {}, carOrder = [], vById = {};
  (p.vehicles || []).forEach(function (v) { vById[v.id] = v; });
  var ops = (p.ops || []).filter(function (o) { return !o.void && /^\d{4}-\d{2}-\d{2}$/.test(o.date) && o.amount > 0; });
  ops.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  function carOf(id) {
    var v = vById[id]; if (!v) return '';
    var n = carName_(v); if (!cars[n]) { cars[n] = true; carOrder.push(n); } return n;
  }
  ops.forEach(function (o) { if (o.vehicle && o.kind === 'in') carOf(o.vehicle); });
  var contracts = {}; (p.contracts || []).forEach(function (c) { contracts[c.id] = c; });
  var props = {}; (p.properties || []).forEach(function (x) { props[x.id] = x.name; });
  var placeOf = function (o) {
    if (o.vehicle && vById[o.vehicle]) return carOf(o.vehicle);
    var c = contracts[o.contract]; if (c && props[c.property]) return 'Уй: ' + props[c.property];
    return '';
  };
  // ой бўйича гуруҳлаш
  var months = {};
  ops.forEach(function (o) { var y = +o.date.slice(0, 4), m = +o.date.slice(5, 7) - 1, key = y * 100 + m; (months[key] = months[key] || { y: y, m: m, ops: [] }).ops.push(o); });
  var keys = Object.keys(months).map(Number).sort(function (a, b) { return a - b; });
  var keep = {};
  keys.forEach(function (key) { var M = months[key]; keep[sheetName_(M.y, M.m)] = true; monthSheet_(ss, M, placeOf); });
  expensesSheet_(ss, keys.map(function (k) { return months[k]; }), placeOf);
  yearSheet_(ss, keys.map(function (k) { return months[k]; }), placeOf);
  investorSheet_(ss, p);
  logSheet_(ss, p, placeOf, vById);
  var info = sheet_(ss, 'ℹ️ Маълумот');
  info.clear();
  info.getRange(1, 1, 4, 2).setValues([
    ['Охирги янгиланиш', Utilities.formatDate(new Date(p.at), 'Asia/Tashkent', 'dd.MM.yyyy HH:mm')],
    ['Манба', 'Rental Pro (илова ва бот). Hisobchi ишлатилмайди.'],
    ['Бирлик', 'Минг сўм (300 = 300 000 сўм)'],
    ['Эслатма', 'Бу жадвал ўзи тўлдирилади. Қўлда ўзгартирилган рақам кейинги янгиланишда қайта ёзилади.']]);
}
function sheet_(ss, name) { return ss.getSheetByName(name) || ss.insertSheet(name); }

// Ойлик варақ: «Учет бизнеса»даги каби. 1-қатор: ой ва машиналар, 2-қатор: Карта / Нал / Сумма, кейин ҳар кун, «Итог», пастида харажатлар.
function monthSheet_(ss, M, placeOf) {
  var sh = sheet_(ss, sheetName_(M.y, M.m)); sh.clear();
  var days = new Date(M.y, M.m + 1, 0).getDate(), places = [];
  M.ops.forEach(function (o) { if (o.kind === 'in') { var pl = placeOf(o); if (pl && places.indexOf(pl) < 0) places.push(pl); } });
  var W = 1 + places.length * 3 + 3, H = 2 + days + 1;
  var grid = []; for (var r = 0; r < H; r++) { grid.push(new Array(W).fill('')); }
  grid[0][0] = MONTHS[M.m];
  places.forEach(function (pl, i) { grid[0][1 + i * 3] = pl; grid[1][1 + i * 3] = 'Карта'; grid[1][2 + i * 3] = 'Нал'; grid[1][3 + i * 3] = 'Сумма'; });
  var T = 1 + places.length * 3; grid[0][T] = 'Итог карта'; grid[0][T + 1] = 'Итог Нал'; grid[0][T + 2] = 'Общий Итог';
  var sums = {};
  M.ops.forEach(function (o) {
    if (o.kind !== 'in') return; var pl = placeOf(o), i = places.indexOf(pl); if (i < 0) return;
    var d = +o.date.slice(8, 10), col = 1 + i * 3 + (isCash_(o.method) ? 1 : 0), k = d + ':' + col;
    sums[k] = (sums[k] || 0) + o.amount;
  });
  for (var d = 1; d <= days; d++) {
    var row = 1 + d; grid[row][0] = new Date(M.y, M.m, d);
    for (var i = 0; i < places.length; i++) {
      for (var j = 0; j < 2; j++) { var v = sums[d + ':' + (1 + i * 3 + j)]; if (v) grid[row][1 + i * 3 + j] = k_(v); }
      grid[row][3 + i * 3] = '=' + a1_(row + 1, 2 + i * 3) + '+' + a1_(row + 1, 3 + i * 3);
    }
    grid[row][T] = places.length ? '=' + places.map(function (_, i) { return a1_(row + 1, 2 + i * 3); }).join('+') : 0;
    grid[row][T + 1] = places.length ? '=' + places.map(function (_, i) { return a1_(row + 1, 3 + i * 3); }).join('+') : 0;
    grid[row][T + 2] = '=' + a1_(row + 1, T + 1) + '+' + a1_(row + 1, T + 2);
  }
  var last = H - 1; grid[last][0] = 'Итог';
  for (var c = 1; c < W; c++) grid[last][c] = '=SUM(' + a1_(3, c + 1) + ':' + a1_(H - 1, c + 1) + ')';
  sh.getRange(1, 1, H, W).setValues(grid);
  sh.getRange(3, 1, days, 1).setNumberFormat('dd.MM.yyyy');
  sh.getRange(1, 1, 2, W).setFontWeight('bold'); sh.getRange(H, 1, 1, W).setFontWeight('bold'); sh.setFrozenRows(2); sh.setFrozenColumns(1);
  // Машина харажатлари: «Учет бизнеса»даги каби ҳар машина устуни остида сумма ва «кун.ой изоҳ»
  var ex = {}; M.ops.forEach(function (o) { if (o.kind === 'out') { var pl = placeOf(o), i = places.indexOf(pl); if (i >= 0) (ex[i] = ex[i] || []).push(o); } });
  var maxN = 0; Object.keys(ex).forEach(function (i) { maxN = Math.max(maxN, ex[i].length); });
  if (maxN) {
    var top = H + 3, eg = []; for (var r2 = 0; r2 < maxN + 1; r2++) eg.push(new Array(W).fill(''));
    eg[0][0] = 'Харажатлар';
    places.forEach(function (_, i) { eg[0][1 + i * 3] = 'Сумма'; eg[0][2 + i * 3] = 'Сана ва изоҳ'; (ex[i] || []).forEach(function (o, n) { eg[n + 1][1 + i * 3] = k_(o.amount); eg[n + 1][2 + i * 3] = fmtDate_(o.date) + ' ' + [o.type, o.note].filter(String).join(' ') + (isCash_(o.method) ? ' (нал)' : ''); }); });
    sh.getRange(top, 1, maxN + 1, W).setValues(eg); sh.getRange(top, 1, 1, W).setFontWeight('bold');
  }
}
function a1_(r, c) { var s = ''; while (c > 0) { var m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s + r; }

// «Расходы»: ҳар ой учун ёнма-ён блок (Дата, Наличные, Карта, Итого, Комментарии). Машинага боғланмаган харажатлар.
function expensesSheet_(ss, list, placeOf) {
  var sh = sheet_(ss, 'Расходы'); sh.clear();
  var blocks = list.map(function (M) { return { M: M, rows: M.ops.filter(function (o) { return o.kind === 'out' && !placeOf(o); }) }; });
  var H = 2 + blocks.reduce(function (n, b) { return Math.max(n, b.rows.length); }, 0) + 1, W = blocks.length * 8;
  if (!W) return;
  var grid = []; for (var r = 0; r < H; r++) grid.push(new Array(W).fill(''));
  blocks.forEach(function (b, i) {
    var c = i * 8; grid[0][c] = MONTHS_LOW[b.M.m] + ' ' + b.M.y; grid[0][c + 1] = 'Наличные'; grid[0][c + 2] = 'Карта'; grid[0][c + 3] = 'Итого'; grid[0][c + 4] = 'Комментарии';
    b.rows.forEach(function (o, n) {
      var r = n + 1; grid[r][c] = new Date(+o.date.slice(0, 4), +o.date.slice(5, 7) - 1, +o.date.slice(8, 10));
      if (isCash_(o.method)) grid[r][c + 1] = k_(o.amount); else grid[r][c + 2] = k_(o.amount);
      grid[r][c + 3] = '=' + a1_(r + 1, c + 2) + '+' + a1_(r + 1, c + 3);
      grid[r][c + 4] = [o.type, o.note].filter(String).join(' ');
    });
    var t = H - 1; grid[t][c] = 'Итог';
    for (var j = 1; j <= 3; j++) grid[t][c + j] = '=SUM(' + a1_(2, c + j + 1) + ':' + a1_(H - 1, c + j + 1) + ')';
  });
  sh.getRange(1, 1, H, W).setValues(grid); sh.getRange(1, 1, 1, W).setFontWeight('bold'); sh.getRange(H, 1, 1, W).setFontWeight('bold');
  blocks.forEach(function (_, i) { if (H > 2) sh.getRange(2, i * 8 + 1, H - 2, 1).setNumberFormat('dd.MM.yyyy'); });
}

// «Год»: ҳар ой кирим ва чиқим (нал / карта) ва фарқи. Ҳамма ёзувлар (машина, уй ва бошқа) киради.
function yearSheet_(ss, list, placeOf) {
  var sh = sheet_(ss, 'Год'); sh.clear();
  var years = {}; list.forEach(function (M) { (years[M.y] = years[M.y] || {})[M.m] = M; });
  var ys = Object.keys(years).map(Number).sort(), W = ys.length * 9;
  if (!W) return;
  var grid = []; for (var r = 0; r < 15; r++) grid.push(new Array(W).fill(''));
  ys.forEach(function (y, i) {
    var c = i * 9; grid[0][c] = y; grid[0][c + 1] = 'приход'; grid[0][c + 3] = 'расход'; grid[0][c + 5] = 'разница';
    grid[1][c + 1] = 'Нал'; grid[1][c + 2] = 'карта'; grid[1][c + 3] = 'Нал'; grid[1][c + 4] = 'карта'; grid[1][c + 5] = 'Карта'; grid[1][c + 6] = 'Нал';
    for (var m = 0; m < 12; m++) {
      var r = 2 + m, M = years[y][m], s = [0, 0, 0, 0]; grid[r][c] = MONTHS_LOW[m];
      (M ? M.ops : []).forEach(function (o) { var cash = isCash_(o.method); s[(o.kind === 'in' ? 0 : 2) + (cash ? 0 : 1)] += o.amount; });
      if (M) { grid[r][c + 1] = k_(s[0]); grid[r][c + 2] = k_(s[1]); grid[r][c + 3] = k_(s[2]); grid[r][c + 4] = k_(s[3]); }
      grid[r][c + 5] = '=' + a1_(r + 1, c + 3) + '-' + a1_(r + 1, c + 5); grid[r][c + 6] = '=' + a1_(r + 1, c + 2) + '-' + a1_(r + 1, c + 4);
    }
    grid[14][c] = 'Итог'; for (var j = 1; j <= 6; j++) grid[14][c + j] = '=SUM(' + a1_(3, c + j + 1) + ':' + a1_(14, c + j + 1) + ')';
  });
  sh.getRange(1, 1, 15, W).setValues(grid); sh.getRange(1, 1, 2, W).setFontWeight('bold'); sh.getRange(15, 1, 1, W).setFontWeight('bold');
}

// Инвесторга ўтказилган пуллар
function investorSheet_(ss, p) {
  var sh = sheet_(ss, 'Инвестор'); sh.clear();
  var inv = {}; (p.investors || []).forEach(function (x) { inv[x.id] = x.name; });
  var rows = [['Сана', 'Инвестор', 'Сумма (минг)', 'Тури', 'Изоҳ', 'Ҳолати']];
  (p.payouts || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (x) {
    rows.push([x.date, inv[x.investor] || x.investor, k_(x.amount), x.method, x.note, x.void ? 'бекор' : '']);
  });
  sh.getRange(1, 1, rows.length, 6).setValues(rows); sh.getRange(1, 1, 1, 6).setFontWeight('bold'); sh.setFrozenRows(1);
}

// Ҳамма ёзувлар битта рўйхатда: Hisobchi_log ўрнига. Бекор қилинганлари ўчирилмайди, «бекор» деб турибди.
function logSheet_(ss, p, placeOf, vById) {
  var sh = sheet_(ss, 'Ҳамма ёзувлар'); sh.clear();
  var rows = [['Сана', 'Кирим/Чиқим', 'Жой', 'Сумма (сўм)', 'Тўлов тури', 'Тури', 'Изоҳ', 'Ким тўлади', 'Ҳолати', 'ID']];
  (p.ops || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).forEach(function (o) {
    rows.push([o.date, o.kind === 'in' ? 'кирим' : 'чиқим', placeOf(o) || '', o.amount, o.method, o.type, o.note, o.payer === 'investor' ? 'инвестор' : o.payer, o.void ? 'бекор' : '', o.id]);
  });
  sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sh.getRange(1, 1, 1, rows[0].length).setFontWeight('bold'); sh.setFrozenRows(1);
}

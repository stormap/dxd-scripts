// DXD-VN-REMOTE story-window.js 2.6.1
;(function(){try{var D=(window.parent&&window.parent!==window&&window.parent.document)||document;if(!D.getElementById('dl-font-opensans')){var l=D.createElement('link');l.id='dl-font-opensans';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&display=swap&subset=vietnamese';D.head.append(l);}}catch(e){}})();
/* Biến số DxD · Quy tắc dùng chung (hàm thuần túy, không đụng z, không đụng máy chủ)
 * Khi build giữ nguyên ghép vào script ZOD; khi test dùng vm tải vào.
 * Căn cứ giá trị: thiết kế quyết định.md §4, §5, §9; khảo cứu A, B, C. Sửa quy tắc hãy sửa thiết kế quyết định trước, rồi mới sửa ở đây.
 */

// ───────── Công cụ nhỏ ─────────
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const entriesOf = (o) => (isObj(o) ? Object.entries(o) : []);

const CN_DIGIT = '0123456789';
// Số 0–9999 (đủ dùng để hiển thị số năm, điểm số)
function cnSmall(n) {
  n = Math.floor(n);
  if (n === 0) return '0';
  const units = [['nghìn ', 1000], ['trăm ', 100], ['mươi ', 10]];
  let out = '', zero = false;
  for (const [u, base] of units) {
    const d = Math.floor(n / base) % 10;
    if (d) { if (zero) out += 'linh '; out += (d === 1 && u === 'mươi ' && !out ? '' : CN_DIGIT[d]) + u; zero = false; }
    else if (out) zero = true;
  }
  const last = n % 10;
  if (last) out += (zero ? 'linh ' : '') + CN_DIGIT[last];
  return out;
}
function cnNumber(n) {
  n = Math.round(n);
  if (n < 10000) return cnSmall(n);
  const wan = Math.floor(n / 10000), rest = n % 10000;
  if (wan >= 10000) return cnNumber(Math.floor(wan / 10000)) + 'ức ' + (wan % 10000 ? cnSmall(wan % 10000) + 'vạn ' : '');
  return cnSmall(wan) + 'vạn ' + (rest ? (rest < 1000 ? 'linh ' : '') + cnSmall(rest) : '');
}

// “3.2 vạn”“mười vạn năm”“32000”“hai mươi vạn” → số; không nhận ra trả về null
const CN_VAL = { 'không': 0, 'linh': 0, 'lẻ': 0, 'một': 1, 'mốt': 1, 'hai': 2, 'lưỡng': 2, 'ba': 3, 'bốn': 4, 'tư': 4, 'năm': 5, 'lăm': 5, 'sáu': 6, 'bảy': 7, 'tám': 8, 'chín': 9, 'nhất': 1, 'nhị': 2, 'nhì': 2, 'tam': 3, 'tứ': 4, 'ngũ': 5, 'lục': 6, 'thất': 7, 'bát': 8, 'cửu': 9 };
// Tách theo TỪ (tiếng Việt viết cách nhau bằng dấu cách), không duyệt từng ký tự như chữ Hán.
// "ba" "mười hai" "hai mươi lăm" "một vạn ba nghìn" "một trăm linh năm" → số; không nhận ra trả về null
function parseCnInt(s) {
  const toks = String(s).toLowerCase().split(/\s+/u).filter(Boolean);
  let total = 0, section = 0, num = 0, seen = false;
  for (const t of toks) {
    if (t in CN_VAL) { num = CN_VAL[t]; seen = true; }
    else if (t === 'mười' || t === 'mươi' || t === 'thập') { section += (num || 1) * 10; num = 0; seen = true; }
    else if (t === 'trăm' || t === 'bách') { section += (num || 1) * 100; num = 0; seen = true; }
    else if (t === 'nghìn' || t === 'ngàn') { section += (num || 1) * 1000; num = 0; seen = true; }
    else if (t === 'vạn') { total += (section + num || 1) * 1e4; section = 0; num = 0; seen = true; }
    else if (t === 'triệu') { total += (section + num || 1) * 1e6; section = 0; num = 0; seen = true; }
    else if (t === 'ức') { total = (total + section + num || 1) * 1e8; section = 0; num = 0; seen = true; }
    else return null;
  }
  return seen ? total + section + num : null;
}
// "3.2 vạn" "mười vạn năm" "32000" "hai mươi vạn" → số; không nhận ra trả về null
function parseAmount(v) {
  if (isNum(v)) return v;
  if (typeof v !== 'string') return null;
  const s = v.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[,，]/g, '').replace(/\s+/g, ' ').trim()
    .replace(/\s*(?:chữ\s*đấu\s*khải|chữ|字斗铠|字|cấp|điểm|%|％)$/iu, '').replace(/(?<=\d)\s*năm$/iu, '').replace(/\s+năm$/iu, (m, off, str) => (/(?:^|\s)(?:linh|lẻ)$/iu.test(str.slice(0, off)) ? m : '')).replace(/^(?:khoảng|gần|hơn|xấp xỉ|ước chừng)\s+/iu, '');
  if (!s) return null;
  let m = s.match(/^(-?\d+(?:\.\d+)?)\s*(vạn|ức)?$/iu);
  if (m) return Number(m[1]) * (/^vạn$/i.test(m[2] || '') ? 1e4 : /^ức$/i.test(m[2] || '') ? 1e8 : 1);
  m = s.match(/^(-?\d+(?:\.\d+)?)\s*vạn\s*(\d+)$/iu);
  if (m) return Number(m[1]) * 1e4 + Number(m[2]);
  return parseCnInt(s);
}

// ───────── Ngày tháng Kỷ nguyên DxD ─────────
// Khóa ngày = năm×10000 + tháng×100 + ngày; “N năm trước” là năm âm. Chỉ dùng để so trước sau.
// Ngày Kỷ nguyên DxD: cách viết chuẩn là “Ngày 11 tháng 03 năm 2644 Kỷ nguyên DxD” / “Ngày 07 tháng 06 năm 97346 trước Kỷ nguyên DxD”;
// khoảng thời gian: “Ngày 07 tháng 06 năm 97346 trước Kỷ nguyên DxD đến ngày 06 tháng 06 năm 2655”. Vẫn đọc được các kiểu cũ (“Kỷ nguyên DxD 2644 năm 03 tháng 11 ngày”).
function parseViDate(text) {
  const s = String(text == null ? '' : text).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/\s+/g, ' ').trim().toLowerCase();
  if (!/^(?:kỷ nguyên dxd\s*|lịch dxd\s*|công nguyên\s*|đấu la lịch\s*)?(?:trước|ngày|tháng|năm|\d)/u.test(s)) return null;
  const bc = /trước/u.test(s);
  let m;
  if ((m = s.match(/ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(\d{1,9})/u))) return { bc, y: +m[3], m: +m[2], d: +m[1] };
  if ((m = s.match(/tháng\s*(\d{1,2})\s*năm\s*(\d{1,9})/u))) return { bc, y: +m[2], m: +m[1], d: null };
  if ((m = s.match(/năm\s*(\d{1,9})\s*tháng\s*(\d{1,2})\s*ngày\s*(\d{1,2})/u))) return { bc, y: +m[1], m: +m[2], d: +m[3] };
  if ((m = s.match(/năm\s*(\d{1,9})\s*ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})/u))) return { bc, y: +m[1], m: +m[3], d: +m[2] };
  if ((m = s.match(/(\d{1,9})\s*năm\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*ngày/u))) return { bc, y: +m[1], m: +m[2], d: +m[3] };
  if ((m = s.match(/(\d{1,9})\s*năm\s*(\d{1,2})\s*tháng/u))) return { bc, y: +m[1], m: +m[2], d: null };
  if ((m = s.match(/(\d{1,9})\s*năm/u))) return { bc, y: +m[1], m: null, d: null };
  if ((m = s.match(/năm\s*(\d{1,9})/u))) return { bc, y: +m[1], m: null, d: null };
  return null;
}
function dateKey(text) {
  if (isNum(text)) return Math.trunc(text);
  if (typeof text !== 'string') return null;
  const p = parseViDate(text);
  if (!p) return null;
  const y = (p.bc ? -1 : 1) * p.y, mo = p.m || 1, d = p.d || 1;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return y * 10000 + mo * 100 + d;
}
function splitKey(k) {
  const y = Math.floor(k / 10000), md = k - y * 10000;
  return [y, Math.floor(md / 100), md % 100];
}
const pad2 = (n) => String(n).padStart(2, '0');
function fmtKey(k) {
  const [y, m, d] = splitKey(k);
  return 'ngày ' + pad2(d) + ' tháng ' + pad2(m) + ' năm ' + Math.abs(y) + (y < 0 ? ' trước' : '');
}
const fmtDate = (k) => 'N' + fmtKey(k).slice(1) + ' Kỷ nguyên DxD';
const fmtRange = (a, b) => (a === b ? fmtDate(a) : fmtDate(a) + ' đến ' + fmtKey(b));

const PARTS = Object.freeze(['Tiền Truyện', 'DxD Đầu', 'DxD Sau', 'Shin DxD']);
const PART_START = Object.freeze({ "Tiền Truyện": 20050401, "DxD Đầu": 20090401, "DxD Sau": 20090901, "Shin DxD": 20100401 });
// Phần hiện tại: rơi vào sau điểm bắt đầu của phần nào, trước điểm bắt đầu của phần tiếp theo; trước điểm bắt đầu Tiền Truyện cũng tính là Tiền Truyện (Tiền sử)
function partOf(key) {
  if (!isNum(key)) return null;
  if (key >= PART_START['Shin DxD']) return 'Shin DxD';
  if (key >= PART_START['DxD Sau']) return 'DxD Sau';
  if (key >= PART_START['DxD Đầu']) return 'DxD Đầu';
  return 'Tiền Truyện';
}
const partNo = (p) => PARTS.indexOf(p);

// ───────── Chỉ dẫn nguyên tác: định vị màn hiện tại theo ngày bên ngoài ─────────
// Định dạng chỉ mục (do build['py tạo']): { "Bộ": [{ Tên, "Tiền sử thiên", "Tiền sử": [["Tên màn", Khởi, Kết, Sự]], "Chính thiên": [["Tên màn", Khởi, Kết, Sự]] }] }
// Sự = [["Số sự kiện", Khởi, Kết, "Tiêu đề"]]
const EMPTY_LOC = Object.freeze({ "Nguồn gốc": 'Không', "Thiên": null, "Màn": null, "Màn tiếp theo": null, "Tên chỉ dẫn": null, "Sự kiện": [] });
const actPian = (name) => (name ? String(name).split('·')[0] : null);

function pickPrehistory(book, key) {
  const all = [];
  book['Tiền sử'].forEach((act, i) => act[3].forEach(([no, a, b, title]) => all.push({ id: `Màn thứ ${i + 1} Sự kiện ${no}`, a, b, title })));
  all.sort((x, y) => x.a - y.a || x.b - y.b);
  const ongoing = all.filter((e) => e.a <= key && key <= e.b);
  const past = all.filter((e) => e.b < key).sort((x, y) => x.b - y.b).slice(-2);
  const next = all.filter((e) => e.a > key).slice(0, Math.max(3, 6 - ongoing.length));
  const picked = [...past, ...ongoing.slice(-4), ...next];
  const seen = new Set();
  return picked.filter((e) => !seen.has(e.id) && seen.add(e.id)).sort((x, y) => x.a - y.a).map((e) => [e.id, e.a, e.b, e.title]);
}
function prehistoryLoc(book, key) {
  const first = book['Chính truyện'][0];
  return {
    "Nguồn gốc": 'Thiên Tiền Sử', "Thiên": book['Thiên Tiền Sử'], "Màn": null, "Màn tiếp theo": first ? first[0] : null,
    "Tên chỉ dẫn": book['Thiên Tiền Sử'] + ' (lấy theo ngày)', "Sự kiện": pickPrehistory(book, key),
  };
}

/**
 * @param index  Chỉ mục màn
 * @param key    Khóa ngày bên ngoài
 * @param prev   { Màn: Tên chỉ dẫn lần trước, "Sự kiện": {id: {"Trạng thái"}} }, dùng để tiến dần từng màn bắt đầu cùng ngày
 */
function explicitDou3Track(index, hint) {
  if (!hint) return false;
  if (hint === 'Shin DxD' || hint === '斗3') return true;
  if (!isObj(hint)) return false;
  const layer = hint['Thời tầng'] || hint['Tầng thời gian'] || hint['时层'];
  if (layer === 'Thần Vực' || layer === '神界') return false;
  const curP = hint['Phần hiện tại'] || hint['当前部'];
  if (curP === 'Shin DxD' || curP === '斗3') return true;
  const actName = hint['Màn'] || hint['Màn hiện tại'] || hint['幕'] || hint['当前幕'];
  if (typeof actName === 'string' && actName) {
    const d3 = ((index && index['Phần']) || []).find((b) => b['Tên'] === 'Shin DxD');
    if (d3) {
      if (d3['Thiên Tiền Sử'] && actName.startsWith(d3['Thiên Tiền Sử'])) return true;
      if ((d3['Tiền sử'] || []).some((a) => a[0] === actName) || (d3['Chính truyện'] || []).some((a) => a[0] === actName)) return true;
    }
  }
  return false;
}
function inDou3MortalSpan(index, key) {
  const d3End = partEnd(index, 'Shin DxD');
  if (d3End == null) return false;
  const d2End = partEnd(index, 'DxD Đầu');
  const lo = d2End != null ? d2End : PART_START['DxD Đầu'];
  return key > lo && key <= d3End;
}
function locateAct(index, key, prev, hintOrOpts, maybeOpts) {
  let hint = hintOrOpts, opts = maybeOpts;
  if (opts === undefined && isObj(hintOrOpts) && ('lockAct' in hintOrOpts)) { opts = hintOrOpts; hint = null; }
  if (!index) return { ...EMPTY_LOC };
  const rawPin = prev && (typeof prev['Khóa màn'] === 'string' ? prev['Khóa màn'] : (typeof prev['锁幕'] === 'string' ? prev['锁幕'] : ''));
  const manualPin = rawPin && rawPin.trim() ? (rawPin.trim() === '幕间' ? 'Giữa các màn' : rawPin.trim()) : null;
  const pinHit = manualPin && manualPin !== 'Giữa các màn' ? findActBook(index, manualPin) : null;
  if (!isNum(key) && !pinHit && manualPin !== 'Giữa các màn') return { ...EMPTY_LOC };
  const layerHint = isObj(hint) ? (hint['Thời tầng'] || hint['Tầng thời gian'] || hint['时层']) : null;
  const curPHint = typeof hint === 'string' ? hint : (isObj(hint) ? (hint['Phần hiện tại'] || hint['当前部']) : null);
  const hintBlocksDou3 = hint === 'DxD Sau' || hint === '神界' || layerHint === 'DxD Sau' || layerHint === '神界' || (curPHint && curPHint !== 'Shin DxD' && curPHint !== '斗3');
  const useDou3 = !hintBlocksDou3 && (explicitDou3Track(index, hint) || explicitDou3Track(index, prev)) && (isNum(key) ? inDou3MortalSpan(index, key) : true);
  const autoPart = isNum(key) ? (useDou3 ? 'Shin DxD' : partOf(key)) : null;
  const part = pinHit ? pinHit.book['Tên'] : (manualPin === 'Giữa các màn' && PARTS.includes(curPHint) ? curPHint : (autoPart || (PARTS.includes(curPHint) ? curPHint : null)));
  const books = index['Phần'] || [];
  const book = books.find((b) => b['Tên'] === part);
  const nextBook = books.find((b) => b['Tên'] === PARTS[partNo(part) + 1]);
  if (!book || !book['Chính truyện'].length) return { ...EMPTY_LOC };
  const acts = book['Chính truyện'];
  if (manualPin === 'Giữa các màn') {
    let nextAct = acts[0][0], pian = actPian(nextAct);
    if (isNum(key)) {
      const idx = acts.findIndex((a) => a[1] > key);
      if (idx >= 0) { nextAct = acts[idx][0]; pian = actPian(acts[Math.max(0, idx - 1)][0]); }
      else { nextAct = nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null; pian = actPian(acts[acts.length - 1][0]); }
    }
    return { "Nguồn gốc": 'Giữa các màn', "Thiên": pian, "Màn": null, "Màn tiếp theo": nextAct, "Tên chỉ dẫn": null, "Sự kiện": [], "Khóa màn": 'Giữa các màn' };
  }
  if (pinHit && pinHit.book['Tên'] === book['Tên']) {
    const batchLock = !!(opts && opts.lockAct);
    const isSettledAll = (actTuple) => {
      if (batchLock || !prev || prev['Màn'] !== actTuple[0]) return false;
      const evs = actTuple[3] || [];
      if (!evs.length) return false;
      const st = prev['Sự kiện'] || {};
      return evs.every(([no]) => st['Sự kiện ' + no] && st['Sự kiện ' + no]['Trạng thái'] && st['Sự kiện ' + no]['Trạng thái'] !== 'Chưa xảy ra');
    };
    if (pinHit.kind === 'pre') {
      const preList = book['Tiền sử'] || [];
      let pCur = pinHit.idx;
      if (isSettledAll(preList[pCur])) {
        if (pCur + 1 < preList.length) pCur += 1;
        else {
          const firstMain = acts[0];
          return { "Nguồn gốc": 'Màn hiện tại', "Thiên": actPian(firstMain[0]), "Màn": firstMain[0], "Màn tiếp theo": acts[1] ? acts[1][0] : (nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null), "Tên chỉ dẫn": firstMain[0], "Sự kiện": firstMain[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]), "Khóa màn": firstMain[0] };
        }
      }
      const pAct = preList[pCur];
      const pNext = preList[pCur + 1] ? preList[pCur + 1][0] : acts[0][0];
      return { "Nguồn gốc": 'Thiên Tiền Sử', "Thiên": actPian(pAct[0]) || book['Thiên Tiền Sử'], "Màn": pAct[0], "Màn tiếp theo": pNext, "Tên chỉ dẫn": pAct[0], "Sự kiện": pAct[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]), "Khóa màn": pAct[0] };
    }
    let mCur = pinHit.idx;
    if (isSettledAll(acts[mCur])) {
      if (mCur + 1 < acts.length) mCur += 1;
      else return nextBook && nextBook['Chính truyện'].length && isNum(key) ? prehistoryLoc(nextBook, key) : { "Nguồn gốc": 'Giữa các màn', "Thiên": actPian(acts[mCur][0]), "Màn": null, "Màn tiếp theo": nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null, "Tên chỉ dẫn": null, "Sự kiện": [], "Khóa màn": null };
    }
    const mAct = acts[mCur];
    return { "Nguồn gốc": 'Màn hiện tại', "Thiên": actPian(mAct[0]), "Màn": mAct[0], "Màn tiếp theo": acts[mCur + 1] ? acts[mCur + 1][0] : (nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null), "Tên chỉ dẫn": mAct[0], "Sự kiện": mAct[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]), "Khóa màn": mAct[0] };
  }
  if (!isNum(key)) return { ...EMPTY_LOC };
  if (key < acts[0][1]) return prehistoryLoc(book, key);
  let last = 0;
  for (let lo = 0, hi = acts.length - 1; lo <= hi;) {
    const mid = (lo + hi) >> 1;
    if (acts[mid][1] <= key) { last = mid; lo = mid + 1; } else hi = mid - 1;
  }
  // Khoảng thời gian của các màn chồng chéo lên nhau (sự kiện dài kéo giãn “thời gian màn này”). Quy tắc tiến màn:
  // Xuất phát từ màn của lượt trước (nếu không có thì từ màn đầu tiên trong nhóm cùng ngày chứa “màn cuối cùng có ngày bắt đầu ≤ ngày bên ngoài”),
  // chỉ khi toàn bộ màn này đã qua, hoặc các sự kiện đến hạn của nó đều đã có kết quả, mới tiến sang màn tiếp theo; tiến xa nhất đến màn cuối cùng có ngày bắt đầu ≤ ngày bên ngoài.
  let g0 = last;
  while (g0 > 0 && acts[g0 - 1][1] === acts[last][1]) g0 -= 1;
  const pi = prev && prev['Màn'] ? acts.findIndex((a) => a[0] === prev['Màn']) : -1;
  const lockAct = !!(opts && opts.lockAct && pi >= 0);
  let cur = lockAct ? pi : (pi >= 0 && pi <= last ? pi : g0);
  if (!lockAct) {
    while (cur < last) {
      const [, , end, evs] = acts[cur];
      if (key > end) { cur += 1; continue; }
      const st = cur === pi ? (prev && prev['Sự kiện']) || {} : {};
      const due = evs.filter((e) => e[1] <= key);
      if (due.every(([no]) => st['Sự kiện ' + no] && st['Sự kiện ' + no]['Trạng thái'] && st['Sự kiện ' + no]['Trạng thái'] !== 'Chưa xảy ra')) cur += 1;
      else break;
    }
  }
  if (!lockAct && cur === last) {
    const lastEnd = Math.max(...acts.map((a) => a[2]));
    if (last === acts.length - 1 && key > lastEnd) {
      // Giữa hai phần: dùng Tiền sử thiên của phần tiếp theo
      return nextBook && nextBook['Chính truyện'].length ? prehistoryLoc(nextBook, key) : { ...EMPTY_LOC };
    }
    if (key > acts[last][2] && last + 1 < acts.length && key < acts[last + 1][1]) {
      return { "Nguồn gốc": 'Giữa các màn', "Thiên": actPian(acts[last + 1][0]), "Màn": null, "Màn tiếp theo": acts[last + 1][0], "Tên chỉ dẫn": null, "Sự kiện": [] };
    }
  }
  const act = acts[cur];
  return {
    "Nguồn gốc": 'Màn hiện tại', "Thiên": actPian(act[0]), "Màn": act[0], "Màn tiếp theo": acts[cur + 1] ? acts[cur + 1][0] : (nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null),
    "Tên chỉ dẫn": act[0], "Sự kiện": act[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
  };
}

// Bảng thời gian cấp Thiên (dùng cho AI định ngày khi ngày bên ngoài chưa thiết lập)
function pianTable(index) {
  const rows = [];
  for (const book of (index && index['Phần']) || []) {
    const by = new Map();
    for (const [name, a] of book['Chính truyện']) {
      const p = actPian(name);
      if (!by.has(p)) by.set(p, { "Thiên": p, "Khởi đầu": a, "Số màn": 0 });
      by.get(p)['Số màn'] += 1;
    }
    rows.push(...[...by.values()].map((r) => ({ "Phần": book['Tên'], ...r })));
  }
  return rows;
}

// ───────── Hệ số quy đổi cơ bản & trợ giúp cho Danh hiệu / Chiến lực ─────────
const GOD_LEVEL = Object.freeze({ "Thần Sứ": 99, "Thần Linh Hạ Vị": 100, "Thần Linh Trung Vị": 110, "Chủ Thần Hệ Thống": 120, "Siêu Thần Đỉnh Phong": 135, "Long Thần Tối Cao": 150 });
const BEAST_POINTS = [[10, 10], [100, 24], [1e3, 44], [1e4, 70], [5e4, 86], [1e5, 95], [1e6, 109]];
const FIERCE_POINTS = [[2e5, 98], [3e5, 100], [4e5, 101], [5e5, 103], [7e5, 105], [8e5, 108], [9e5, 108], [9.9e5, 109], [1e6, 109]];
const NON_COMBAT_BEAST = /Hoàng Kim Long Quân Fafnir|sinh vật thần thoại phi chiến đấu|không giỏi chiến đấu|không có sức chiến đấu|không có lực công kích|天梦冰蚕|非战斗魂兽|不擅战斗|无战斗力|无攻击力/iu;
function isNonCombatBeast(p) {
  if (!p) return false;
  const text = [p['Họ tên'], p['Chủng tộc'], p['Thân phận'], p['Mô tả']].filter(Boolean).join(' ');
  return NON_COMBAT_BEAST.test(text);
}
function logInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (Math.log10(x) - Math.log10(x0)) / (Math.log10(x1) - Math.log10(x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
function beastLevel(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 1e6) return 109;
  if (fierce || years >= 2e5) return Math.round(logInterp(FIERCE_POINTS, Math.max(years, 2e5)));
  if (years < 10) return Math.max(1, Math.round(years));
  return Math.round(logInterp(BEAST_POINTS, years));
}
function activeSoul(p) {
  const list = entriesOf(p && p['Thần Khí']).filter(([, w]) => w && w['Hình thái'] !== 'Huyết mạch');
  const on = list.find(([, w]) => w['Đang sử dụng']);
  return on ? on[1] : list[0] ? list[0][1] : null;
}
const hasSeat = (p) => !!(p && p['Thần đồ'] && p['Thần đồ']['Thần vị']);
const isTrueGod = (p) => hasSeat(p) || !!(p && p['Thần giai'] && GOD_LEVEL[p['Thần giai']] >= 100);

/* Biến DxD · 2.0.0 / 3.1.0 Hệ thống Chiến lực tổng hợp toàn chiều & Xúc xắc đối kháng thực 2d10 (hàm thuần túy, không đụng DOM / z / máy chủ)
 * Phụ thuộc (cùng phạm vi): Quy tắc dùng chung; khi Quyến Thuộc Huyết Mạch đã nạp có thể đọc bloodTier / bloodLine / BLOOD_TIERS.
 */

// ───────── 1. Thước đo Chiến lực cơ chuẩn tu vi & quy đổi hai chiều ─────────
const BASE_POWER_PTS = Object.freeze([
  [0, 8], [1, 15], [10, 100], [20, 300], [30, 1000], [40, 3200],
  [50, 10000], [60, 32000], [70, 120000], [80, 400000], [89, 1100000],
  [90, 1500000], [91, 2200000], [92, 3300000], [93, 5000000], [94, 7500000],
  [95, 16000000], [96, 24000000], [97, 36000000], [98, 55000000], [99, 90000000],
  [100, 800000000], [110, 3000000000], [120, 12000000000], [135, 50000000000],
  [150, 200000000000], [160, 500000000000],
]);

// Cơ chuẩn ba bậc Cấp Thiên Long cấp 99 (Chuẩn Thiên Long 9,000 vạn / Thiên Long Chân Thân 1.5 ức / Bán Bộ Long Thần 2.6 ức; Vô Hạn Thần Thức tăng thêm 18%)
const PEAK_BASE_POWER = Object.freeze({ "Chuẩn Thiên Long": 90000000, "Thiên Long Chân Thân": 150000000, "Bán Bộ Long Thần": 260000000 });

// Cơ chuẩn Thần giai Thần vị (Tiền Truyện–Shin DxD & DxD Sau)
const GOD_BASE_POWER = Object.freeze({
  "Thần Sứ": 90000000,
  "Thần Linh Hạ Vị": 800000000,
  "Thần Linh Trung Vị": 3000000000,
  "Chủ Thần Hệ Thống": 12000000000,
  "Siêu Thần Đỉnh Phong": 50000000000,
  "Long Thần Tối Cao": 200000000000,
});

// Cơ chuẩn niên hạn tu vi Sinh vật thần thoại & Cổ Long Vương (đã bao gồm thể phách & huyết mạch nền của giống loài; Chân Hồng Long Thần Đế Great Red 80 vạn năm ~ 3.8 ức)
const BEAST_POWER_PTS = Object.freeze([
  [1, 15], [10, 100], [100, 250], [1000, 4500], [10000, 120000],
  [50000, 650000], [99999, 9500000], [100000, 18000000], [199999, 48000000],
]);
const FIERCE_POWER_PTS = Object.freeze([
  [200000, 65000000], [300000, 100000000], [400000, 135000000],
  [500000, 190000000], [700000, 280000000], [800000, 380000000],
  [900000, 430000000], [990000, 480000000], [1000000, 520000000],
]);

function expInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  const [x0, y0] = points[points.length - 2], [x1, y1] = points[points.length - 1];
  const slope = (Math.log(y1) - Math.log(y0)) / Math.max(1, x1 - x0);
  return Math.exp(Math.log(y1) + Math.min(30, x - x1) * slope);
}

function logLogInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = (Math.log10(Math.max(1, x)) - Math.log10(Math.max(1, x0))) / Math.max(1e-9, Math.log10(x1) - Math.log10(x0));
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  return points[points.length - 1][1];
}

/** Chiến lực cơ chuẩn tương ứng cấp bậc tu vi (0–160) */
function basePowerAtLv(lv) {
  if (!isNum(lv) || lv <= 0) return 8;
  return Math.round(expInterp(BASE_POWER_PTS, clampN(lv, 0, 165)));
}

/** Suy ngược bậc quy đổi liên tục từ trị số Chiến lực (0–160, giữ 1 số lẻ) */
function realmLvOfPower(power) {
  const p = isNum(power) ? Math.max(8, power) : 8;
  if (p <= BASE_POWER_PTS[0][1]) return 0;
  for (let i = 1; i < BASE_POWER_PTS.length; i += 1) {
    const [x0, y0] = BASE_POWER_PTS[i - 1], [x1, y1] = BASE_POWER_PTS[i];
    if (p <= y1) {
      if (x0 === 99 && x1 === 100) {
        if (p < y1) {
          const r = (Math.log(p) - Math.log(y0)) / (Math.log(y1) - Math.log(y0));
          return Math.round((99 + r * 0.9) * 10) / 10;
        }
        return 100;
      }
      const t = (Math.log(p) - Math.log(y0)) / Math.max(1e-9, Math.log(y1) - Math.log(y0));
      return Math.round((x0 + t * (x1 - x0)) * 10) / 10;
    }
  }
  return 160;
}

/** Định dạng số lớn dễ đọc: 850 / 3,200 / 12.5 vạn / 1,850 vạn / 3.80 ức / 2,000 ức */
function fmtPower(n) {
  if (!isNum(n) || n <= 0) return '0';
  const v = Math.round(n);
  if (v < 10000) return v.toLocaleString('en-US');
  if (v < 100000000) {
    const w = v / 10000;
    const s = w >= 100 ? Math.round(w).toLocaleString('en-US') : w >= 10 ? w.toFixed(1).replace(/\.0$/, '') : w.toFixed(2).replace(/\.?0+$/, '');
    return s + ' vạn';
  }
  const y = v / 100000000;
  if (y >= 10000) {
    const wy = y / 10000;
    return (wy >= 100 ? Math.round(wy).toLocaleString('en-US') : wy.toFixed(1).replace(/\.0$/, '')) + ' vạn ức';
  }
  const s = y >= 100 ? Math.round(y).toLocaleString('en-US') : y >= 10 ? y.toFixed(1).replace(/\.0$/, '') : y.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  return s + ' ức';
}

/** Trị số Chiến lực → nhận xét cảnh giới quy đổi trực quan (chỉ đọc hiển thị phụ trợ, không dùng để phán định) */
function realmTextOfPower(power, part) {
  if (!isNum(power) || power <= 0) return 'Phàm tục chưa nhập lưu';
  const p1 = part === 'Tiền Truyện';
  if (power >= 150000000000) return 'Chiến lực cảnh giới Long Thần Tối Cao';
  if (power >= 40000000000) return 'Chiến lực Siêu Thần Đỉnh Phong';
  if (power >= 9500000000) return 'Tương đương Chủ Thần Hệ Thống';
  if (power >= 2400000000) return 'Tương đương Thần Linh Trung Vị';
  if (power >= 720000000) return 'Tương đương Thần Linh Hạ Vị';
  if (power >= 450000000) return 'Cực cảnh Bán bộ Chân Thần';
  if (power >= 230000000) return 'Tương đương Bán Bộ Long Thần cấp 99';
  if (power >= 135000000) return p1 ? 'Tương đương Thiên Long Đỉnh Phong cao giai' : 'Tương đương Thiên Long Chân Thân cấp 99';
  if (power >= 80000000) return p1 ? 'Tương đương Thiên Long Đỉnh Phong cấp 99' : 'Tương đương Cấp Thiên Long cấp 99';
  const lv = Math.max(1, Math.min(98, Math.round(realmLvOfPower(power))));
  if (lv >= 95) return `Tương đương ${p1 ? 'Cấp Chủ Thần' : 'Siêu Việt Giả'} cấp ${lv}`;
  if (lv >= 91) return `Tương đương Cấp Ma Vương cấp ${lv}`;
  if (lv === 90) return 'Tương đương Chuẩn Phong Hào cấp 90';
  const idx = clampN(Math.ceil(lv / 10) - 1, 0, 8);
  const titles = ['Phàm Nhân Giác Tỉnh', 'Hạ Cấp Sơ Giai', 'Hạ Cấp Đỉnh Phong', 'Trung Cấp Thực Chiến', 'Trung Cấp Tinh Anh', 'Thượng Cấp Sơ Giai', 'Thượng Cấp Đỉnh Phong', 'Tối Thượng Cấp', 'Chuẩn Ma Vương'];
  return `Tương đương ${titles[idx]} cấp ${lv}`;
}

/** Niên hạn tu vi Sinh vật thần thoại → Chiến lực cơ chuẩn */
function beastBasePower(years, fierce) {
  if (!isNum(years) || years <= 0) return 10;
  if (years >= 1000000) return Math.round(520000000 * Math.pow(years / 1000000, 0.6));
  if (fierce || years >= 200000) return Math.round(logLogInterp(FIERCE_POWER_PTS, Math.max(years, 200000)));
  return Math.round(logLogInterp(BEAST_POWER_PTS, years));
}

// ───────── 2. Phân tách Ba Vùng Nhân Chiến lực toàn chiều & Đường cong hội tụ Phàm–Thần ─────────
function softGain(x, knee = 0.8, tail = 0.45) {
  if (!isNum(x) || x <= 0) return x || 0;
  return x <= knee ? x : knee + (x - knee) * tail;
}

// Hội tụ mượt Phàm–Thần: phàm trần (<=75) phát huy tối đa ưu thế thần mạch/siêu hoàn; từ 95–100+ thu hẹp dần tránh vỡ tuyến Long Thần Tối Cao
function divineScale(lv) {
  if (!isNum(lv) || lv <= 75) return 1.0;
  if (lv <= 95) return 1.0 - 0.35 * ((lv - 75) / 20);
  if (lv <= 100) return 0.65 - 0.41 * ((lv - 95) / 5);
  if (lv <= 120) return 0.24 - 0.08 * ((lv - 100) / 20);
  return 0.14;
}

const SOUL_QUALITY_GAIN = Object.freeze({
  "Phế": -0.30, "Phổ thông": 0, "Ưu tú": 0.12, "Đỉnh cấp": 0.30, "Thần cấp": 0.80, "Siêu Thần cấp": 1.65,
});
const SUB_SOUL_QUALITY_BONUS = Object.freeze({
  "Phế": 0, "Phổ thông": 0, "Ưu tú": 0.04, "Đỉnh cấp": 0.08, "Thần cấp": 0.15, "Siêu Thần cấp": 0.22,
});
const NON_COMBAT_ULT_ATTR_RE = /^(?:Thực|Thực phẩm|Đan dược|Đan hương|Luyện đan|Luyện khí|Tri thức|Trù nghệ|Nấu nướng|Rèn đúc|Y dược|Y thuật|Nông canh|Trồng trọt|Thư họa|Kinh thương|Tài chính|Giám định|Chế phù|Sinh hoạt|Tạp nghệ|Công nghệ|Dệt may|Câu cá|No bụng|Ấm áp|Chua cay|Hương thơm|Mùi hương|Mùi hôi|Tỉnh táo|Béo ngậy|Lười biếng|食|食物|炼丹|炼器|知识|厨艺|烹饪|锻造|医药|医术|农耕|种植|书画|经商|理财|鉴定|制符|生活|杂艺|工艺|织造|垂钓)$/iu;
const ULT_QUALITY_FACTOR = Object.freeze({
  "Phế": 1.0, "Phổ thông": 1.0, "Ưu tú": 1.0, "Đỉnh cấp": 1.0, "Thần cấp": 0.60, "Siêu Thần cấp": 0.40,
});
const ULT_ATTR_BASE_GAIN = 0.20;
const ULT_ATTR_CAP_MULT = 1.65;

function normalizeAttrName(raw) {
  return String(raw || '').trim().replace(/^(?:Cực\s*[Tt]r[íi]\s*(?:[Cc]hi\s*)?|Cực\s*[Cc]h[íi]\s*(?:[Cc]hi\s*)?|极致(?:之)?)/u, '').trim();
}

function collectUltimateAttrs(p) {
  const seen = new Map();
  for (const [, w] of entriesOf(p && p['Thần Khí'])) {
    for (const a of (w && w['Thuộc tính']) || []) {
      if (!a || !a['Cực chí'] || !a['Tên gọi']) continue;
      const name = normalizeAttrName(a['Tên gọi']);
      if (!name || seen.has(name)) continue;
      const weight = NON_COMBAT_ULT_ATTR_RE.test(name) ? 0.5 : 1.0;
      seen.set(name, { name, weight });
    }
  }
  return [...seen.values()].sort((a, b) => b.weight - a.weight);
}

function calcUltimateAttrGain(p, bestQuality, lvScale) {
  const list = collectUltimateAttrs(p);
  if (!list.length) return { gain: 0, names: [] };
  let weighted = 0;
  for (let i = 0; i < list.length; i += 1) {
    const decay = i === 0 ? 1.0 : i === 1 ? 0.45 : 0.15;
    weighted += list[i].weight * decay;
  }
  const qFactor = ULT_QUALITY_FACTOR[bestQuality] ?? 1.0;
  const gain = Math.min(ULT_ATTR_CAP_MULT, weighted) * ULT_ATTR_BASE_GAIN * qFactor * lvScale;
  return { gain, names: list.map((x) => x.name) };
}
const BLOOD_TIER_GAIN = Object.freeze({
  "Phàm Huyết": 0.06, "Linh Huyết": 0.14, "Chân Linh": 0.35, "Đế Hoàng": 1.05, "Chí Tôn": 3.10, "Thái Sơ": 5.20,
});
function calcBloodRingGain(count) {
  let g = 0;
  const n = clampN(Math.round(count || 0), 0, 10);
  for (let i = 1; i <= n; i += 1) g += i <= 4 ? 0.12 : i <= 7 ? 0.20 : 0.28;
  return Math.min(2.0, g);
}
function beastExpectedBloodGain(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 700000) return 0.55;
  if (fierce || years >= 200000) return 0.35;
  if (years >= 100000) return 0.22;
  if (years >= 10000) return 0.10;
  return 0.05;
}

const LUCK_COMBAT_RE = /chiến lực|giao chiến|đối địch|sát phạt|phá phòng|công phạt|cường công|bạo kích|phong mang|bá thể|bất bại|vượt cấp|vượt bậc|tử chiến|huyết chiến|thần uy|kiếm ý|thương ý|quyền ý|chùy ý|vô địch|hộ thể|giảm thương|áp chế đối thủ|战力|交战|对敌|杀伐|破防|攻伐/iu;
const LUCK_COMBAT_TIER = Object.freeze({ "Trắng": 0.03, "Vàng": 0.06, "Tím": 0.10, "Đỏ": 0.16, "Kim": 0.25, "Thải": 0.38, "Ách": -0.08, "Tuyệt": -0.12 });

const STD_RING_YEARS = Object.freeze([400, 700, 1500, 4500, 10000, 20000, 40000, 65000, 90000]);
const BONE_SLOT_WEIGHT = Object.freeze({ "Thân mình": 1.5, "Thân": 1.5, "Ngoại phụ": 1.35, "Ngoại phụ 2": 1.35, "Đầu": 1.3, "Tay phải": 1.1, "Tay trái": 1.0, "Chân trái": 0.9, "Chân phải": 0.9 });
const CORE_FORM_GAIN = Object.freeze({ "Long hạch": 0.12, "Đơn long hạch": 0.12, "Tinh thần Long hạch": 0.14, "Long hạch tinh thần": 0.14, "Đồng vị cộng chấn": 0.18, "Âm Dương bổ khuyết": 0.24, "Long hạch": 0.26, "Tam long hạch": 0.30 });
const SELF_SKILL_GAIN = Object.freeze({ "Sơ thành": 0.04, "Tiểu thành": 0.08, "Đại thành": 0.14, "Viên mãn": 0.22 });

const ARMOR_MUL_PTS = Object.freeze({
  1: [[10, 2.20], [50, 1.85], [70, 1.45], [80, 1.28], [90, 1.15], [99, 1.05], [120, 1.02]],
  2: [[10, 3.20], [60, 2.40], [70, 1.85], [80, 1.52], [90, 1.28], [95, 1.15], [99, 1.08], [120, 1.03]],
  3: [[10, 4.50], [60, 3.40], [70, 2.50], [80, 1.90], [90, 1.52], [95, 1.32], [99, 1.18], [120, 1.06]],
  4: [[10, 6.50], [70, 4.50], [80, 3.20], [90, 2.45], [95, 2.15], [99, 1.95], [100, 1.55], [110, 1.32], [120, 1.18], [150, 1.08]],
  5: [[70, 5.50], [90, 3.10], [99, 2.40], [100, 1.95], [110, 1.62], [120, 1.38], [135, 1.22], [150, 1.12]],
  6: [[70, 7.00], [90, 3.80], [99, 2.95], [100, 2.45], [110, 2.05], [120, 1.75], [135, 1.48], [150, 1.25]],
});

const MECH_POWER_FLOOR = Object.freeze({ "Trắng": 300, "Vàng": 3500, "Tím": 25000, "Đen": 250000, "Đỏ": 2500000 });
const ARTIFACT_SUPER_RE = /Long Thần Thương|Long Thần Chiến Giáp|Thăng Long Trụ|Thánh Thương True Longinus|Tam Xoa Kích|Ma Kiếm Gram|Ma Kiếm Gram|Ma Kiếm Gram|Hoàng Kim Long Thương|Bạch Ngân Long Thương|Ngân Long Thương|Thiên Thánh Liệt Uyên Kích|Long Thần Hạch Tâm|Long Thần Chi Tâm|Vĩnh Hằng Chi Nhãn|Tam Giới Thẩm Phán Chi Kiếm|Hỗn Độn Chi Kiếm|Hận Địa Vô Hoàn|Thẩm Phán Thiên Bình|Siêu Thần Binh/iu;
const ARTIFACT_HALF_RE = /Bán Thần Binh|Ngụy Thần Binh|Sơ hình Thần Binh|Mảnh vỡ|Phỏng chế/iu;
const ARTIFACT_GAIN = Object.freeze({ "Bán Thần Binh": 0.25, "Thần Binh": 0.75, "Siêu Thần Binh": 1.85 });

const FUSION_SUPER_RE = /Long Thần Biến|Cửu Thải Thần Long|Song Thần Long Biến|Long Thần Tối Cao Dung Hợp/iu;
const FUSION_GOD_RE = /Song Thần Cộng Tồn|Phục Hoạt Chi Quang|Thôi Xán Trung Đích Điêu Linh|Hoàng Kim Chi Lộ|Cực Đống Trung Đích Sí Liệt|Thiên Đế Chi Chùy|Tử Kim Điệp Long Biến|Băng Sương Trung Đích Độc Vũ|Nữ Thần Điệp/iu;
const FUSION_TOP_RE = /U Minh Bạch Hổ|Yêu Mị|Băng Tuyết Phiêu Linh|Hoàng Kim Thánh Long|Thiên La Địa Võng/iu;
const FUSION_TIER_MUL = Object.freeze({ "Phổ thông": 1.8, "Đỉnh cấp": 2.8, "Thần cấp": 4.5, "Siêu Thần cấp": 8.0 });

const SHELL_PEAK_POWER = Object.freeze({
  1: 250, 2: 800, 3: 2800, 4: 9000, 5: 35000, 6: 150000,
  7: 800000, 8: 6000000, 9: 180000000, 10: 700000000, 11: 2500000000, 12: 8500000000,
});
const HIDDEN_WEAPONS = Object.freeze([
  { "Tên": 'Hoàng Hôn Thánh Thương Tuyệt Kích', "Khớp": /Hoàng Hôn Thánh Thương|True Longinus/iu, "Đỉnh": 450000000, "Phá phòng pháp tắc": true, "Rút cạn ma lực": true, "Cần tứ tuyệt": true, "Giải thích": 'Một đòn xuyên thủng mọi kết giới thần ma, triệt tiêu phòng ngự pháp tắc của mục tiêu' },
  { "Tên": 'Long Đạn Crimson Blaster', "Khớp": /Crimson Blaster|Long Đạn Xích Long/iu, "Đỉnh": 35000000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Pháo kích ma lực Xích Long Đế nén cực hạn oanh tạc diện rộng' },
  { "Tên": 'Ma Kiếm Đế Hoàng Gram', "Khớp": /Ma Kiếm Gram|Gram/iu, "Đỉnh": 22000000, "Phá phòng pháp tắc": true, "Rút cạn ma lực": false, "Cần tứ tuyệt": true, "Giải thích": 'Đệ nhất Ma kiếm Đồ Long chém toạc giáp trụ và ma pháp hộ thể' },
  { "Tên": 'Thánh Kiếm Đồ Long Ascalon', "Khớp": /Ascalon/iu, "Đỉnh": 12000000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Thánh kiếm Đồ Long gây sát thương khắc chế chí mạng lên Long tộc và Ác quỷ' },
  { "Tên": 'Mưa Quang Kiếm Thánh Đường', "Khớp": /Mưa Quang Kiếm|Excalibur/iu, "Đỉnh": 9000000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Hàng chục lưỡi kiếm ánh sáng thánh khiết liên hoàn xuyên phá cương khí' },
  { "Tên": 'Pháp Trận Hủy Diệt Gremory', "Khớp": /Pháp Trận Hủy Diệt|Ma Lực Hủy Diệt/iu, "Đỉnh": 1800000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Ma lực Hủy Diệt cô đặc nghiền nát mục tiêu trong phạm vi khóa chặt' },
  { "Tên": 'Huyết Độc Samael Chú Ấn', "Khớp": /Độc Samael|Samael/iu, "Đỉnh": 450000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Lời nguyền xà độc chuyên phế trừ sinh lực Rồng và Thần Xà' },
  { "Tên": 'Thánh Thủy Chúc Phúc Vũ Trang', "Khớp": /Thánh Thủy|Linh Đạn Thánh Quang/iu, "Đỉnh": 35000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Vũ khí thánh quang tiêu chuẩn của Giáo hội uy hiếp Ác quỷ Trung cấp trở xuống' },
]);

function inferArtifactTier(name, rawTier, desc) {
  if (rawTier === 'Bán Thần Binh' || rawTier === 'Thần Binh' || rawTier === 'Siêu Thần Binh') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (ARTIFACT_SUPER_RE.test(text)) return 'Siêu Thần Binh';
  if (ARTIFACT_HALF_RE.test(text)) return 'Bán Thần Binh';
  return 'Thần Binh';
}

function inferFusionTier(name, rawTier, desc) {
  if (rawTier === 'Phổ thông' || rawTier === 'Đỉnh cấp' || rawTier === 'Thần cấp' || rawTier === 'Siêu Thần cấp') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (FUSION_SUPER_RE.test(text)) return 'Siêu Thần cấp';
  if (FUSION_GOD_RE.test(text)) return 'Thần cấp';
  if (FUSION_TOP_RE.test(text)) return 'Đỉnh cấp';
  return 'Phổ thông';
}

/** Tầng bậc sinh mệnh: 0=Phàm tục, 1=Chân Thần giữ Thần vị, 2=Long Thần Tối Cao */
function lifeTierOf(p, part) {
  const seat = p && p['Thần đồ'] && p['Thần đồ']['Thần vị'];
  const rank = (seat && seat['Thần giai']) || (p && p['Thần giai']) || '';
  if (rank === 'Long Thần Tối Cao') return 2;
  if (seat || (rank && GOD_BASE_POWER[rank] >= 800000000)) return 1;
  return 0;
}

/** Tính Chiến lực cơ chuẩn tu vi (chưa nhân ba vùng trang bị) */
function calcBasePower(p, part) {
  if (!p) return 10;
  let base = 10;
  const isBeast = !isNum(p['Cấp bậc Ma lực']) && isNum(p['Niên hạn tu vi']);
  if (isNum(p['Cấp bậc Ma lực'])) {
    base = basePowerAtLv(p['Cấp bậc Ma lực']);
    if (p['Cấp bậc Ma lực'] === 99 && !isTrueGod(p)) {
      if (PEAK_BASE_POWER[p['Cực hạn giai vị']]) base = Math.max(base, PEAK_BASE_POWER[p['Cực hạn giai vị']]);
      const sp = p['Tinh thần lực'] || {};
      if (!sp['Thần thức'] && spiritRealm(sp['Điểm số'], part) === 'Vô Hạn Thần Thức') base = Math.round(base * 1.18);
    }
  } else if (isBeast) {
    base = beastBasePower(p['Niên hạn tu vi'], p['Cổ Long Vương']);
    if (isNonCombatBeast(p)) base = Math.min(base, 45000);
  }
  const seat = p['Thần đồ'] && p['Thần đồ']['Thần vị'];
  if (seat && GOD_BASE_POWER[seat['Thần giai']]) base = Math.max(base, GOD_BASE_POWER[seat['Thần giai']]);
  if (!seat && p['Thần giai'] && GOD_BASE_POWER[p['Thần giai']]) base = Math.max(base, GOD_BASE_POWER[p['Thần giai']]);
  return Math.max(8, Math.round(base));
}

/** Vùng nhân 1: Thiên phú Bản nguyên (Thần Khí × Huyết mạch & Khí vận; hỗ trợ 5 ô huyết mạch, đồng nguyên Long Thần, giải phóng dần khi cấp thấp & hội tụ Phàm–Thần) */
function calcOriginMultiplier(p, baseLv, details) {
  let soulSum = 0;
  let bloodSum = 0;
  const isBeastOnly = !isNum(p && p['Cấp bậc Ma lực']) && isNum(p && p['Niên hạn tu vi']);
  const souls = entriesOf(p && p['Thần Khí']).filter(([, w]) => w && w['Hình thái'] !== 'Huyết mạch');
  const bloodRings = entriesOf(p && p['Thần Khí']).filter(([, w]) => w && w['Hình thái'] === 'Huyết mạch');
  const lvScale = isNum(baseLv) && baseLv < 30 ? (0.35 + 0.65 * clampN(baseLv / 30, 0, 1)) : 1;

  let bestQuality = null;
  if (souls.length || bloodRings.length) {
    let bestQg = -Infinity;
    for (const [, sw] of [...souls, ...bloodRings]) {
      const q = sw && sw['Phẩm chất'];
      if (q == null || !(q in SOUL_QUALITY_GAIN)) continue;
      const qg = SOUL_QUALITY_GAIN[q];
      if (qg > bestQg) { bestQg = qg; bestQuality = q; }
    }
    if (!Number.isFinite(bestQg)) bestQg = 0;
    if (bestQg !== 0) {
      const effQg = bestQg > 0 ? bestQg * lvScale : bestQg;
      soulSum += effQg;
      details.push(`Thần Khí ${bestQuality} ${effQg > 0 ? '+' : ''}${Math.round(effQg * 100)}%`);
    }
    if (souls.length >= 2) {
      const ranked = [...souls].sort((a, b) => (SOUL_QUALITY_GAIN[b[1] && b[1]['Phẩm chất']] ?? 0) - (SOUL_QUALITY_GAIN[a[1] && a[1]['Phẩm chất']] ?? 0));
      const subQuality = ranked[1] && ranked[1][1] ? ranked[1][1]['Phẩm chất'] : null;
      const subBonus = SUB_SOUL_QUALITY_BONUS[subQuality] ?? 0;
      const extra = ((souls.length >= 3 ? 0.32 : 0.20) + subBonus) * lvScale;
      soulSum += extra;
      details.push(`Nội tại ${souls.length >= 3 ? 'Tam sinh' : 'Song sinh'} Thần Khí +${Math.round(extra * 100)}%`);
    } else if (souls.length === 1 && bloodRings.length >= 1) {
      const extra = 0.18 * lvScale;
      soulSum += extra;
      details.push(`Song tu Thần Khí – Khí Huyết +${Math.round(extra * 100)}%`);
    }
    const ult = calcUltimateAttrGain(p, bestQuality, lvScale);
    if (ult.gain >= 0.01) {
      soulSum += ult.gain;
      const label = ult.names.slice(0, 3).join(', ') + (ult.names.length > 3 ? ` v.v. (${ult.names.length} mục)` : '');
      details.push(`Thuộc tính Cực trí (${label}) +${Math.round(ult.gain * 100)}%`);
    }
  }
  if (isNum(p && p['Ma lực tiên thiên']) && p['Ma lực tiên thiên'] >= 10) {
    soulSum += p['Ma lực tiên thiên'] >= 20 ? 0.12 : 0.05;
  }

  let sealRings = 0;
  const bList = entriesOf(p && p['Huyết mạch']).map(([bn, b]) => {
    const pur = clampN(isNum(b && b['Nồng độ']) ? b['Nồng độ'] : 60, 0, 100);
    const tier = (b && b['Phẩm cấp']) || (typeof bloodTier === 'function' && b ? bloodTier(b['Nguồn vị'], pur) : 'Phàm Huyết');
    const baseG = BLOOD_TIER_GAIN[tier] || 0.06;
    const cap = Math.max(1, isNum(b && b['Giới hạn thức tỉnh']) && b['Giới hạn thức tỉnh'] > 0 ? b['Giới hạn thức tỉnh'] : 9);
    const wake = clampN(isNum(b && b['Tầng thức tỉnh']) ? b['Tầng thức tỉnh'] : 0, 0, cap);
    if (cap === 18 && wake >= 2) sealRings = Math.max(sealRings, Math.min(9, Math.floor(wake / 2)));
    const pK = 0.42 + 0.58 * (pur / 100);
    const wK = 0.28 + 0.72 * Math.pow(wake / cap, 1.15);
    const g = baseG * pK * wK * lvScale;
    return { bn, tier, g };
  }).sort((a, b) => b.g - a.g);

  if (bList.length) {
    let bg = bList[0].g + bList.slice(1).reduce((acc, x) => acc + x.g * 0.48, 0);
    if (isBeastOnly) bg = Math.max(0, bg - beastExpectedBloodGain(p['Niên hạn tu vi'], p['Cổ Long Vương']));
    if (bg >= 0.02) {
      bloodSum += bg;
      const subCnt = bList.length - 1;
      details.push(`${bList[0].bn} (${bList[0].tier}${subCnt > 0 ? ` + ${subCnt} mạch phụ` : ''}) +${Math.round(bg * 100)}%`);
    }
  }

  let brCount = 0;
  for (const [, bw] of bloodRings) brCount += ((bw && bw['Ấn thức tỉnh']) || []).length;
  const effBrCount = Math.max(brCount, sealRings);
  if (effBrCount > 0) {
    const brg = calcBloodRingGain(effBrCount) * lvScale;
    bloodSum += brg;
    details.push(`Khí Huyết Ấn Thức Tỉnh×${effBrCount} +${Math.round(brg * 100)}%`);
  }

  if (p && p['Khí vận'] && isObj(p['Khí vận']['Từ khóa'])) {
    let lg = 0;
    for (const [, e] of entriesOf(p['Khí vận']['Từ khóa'])) {
      if (!e || e['Trạng thái'] !== 'Đang hiệu lực') continue;
      if (e['Phẩm cấp'] === 'Ách' || e['Phẩm cấp'] === 'Tuyệt') {
        if (/suy yếu|trọng thương|phản phệ|thể yếu|tổn hao/iu.test((e['Cái giá'] || '') + ' ' + (e['Hiệu quả'] || ''))) {
          lg += LUCK_COMBAT_TIER[e['Phẩm cấp']] || -0.08;
        }
      } else if (e['Hạng mục'] === 'Thể chất' || e['Hạng mục'] === 'Huyết mạch' || LUCK_COMBAT_RE.test(e['Hiệu quả'] || '')) {
        lg += LUCK_COMBAT_TIER[e['Phẩm cấp']] || 0.04;
      }
    }
    lg = clampN(lg, -0.25, 0.55);
    if (Math.abs(lg) >= 0.02) {
      bloodSum += lg;
      details.push(`Khí vận mệnh cách ${lg > 0 ? '+' : ''}${Math.round(lg * 100)}%`);
    }
  }

  const dScale = divineScale(baseLv);
  const sScaled = soulSum > 0 ? soulSum * dScale : soulSum;
  const bScaled = bloodSum > 0 ? bloodSum * dScale : bloodSum;
  const mSoul = Math.max(0.55, 1 + softGain(sScaled, 2.2, 0.60));
  const mBlood = Math.max(0.70, 1 + softGain(bScaled, 4.2, 0.62));
  return Math.max(0.55, Math.round((mSoul * mBlood) * 1000) / 1000);
}

function calcSingleSoulRingGain(rings) {
  if (!Array.isArray(rings) || !rings.length) return 0;
  let rg = 0;
  rings.forEach((r, idx) => {
    if (!r) return;
    if (r['Thần cấp']) { rg += 0.24; return; }
    const y = isNum(r['Niên hạn']) ? r['Niên hạn'] : null;
    if (y != null && y >= 1000000) { rg += 0.44 + (idx < 6 ? 0.14 : 0); return; }
    if (r['Cổ Long Vương'] || (y != null && y >= 200000)) {
      const yy = Math.max(200000, y || 200000);
      rg += 0.26 + 0.09 * Math.log10(yy / 100000) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y >= 100000) {
      const gl = Math.max(1, Math.floor(y / 100000));
      rg += 0.20 + 0.03 * (gl - 1) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y > 0 && idx < STD_RING_YEARS.length) {
      const std = STD_RING_YEARS[idx];
      const ratio = Math.max(10, y) / std;
      if (ratio <= 2.0) rg += clampN(0.055 * Math.log10(ratio), -0.05, 0.03);
      else rg += clampN(0.055 * Math.log10(2.0) + 0.24 * Math.log10(ratio / 2.0), 0, 0.34);
    }
  });
  return rg;
}

/** Vùng nhân 2: Cấu trúc tu vi (Ấn thức tỉnh chính & phụ, Quân Cờ Ác Quỷ 6 món + Ngoại phụ, Long hạch, Khế ước linh, Tinh thần lực, Bí pháp & Tự sáng tạo) */
function calcBuildMultiplier(p, part, baseLv, details) {
  let sum = 0;
  const isBeastOnly = !isNum(p && p['Cấp bậc Ma lực']) && isNum(p && p['Niên hạn tu vi']);
  const souls = entriesOf(p && p['Thần Khí']).filter(([, sw]) => sw && sw['Hình thái'] !== 'Huyết mạch');

  const ringedSouls = souls
    .filter(([, sw]) => Array.isArray(sw['Ấn thức tỉnh']) && sw['Ấn thức tỉnh'].length > 0)
    .map(([, sw]) => ({ sw, g: calcSingleSoulRingGain(sw['Ấn thức tỉnh']), q: SOUL_QUALITY_GAIN[sw['Phẩm chất']] ?? 0 }))
    .sort((a, b) => (b.g - a.g) || (b.sw['Ấn thức tỉnh'].length - a.sw['Ấn thức tỉnh'].length) || (b.q - a.q));
  if (ringedSouls.length) {
    let rg = ringedSouls[0].g;
    let subRg = 0;
    for (let i = 1; i < ringedSouls.length; i += 1) {
      subRg += Math.max(0, ringedSouls[i].g) * 0.50;
    }
    rg += subRg;
    if (Math.abs(rg) >= 0.03) {
      sum += rg;
      details.push(`Cấu hình Ấn thức tỉnh${subRg >= 0.05 ? ' (kèm hoàn phụ)' : ''} ${rg > 0 ? '+' : ''}${Math.round(rg * 100)}%`);
    }
  }

  const bones = entriesOf(p && p['Quân Cờ Ác Quỷ']);
  if (bones.length) {
    let bg = 0;
    const mainSlotSet = new Set();
    for (const [slot, b] of bones) {
      if (!b) continue;
      const isExt = slot === 'Ngoại phụ' || slot === 'Ngoại phụ 2';
      const wt = BONE_SLOT_WEIGHT[slot] || (isExt ? 1.35 : 1.0);
      if (!isExt && BONE_SLOT_WEIGHT[slot]) mainSlotSet.add(slot === 'Thân' ? 'Thân mình' : slot);
      const y = isNum(b['Niên hạn']) ? b['Niên hạn'] : 10000;
      let unit = 0.055;
      if (y >= 1000000) unit = 0.26;
      else if (y >= 200000) unit = 0.18 + 0.04 * Math.log10(y / 200000);
      else if (y >= 100000) unit = 0.13;
      else if (y >= 50000) unit = 0.085;
      else if (y >= 10000) unit = 0.055;
      else unit = 0.03;
      bg += unit * wt;
    }
    const mainSlots = mainSlotSet.size;

    if (mainSlots >= 6) bg += 0.30;
    bg = softGain(bg, 0.80, 0.5);
    if (bg >= 0.02) {
      sum += bg;
      details.push(`Quân Cờ Ác Quỷ×${bones.length}${mainSlots >= 6 ? ' (cộng hưởng 6 bộ phận)' : ''} +${Math.round(bg * 100)}%`);
    }
  }

  const coresRaw = p && p['Long hạch'];
  const cores = Array.isArray(coresRaw) ? coresRaw : isObj(coresRaw) ? Object.values(coresRaw) : [];
  if (cores.length) {
    let cg = 0;
    for (const c of cores) {
      if (!c) continue;
      const st = String(c['Giai đoạn'] || '');
      if (st === 'Ngưng thành' || st === 'Thoái biến') cg += CORE_FORM_GAIN[c['Hình thái']] || 0.12;
      else if (st === 'Sơ hình') cg += 0.04;
      else if (/Nứt|Vỡ/iu.test(st)) cg -= 0.16;
      else if (/Tổn thương/iu.test(st)) cg -= 0.10;
      else if (/Phong ấn/iu.test(st)) cg -= 0.06;
    }
    if (isBeastOnly && p['Niên hạn tu vi'] >= 100000 && cg > 0) cg = Math.max(0, cg - 0.16);
    cg = clampN(cg, -0.35, 0.72);
    if (Math.abs(cg) >= 0.03) {
      sum += cg;
      details.push(`Long hạch×${cores.length} ${cg > 0 ? '+' : ''}${Math.round(cg * 100)}%`);
    }
  }

  let spg = 0;
  for (const [, sw] of entriesOf(p && p['Thần Khí'])) {
    for (const [, sp] of entriesOf(sw && sw['Khế ước linh'])) {
      if (!sp || (sp['Trạng thái'] && sp['Trạng thái'] !== 'Bình thường') || sp['Có ý thức'] === false) continue;
      const y = isNum(sp['Niên hạn']) ? sp['Niên hạn'] : 0;
      if (y >= 1000000) spg += 0.14;
      else if (sp['Cổ Long Vương'] || y >= 200000) spg += 0.10;
      else if (y >= 100000) spg += 0.06;
      else if (y >= 10000) spg += 0.025;
    }
  }
  spg = Math.min(0.38, spg);
  if (spg >= 0.03) {
    sum += spg;
    details.push(`Khế ước linh hiệp chiến +${Math.round(spg * 100)}%`);
  }

  const sp = (p && p['Tinh thần lực']) || {};
  const L = isNum(p && p['Cấp bậc Ma lực']) ? p['Cấp bậc Ma lực'] : isBeastOnly ? Math.min(99, realmLvOfPower(beastBasePower(p['Niên hạn tu vi'], p['Cổ Long Vương']))) : 0;
  if (sp['Thần thức'] && !isTrueGod(p) && L < 100) {
    sum += 0.45;
    details.push('Phàm thân tu xuất Thần thức +45%');
  } else if (isNum(sp['Điểm số']) && L > 0 && L < 100) {
    const curRealm = SPIRIT_REALMS.indexOf(spiritRealm(sp['Điểm số'], part));
    const expRealm = L < 20 ? 0 : L < 45 ? 1 : L < 70 ? 2 : L < 88 ? 3 : L < 98 ? 4 : 5;
    const diff = curRealm - expRealm;
    if (diff > 0) {
      const sg = Math.min(0.32, diff * 0.11);
      sum += sg;
      details.push(`Tinh thần vượt bậc (${SPIRIT_REALMS[curRealm]}) +${Math.round(sg * 100)}%`);
    }
  }

  let artG = 0;
  for (const [, a] of entriesOf(p && p['Bí pháp'])) {
    if (!a || (a['Thẻ bí pháp'] && a['Thẻ bí pháp']['Đang vận chuyển'] === false)) continue;
    const txt = `${a['Độ thuần thục'] || ''} ${a['Số tầng'] || ''}`;
    if (/viên mãn|hạo hãn|đại thành|nhập vi|đệ cửu|đệ bát|đệ thất|tầng 9|tầng 8|tầng 7|cực cảnh|圆满|大成/iu.test(txt)) artG += 0.08;
    else if (/tinh thông|tiểu thành|đệ lục|đệ ngũ|đệ tứ|tầng 6|tầng 5|tầng 4|giới tử|精通|小成/iu.test(txt)) artG += 0.05;
    else artG += 0.025;
  }
  artG = Math.min(0.24, artG);

  const moveScores = entriesOf(p && p['Tuyệt kỹ tự sáng']).map(([, m]) => {
    const prof = String((m && m['Độ thuần thục']) || '');
    for (const [k, v] of Object.entries(SELF_SKILL_GAIN)) if (prof.includes(k)) return v;
    return 0.05;
  }).sort((a, b) => b - a);
  const moveG = Math.min(0.42, moveScores.slice(0, 3).reduce((a, b) => a + b, 0));
  if (artG + moveG >= 0.03) {
    sum += artG + moveG;
    details.push(`Bí pháp & Tuyệt học tự sáng tạo +${Math.round((artG + moveG) * 100)}%`);
  }

  const dScale = divineScale(baseLv);
  const scaledSum = sum > 0 ? sum * dScale : sum;
  return Math.max(0.60, Math.round((1 + softGain(scaledSum, 2.6, 0.62)) * 1000) / 1000);
}

/** Hệ số mặc Khải giáp Cấm Thủ (1–6 chữ) */
function calcArmorMul(armor, refLv) {
  if (!armor || armor['Trạng thái'] !== 'Đang trang bị') return 1;
  const w = clampN(Math.round(Number(armor['Số chữ']) || 1), 1, 6);
  const fullMul = linInterp(ARMOR_MUL_PTS[w], Math.max(10, refLv));
  const gain = Math.max(0, fullMul - 1);
  const coreK = /cốt lõi|hạch tâm|核心/iu.test(armor['Hình thái'] || '') ? 0.6 : 1;
  const fitK = isNum(armor['Độ ăn ý']) ? clampN(0.5 + 0.5 * (clampN(armor['Độ ăn ý'], 0, 100) / 100), 0.5, 1) : 1;
  return 1 + gain * coreK * fitK;
}

const MANUAL_BUFF_MAP = Object.freeze({
  "Tăng nhẹ": 0.15, "Hỗ trợ tăng cường": 0.30, "Bí pháp bộc phát": 0.35, "Tạc hoàn tử chiến": 0.75,
});
const MANUAL_DEBUFF_MAP = Object.freeze({
  "Bị hạn chế nhẹ": 0.15, "Trọng thương suy yếu": 0.35, "Pháp tắc phong cấm": 0.60,
});

function manualEffectRate(name, e) {
  if (!e || e['Tự động']) return 0;
  const label = `${name || ''} ${e['Mức độ'] || ''} ${e['Nguồn gốc'] || ''}`;
  const kind = e['Loại hình'];
  const tier = e['Mức độ'];
  if (kind === 'Hạn chế') {
    if (tier && MANUAL_DEBUFF_MAP[tier]) return -MANUAL_DEBUFF_MAP[tier];
    if (/phong cấm|phong ấn|cấm cố/iu.test(label)) return -0.55;
    if (/trọng thương|trọng sang|phản phệ/iu.test(label)) return -0.35;
    const raw = Math.abs(Number(e['Trị số']) || 0);
    return -clampN(raw > 1 ? raw / 100 : raw || 0.15, 0.05, 0.65);
  }
  if (kind === 'Gia thành') {
    if (/tạc hoàn|炸环/iu.test(label)) return 0.75;
    if (tier && MANUAL_BUFF_MAP[tier]) return Math.min(0.35, MANUAL_BUFF_MAP[tier]);
    const raw = Number(e['Trị số']) || 0;
    const rate = raw > 1 ? Math.min(0.35, raw * 0.025) : raw;
    return clampN(rate, 0, 0.35);
  }
  return 0;
}

/** Tính toàn bộ bảng Chiến lực một nhân vật */
function calcPersonPower(p, part) {
  const details = [];
  const base = calcBasePower(p, part);
  const baseLv = Math.max(isNum(p && p['Cấp bậc Ma lực']) ? p['Cấp bậc Ma lực'] : 0, realmLvOfPower(base));
  const mOrigin = calcOriginMultiplier(p, baseLv, details);
  const mBuild = calcBuildMultiplier(p, part, baseLv, details);
  const normal = Math.max(5, Math.round(base * mOrigin * mBuild));
  const refLv = realmLvOfPower(normal);

  let stateAdd = 0;
  let armorMul = 1;
  let mechFloor = 0;
  const g = (p && p['Trang bị']) || {};

  for (const [wn, w] of entriesOf(p && p['Thần Khí'])) {
    if (w && w['Cấm Thủ Hóa'] === 'Đang triển khai') {
      const avatarG = w['Phẩm chất'] === 'Siêu Thần cấp' ? 0.48 : w['Phẩm chất'] === 'Thần cấp' ? 0.40 : 0.32;
      stateAdd += avatarG;
      details.push(`Chân thân ${wn} triển khai +${Math.round(avatarG * 100)}%`);
      break;
    }
  }

  for (const [dn, d] of entriesOf(p && p['Lĩnh vực'])) {
    if (!d || d['Trạng thái'] !== 'Đang triển khai') continue;
    const pct = clampN(Number(d['Phần trăm gia thành']) || 0, 0, 200);
    const dg = (d['Tầng bậc'] === 'Thần cấp' ? 0.60 : 0.22) + (pct / 100) * 0.35;
    stateAdd += dg;
    details.push(`${dn} triển khai +${Math.round(dg * 100)}%`);
  }

  if (g['Khải giáp Cấm Thủ'] && g['Khải giáp Cấm Thủ']['Trạng thái'] === 'Đang trang bị') {
    armorMul = calcArmorMul(g['Khải giáp Cấm Thủ'], refLv);
    if (armorMul > 1.01) details.push(`Mặc Khải giáp Cấm Thủ ${g['Khải giáp Cấm Thủ']['Số chữ'] || 1} chữ ×${armorMul.toFixed(2)}`);
  }
  if (g['Thần trang cơ giáp'] && /lái|xuất chiến|khởi động|kích hoạt|tác chiến|đang dùng|trang bị/iu.test(g['Thần trang cơ giáp']['Trạng thái'] || '')) {
    mechFloor = MECH_POWER_FLOOR[g['Thần trang cơ giáp']['Màu sắc']] || 0;
  }

  const rawArts = entriesOf(p && p['Thần đồ'] && p['Thần đồ']['Thần binh']).filter(([, art]) => art && art['Đang trang bị'] !== false);
  const hasDragonGodSpear = rawArts.some(([an]) => /Long Thần Thương/iu.test(an));
  const eqArts = [];
  let superBacklash = null;
  const mortalArtK = baseLv < 60 ? 1.85 : baseLv < 95 ? (1.85 - 0.85 * ((baseLv - 60) / 35)) : 1.0;
  for (const [an, art] of rawArts) {
    if (hasDragonGodSpear && /Hoàng Kim Long Thương|Bạch Ngân Long Thương|Ngân Long Thương/iu.test(an) && !/Long Thần Thương/iu.test(an)) continue;
    const tier = inferArtifactTier(an, art['Phẩm cấp'], art['Giải thích']);
    const aff = clampN(isNum(art['Độ thân hòa']) ? art['Độ thân hòa'] : 50, 0, 100);
    const affK = 0.35 + 0.65 * (aff / 100);
    const baseAg = /Long Thần Thương|Tam Giới Thẩm Phán Chi Kiếm/iu.test(an) ? 2.25 : (ARTIFACT_GAIN[tier] || 0.5);
    const ag = baseAg * affK * (tier === 'Siêu Thần Binh' ? mortalArtK : 1.0);
    eqArts.push({ an, tier, aff, ag });
  }
  eqArts.sort((a, b) => b.ag - a.ag);
  if (eqArts.length) {
    const bestArt = eqArts[0];
    const extraArts = eqArts.slice(1, 3);
    const extraAg = extraArts.reduce((acc, x) => acc + x.ag * 0.32, 0);
    const totalAg = bestArt.ag + extraAg;
    stateAdd += totalAg;
    const extraTxt = extraArts.length ? ` (cộng hưởng ${extraArts.map((x) => x.an).join(', ')})` : '';
    details.push(`Cầm ${bestArt.tier} "${bestArt.an}"${extraTxt} +${Math.round(totalAg * 100)}%`);
    if (bestArt.tier === 'Siêu Thần Binh' && lifeTierOf(p, part) === 0 && bestArt.aff < 80) {
      const hpCost = Math.max(5, Math.round((80 - bestArt.aff) * 0.35));
      superBacklash = {
        "Thần binh": bestArt.an,
        "Độ thân hòa": bestArt.aff,
        "Trừ khí huyết mỗi hiệp": hpCost,
        "Giải thích": `Phàm thân độ thân hòa thấp (${bestArt.aff}%) cưỡng ép thúc giục Siêu Thần Binh, mỗi hiệp phản phệ khoảng ${hpCost}% khí huyết`,
      };
    }
  }

  let manualBuff = 0, manualDebuff = 0;
  for (const [en, ef] of entriesOf(p && p['Trạng thái hiệu lực'])) {
    const r = manualEffectRate(en, ef);
    if (r > 0) manualBuff = Math.max(manualBuff, r);
    else if (r < 0) manualDebuff += -r;
  }
  stateAdd += manualBuff;

  let combat = normal * armorMul * (1 + stateAdd);
  if (mechFloor > 0) {
    if (armorMul > 1.01) combat = Math.max(combat, mechFloor) * 1.18;
    else combat = Math.max(combat, mechFloor);
  }

  let penaltyMul = Math.max(0.25, 1 - Math.min(0.75, manualDebuff));
  const res = (p && p['Tài nguyên']) || {};
  const hp = isNum(res['Khí huyết hình chiếu']) ? res['Khí huyết hình chiếu'] : isNum(res['Khí huyết']) ? res['Khí huyết'] : 100;
  const wounds = Array.isArray(p && p['Thương thế']) ? p['Thương thế'].join(' ') : '';
  if (hp <= 0 || /hấp hối|thoi thóp/iu.test(wounds)) penaltyMul *= 0.25;
  else if (hp <= 20 || /trọng thương|đứt kinh mạch|tổn thương bản nguyên/iu.test(wounds)) penaltyMul *= 0.58;
  else if (hp < 50) penaltyMul *= 0.85;

  if (isNum(res['Ma lực']) && res['Ma lực'] <= 0) {
    penaltyMul *= 0.24;
    details.push('Cạn kiệt Ma lực ×0.24');
  }
  combat = Math.max(1, Math.round(combat * penaltyMul));

  return {
    "Thường thái": normal,
    "Thực chiến": combat,
    "Văn bản thường thái": fmtPower(normal),
    "Văn bản thực chiến": fmtPower(combat),
    "Bậc quy đổi": realmLvOfPower(combat),
    "Cảnh giới quy đổi": realmTextOfPower(combat, part),
    "Vùng nhân": {
      "Cơ chuẩn": base,
      "Bản nguyên": mOrigin,
      "Cấu trúc": mBuild,
      "Trạng thái": Math.round((combat / Math.max(1, normal)) * 100) / 100,
      "Chi tiết": details.slice(0, 8),
    },
    "Phụ tải Siêu Thần Binh": superBacklash,
  };
}

/** Hợp toán Dung hợp kỹ đang thi triển */
function applyActiveFusions(root, part) {
  if (!root || !root['Nhân vật chính']) return;
  const hero = root['Nhân vật chính'];
  const allPeople = { [hero['Họ tên'] || 'Nhân vật chính']: hero, ...(root['Nhân vật'] || {}) };
  const applyOne = (who) => {
    if (!who || !who['Chiến lực']) return;
    for (const [fn, fu] of entriesOf(who['Dung hợp kỹ'])) {
      if (!fu || fu['Trạng thái'] !== 'Đang thi triển') continue;
      const tier = inferFusionTier(fn, fu['Phẩm cấp'], fu['Hiệu quả']);
      const fit = clampN(isNum(fu['Độ ăn ý']) ? fu['Độ ăn ý'] : 80, 0, 100);
      const mul = (FUSION_TIER_MUL[tier] || 1.8) * (0.6 + 0.4 * (fit / 100));
      let partnerSum = 0;
      const partners = Array.isArray(fu['Cộng sự']) ? fu['Cộng sự'] : [];
      for (const pn of partners) {
        const partner = allPeople[pn];
        if (partner && partner !== who && partner['Chiến lực']) partnerSum += partner['Chiến lực']['Thực chiến'];
      }
      const fused = partnerSum > 0
        ? Math.round((who['Chiến lực']['Thực chiến'] + partnerSum) * mul)
        : Math.round(who['Chiến lực']['Thực chiến'] * (1 + (mul - 1) * 0.72));
      const shownMul = partnerSum > 0 ? mul : (1 + (mul - 1) * 0.72);
      if (fused > who['Chiến lực']['Thực chiến']) {
        who['Chiến lực']['Thực chiến'] = fused;
        who['Chiến lực']['Văn bản thực chiến'] = fmtPower(fused);
        who['Chiến lực']['Bậc quy đổi'] = realmLvOfPower(fused);
        who['Chiến lực']['Cảnh giới quy đổi'] = realmTextOfPower(fused, part);
        who['Chiến lực']['Vùng nhân']['Trạng thái'] = Math.round((fused / Math.max(1, who['Chiến lực']['Thường thái'])) * 100) / 100;
        who['Chiến lực']['Vùng nhân']['Chi tiết'] = [
          `${partnerSum > 0 ? 'Kỹ năng dung hợp' : 'Tự thể dung hợp'} "${fn}" (${tier} · ×${shownMul.toFixed(1)})`,
          ...(who['Chiến lực']['Vùng nhân']['Chi tiết'] || []),
        ].slice(0, 8);
      }
      break;
    }
  };
  applyOne(hero);
  for (const [, npc] of entriesOf(root['Nhân vật'])) applyOne(npc);
}

// ───────── 3. So sánh tỷ lệ Chiến lực & Động cơ Xúc xắc đối kháng 2d10 ─────────
function comparePower(heroPower, foePower) {
  const hp = Math.max(1, Number(heroPower) || 1);
  const fp = Math.max(1, Number(foePower) || 1);
  const ratio = hp / fp;
  const logR = Math.log10(ratio);
  const deltaP = clampN(Math.round(8 * logR), -24, 24);
  const fmtRatio = ratio >= 100 ? Math.round(ratio) + 'x' : ratio >= 10 ? ratio.toFixed(1) + 'x' : ratio.toFixed(2) + 'x';
  let situation;
  if (ratio >= 30) situation = 'Nghiền ép tuyệt đối';
  else if (ratio >= 10) situation = 'Nghiền ép';
  else if (ratio >= 3.2) situation = 'Áp chế vững';
  else if (ratio >= 1.5) situation = 'Chiếm ưu thế';
  else if (ratio > 0.66) situation = 'Ngang tài ngang sức';
  else if (ratio > 0.31) situation = 'Hơi lép vế';
  else if (ratio > 0.10) situation = 'Bị áp chế';
  else if (ratio > 0.033) situation = 'Bị nghiền ép';
  else situation = 'Tuyệt cảnh cách biệt';

  const stronger = ratio > 1.25 ? 'Nhân vật chính' : ratio < 0.8 ? 'Đối phương' : 'Tương đương';
  const escapeMode = deltaP <= -12;
  const invText = ratio >= 1
    ? `Thực chiến của Nhân vật chính gấp khoảng ${fmtRatio} đối phương`
    : `Thực chiến của đối phương gấp khoảng ${(1 / ratio >= 100 ? Math.round(1 / ratio) : (1 / ratio).toFixed(1))} lần Nhân vật chính`;
  return {
    "Tỷ lệ": ratio >= 0.1 ? Math.round(ratio * 100) / 100 : Math.round(ratio * 100000) / 100000,
    "Văn bản tỷ lệ": fmtRatio,
    "Cục diện": situation,
    "Bên mạnh": stronger,
    "Hiệu chỉnh xúc xắc": deltaP,
    "Chế độ thoát thân": escapeMode,
    "Giải thích": `${invText} (hiệu chỉnh chiến lực xúc xắc ${deltaP >= 0 ? '+' + deltaP : deltaP})`,
  };
}

const COUNTER_PAIRS = Object.freeze([
  [/Quang minh|Thần thánh|Thái dương|Thánh quang/iu, /Hắc ám|Tà ác|Tử linh|Oán linh|Thâm uyên|Quỷ/iu],
  [/Băng|Hàn|Tuyết/iu, /Hỏa|Viêm|Sí/iu],
  [/Chí dương|Thuần dương|Liệt dương/iu, /Chí âm|Cực âm|U minh/iu],
  [/Sinh mệnh|Sáng sinh/iu, /Tử vong|Tịch diệt|Hủy diệt/iu],
  [/Lôi|Lôi đình|Thiên lôi/iu, /Tà|Âm hồn|Tử linh/iu],
]);

function extractSoulAttrs(p) {
  const normal = [], ultimate = [];
  for (const [, w] of entriesOf(p && p['Thần Khí'])) {
    for (const a of (w && w['Thuộc tính']) || []) {
      if (!a || !a['Tên gọi']) continue;
      const name = normalizeAttrName(a['Tên gọi']);
      if (!name) continue;
      if (!normal.includes(name)) normal.push(name);
      if (a['Cực chí'] && !ultimate.includes(name)) ultimate.push(name);
    }
  }
  return { normal, ultimate };
}

function calcAttrMod(hero, foe) {
  const ha = extractSoulAttrs(hero), fa = extractSoulAttrs(foe);
  let mod = 0;
  const notes = [];
  for (const u of ha.ultimate) {
    if (fa.normal.includes(u) && !fa.ultimate.includes(u)) { mod += 2; notes.push(`Cực trí chi ${u} áp chế đồng thuộc tính +2`); break; }
  }
  for (const u of fa.ultimate) {
    if (ha.normal.includes(u) && !ha.ultimate.includes(u)) { mod -= 2; notes.push(`Bị Cực trí chi ${u} của địch áp chế -2`); break; }
  }
  for (const [rA, rB] of COUNTER_PAIRS) {
    const hUltA = ha.ultimate.some((x) => rA.test(x)), fHasB = fa.normal.some((x) => rB.test(x)), fUltB = fa.ultimate.some((x) => rB.test(x));
    const hUltB = ha.ultimate.some((x) => rB.test(x)), fHasA = fa.normal.some((x) => rA.test(x)), fUltA = fa.ultimate.some((x) => rA.test(x));
    if ((hUltA && fHasB && !fUltB) || (hUltB && fHasA && !fUltA)) { mod += 2; notes.push('Cực trí thuộc tính khắc chế +2'); break; }
    if ((fUltA && ha.normal.some((x) => rB.test(x)) && !hUltB) || (fUltB && ha.normal.some((x) => rA.test(x)) && !hUltA)) { mod -= 2; notes.push('Bị Cực trí thuộc tính của địch khắc chế -2'); break; }
  }
  if (mod === 0) {
    const haCombat = ha.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    const faCombat = fa.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    if (haCombat.length && !fa.ultimate.length) {
      mod += 1;
      notes.push(`Cực trí chi ${haCombat[0]} áp chế đối thủ thường +1`);
    } else if (faCombat.length && !ha.ultimate.length) {
      mod -= 1;
      notes.push(`Bị Cực trí chi ${faCombat[0]} của địch áp chế -1`);
    }
  }
  return { mod: clampN(mod, -3, 3), notes };
}

function hasTangFourArts(hero) {
  const arts = Object.keys((hero && hero['Bí pháp']) || {}).join(' ');
  let hit = 0;
  for (const re of [/Tiên Thuật Nội Khí/iu, /Ma Nhãn Thấu Thị/iu, /Bộ Pháp Knight Thần Tốc/iu, /Đấu Khí Cương Quyền|Long Thủ Chuyển Di/iu]) if (re.test(arts)) hit += 1;
  return hit >= 3;
}

function resolveDisposableWeapon(stat, tacticWeaponName, userText) {
  const h = (stat && stat['Nhân vật chính']) || {};
  const shells = (h['Trang bị'] && h['Trang bị']['Linh đạn chiến thuật']) || {};
  const bag = (stat && stat['Hành trang']) || {};
  const query = `${tacticWeaponName || ''} ${userText || ''}`.trim();
  if (!query) return null;

  for (const [sn, sh] of entriesOf(shells)) {
    if (!sh || !(sh['Số lượng'] > 0)) continue;
    if ((tacticWeaponName && tacticWeaponName === sn) || (sn.length >= 2 && query.includes(sn))) {
      const lv = clampN(Math.round(Number(sh['Cấp độ']) || 1), 1, 12);
      return {
        "Hạng mục": 'Linh đạn chiến thuật', "Tên gọi": sn, "Cấp độ": lv, "Đỉnh": SHELL_PEAK_POWER[lv] || 1000,
        "Phá phòng pháp tắc": lv >= 12, "Rút cạn ma lực": false, "Đường dẫn kho": 'Linh đạn chiến thuật',
        "Giải thích": `Linh đạn ma pháp định trang cấp ${lv} uy lực đỉnh ${fmtPower(SHELL_PEAK_POWER[lv] || 1000)}`,
      };
    }
  }
  for (const hw of HIDDEN_WEAPONS) {
    if (!hw['Khớp'].test(query)) continue;
    const bagHit = entriesOf(bag).find(([bn, it]) => it && it['Số lượng'] > 0 && hw['Khớp'].test(bn));
    if (!bagHit) continue;
    let peak = hw['Đỉnh'];
    let canPierce = hw['Phá phòng pháp tắc'];
    if (hw['Cần tứ tuyệt'] && !hasTangFourArts(h)) {
      peak = Math.round(peak * 0.15);
      canPierce = false;
    }
    return {
      "Hạng mục": 'Tuyệt thế ám khí', "Tên gọi": bagHit[0], "Đỉnh": peak, "Phá phòng pháp tắc": canPierce, "Rút cạn ma lực": hw['Rút cạn ma lực'],
      "Đường dẫn kho": 'Hành trang', "Giải thích": hw['Giải thích'] + (hw['Cần tứ tuyệt'] && !canPierce ? ' (chưa tu thành Tứ Đại Bí Thuật Tam Giới, chưa kích hoạt cực cảnh bỏ qua phòng ngự)' : ''),
    };
  }
  return null;
}

const TERRAIN_MOD = Object.freeze({ "Sân nhà đại ưu": 2, "Có chút địa lợi": 1, "Trung lập": 0, "Địa hình bất lợi": -1, "Tuyệt địa bị kìm": -2 });
const INIT_MOD = Object.freeze({ "Đánh lén đắc thủ": 2, "Chiếm trước tiên cơ": 1, "Giao phong bình thường": 0, "Bị tập kích vội": -2, "Rơi vào phục kích": -3 });
const FOE_STATE_MOD = Object.freeze({ "Bình thường": 0, "Khinh địch chủ quan": 2, "Phân tâm bị kìm": 2, "Tử chiến cuồng bạo": -1 });
const TACTIC_META = Object.freeze({
  "Giao phong thường quy": { mod: 0, atkScale: 1, defScale: 1, label: 'Giao phong thường quy' },
  "Dốc toàn lực cường công": { mod: 1, atkScale: 1.25, defScale: 1.25, label: 'Dốc toàn lực cường công (thương tích hai bên tăng, tiêu hao ma lực gấp đôi)' },
  "Du đấu tích thế": { mod: 0, atkScale: 0.5, defScale: 0.55, poiseNext: 2, label: 'Du đấu tích thế (hiệp này giảm nửa tổn thất, hiệp sau Tích thế +2)' },
  "Tử thủ chống đỡ": { mod: 1, atkScale: 0.2, defScale: 0.45, label: 'Tử thủ chống đỡ (bỏ cường công, ép giảm mạnh thương tích bản thân)' },
  "Át chủ bài sát khí": { mod: 1, atkScale: 1.35, defScale: 1.1, label: 'Át chủ bài sát khí (dốc lực tung đòn quyết định)' },
  "Cưỡng ép đột vây": { mod: 0, atkScale: 0, defScale: 0.7, escape: true, label: 'Cưỡng ép đột vây (kiểm định thoát khỏi chiến trường)' },
});

function roll2d10(rand = Math.random) {
  const d1 = 1 + Math.floor(rand() * 10);
  const d2 = 1 + Math.floor(rand() * 10);
  const crit = d1 === 10 && d2 === 10 ? 2 : d1 === 1 && d2 === 1 ? -2 : 0;
  return { d1, d2, sum: d1 + d2, crit, total: d1 + d2 + crit };
}

/** Tạo ngẫu nhiên thực《Kiểm định xúc xắc đối kháng hiệp này》 (chỉ chạy khi đang giao chiến hoặc người chơi chọn chiến thuật) */
function rollBattleVerdict(stat, opts = {}) {
  const rand = typeof opts.rand === 'function' ? opts.rand : Math.random;
  const userText = String(opts.userText || '');
  const part = (stat && stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || 'Tiền Truyện';
  const H = (stat && stat['Nhân vật chính']) || {};
  const B = (stat && stat['Chiến đấu']) || {};
  const heroP = (H['Chiến lực'] && H['Chiến lực']['Thực chiến']) || calcPersonPower(H, part)['Thực chiến'];

  let oppName = opts.targetName || null;
  let oppObj = null;
  let linkedNpc = null;
  const oppEntries = entriesOf(B['Đối thủ']);
  if (oppEntries.length) {
    const picked = (B['Chiến thuật'] && B['Chiến thuật']['Mục tiêu'] && B['Đối thủ'][B['Chiến thuật']['Mục tiêu']])
      ? [B['Chiến thuật']['Mục tiêu'], B['Đối thủ'][B['Chiến thuật']['Mục tiêu']]]
      : oppEntries.slice().sort((a, b) => ((b[1]['Chiến lực'] && b[1]['Chiến lực']['Thực chiến']) || 0) - ((a[1]['Chiến lực'] && a[1]['Chiến lực']['Thực chiến']) || 0))[0];
    [oppName, oppObj] = picked;
    linkedNpc = oppObj && oppObj['Hồ sơ'] && stat['Nhân vật'] ? stat['Nhân vật'][oppObj['Hồ sơ']] : null;
  } else if (B['Chiến thuật'] && B['Chiến thuật']['Mục tiêu'] && stat && stat['Nhân vật'] && stat['Nhân vật'][B['Chiến thuật']['Mục tiêu']]) {
    oppName = B['Chiến thuật']['Mục tiêu'];
    linkedNpc = stat['Nhân vật'][oppName];
  } else if (opts.ambushNpc && stat && stat['Nhân vật'] && stat['Nhân vật'][opts.ambushNpc]) {
    oppName = opts.ambushNpc;
    linkedNpc = stat['Nhân vật'][oppName];
  }

  if (!oppObj && !linkedNpc) return null;

  const foeProfile = linkedNpc || oppObj;
  const foeP = (oppObj && oppObj['Chiến lực'] && oppObj['Chiến lực']['Thực chiến'])
    || (linkedNpc && linkedNpc['Chiến lực'] && linkedNpc['Chiến lực']['Thực chiến'])
    || calcPersonPower(foeProfile, part)['Thực chiến'];
  const manualKiller = !!(B['Chiến thuật'] && B['Chiến thuật']['Chỉ lệnh'] === 'Át chủ bài sát khí');

  if (heroP / Math.max(1, foeP) >= 50 && lifeTierOf(foeProfile, part) === 0) {
    return {
      "Chế độ": 'Nghiền ép dọn sân',
      "Hiệp": (Number(B['Hiệp']) || 0) + 1,
      "Tên phe ta": H['Họ tên'] || 'Nhân vật chính',
      "Tên đối phương": oppName,
      "Chiến lực phe ta": heroP,
      "Chiến lực đối phương": foeP,
      "Văn bản tỷ lệ": comparePower(heroP, foeP)['Văn bản tỷ lệ'],
      "Chiến thuật": 'Ra tay nghiền ép',
      "Xúc xắc phe ta": null,
      "Xúc xắc đối phương": null,
      "Chi tiết hiệu chỉnh": [`Chiến lực thực chiến áp đảo hơn 50 lần (${fmtPower(heroP)} vs ${fmtPower(foeP)}), miễn kiểm định một hiệp chế địch`],
      "Điểm thắng ròng": 20,
      "Mức độ": 'Càn quét áp đảo',
      "Trừ máu địch": [50, 100],
      "Trừ máu phe ta": [0, 0],
      "Sát khí đã dùng": null,
      "Chủ động sát khí": false,
    };
  }

  const tacKey = (B['Chiến thuật'] && TACTIC_META[B['Chiến thuật']['Chỉ lệnh']]) ? B['Chiến thuật']['Chỉ lệnh'] : (opts.forceEscape ? 'Cưỡng ép đột vây' : 'Giao phong thường quy');
  const tac = TACTIC_META[tacKey];
  const weapon = resolveDisposableWeapon(stat, B['Chiến thuật'] && B['Chiến thuật']['Sát khí'], userText);
  const effHeroP = weapon ? Math.max(heroP, weapon['Đỉnh']) : heroP;

  const cmp = comparePower(effHeroP, foeP);
  const mods = [];
  let myMod = 0;

  mods.push(`Tỷ lệ chiến lực ${cmp['Văn bản tỷ lệ']} (ΔP ${cmp['Hiệu chỉnh xúc xắc'] >= 0 ? '+' + cmp['Hiệu chỉnh xúc xắc'] : cmp['Hiệu chỉnh xúc xắc']})`);
  if (weapon) mods.push(`Động dụng ${weapon['Hạng mục']} "${weapon['Tên gọi']}" (đỉnh ${fmtPower(weapon['Đỉnh'])})`);

  const press = oppObj && oppObj['Áp chế huyết mạch'];
  if (press && press['Phương hướng']) {
    const pm = press['Uy áp'] ? 1 : Math.min(3, Math.max(1, press['Chênh lệch'] || 1));
    if (press['Phương hướng'] === 'Ta áp chế đối phương') { myMod += pm; mods.push(`${press['Uy áp'] ? 'Uy áp huyết mạch' : 'Áp chế huyết mạch'} +${pm}`); }
    else { myMod -= pm; mods.push(`Chịu ${press['Uy áp'] ? 'uy áp' : 'áp chế'} huyết mạch -${pm}`); }
  }
  const attr = calcAttrMod(H, foeProfile);
  if (attr.mod !== 0) { myMod += attr.mod; mods.push(...attr.notes); }

  const allyCnt = 1 + (Array.isArray(B['Phe ta']) ? B['Phe ta'].filter((n) => n && n !== H['Họ tên']).length : 0);
  const foeCnt = Math.max(1, oppEntries.length);
  if (allyCnt > foeCnt) { const m = Math.min(3, allyCnt - foeCnt); myMod += m; mods.push(`Phe ta ${allyCnt} đánh ${foeCnt} hợp kích +${m}`); }
  else if (foeCnt > allyCnt) { const m = Math.min(3, foeCnt - allyCnt); myMod -= m; mods.push(`Lấy ${allyCnt} địch ${foeCnt} bị vây -${m}`); }

  if (stat && stat['Cốt lõi tự sự'] && stat['Cốt lõi tự sự']['Cốt lõi'] === 'Tố Giảm Cầu Không' && isNum(stat['Cốt lõi tự sự']['Độ Không']) && stat['Cốt lõi tự sự']['Độ Không'] >= 25) {
    const km = Math.min(3, Math.floor(stat['Cốt lõi tự sự']['Độ Không'] / 30));
    if (km > 0) { myMod += km; mods.push(`Tố Giảm Cầu Không · Trừng minh sơ hở +${km}`); }
  }
  if (isNum(B['Tích thế']) && B['Tích thế'] > 0) {
    const poise = clampN(B['Tích thế'], 0, 4);
    myMod += poise;
    mods.push(`Du đấu tích thế hiệp trước +${poise}`);
  }
  if (tac.mod !== 0) { myMod += tac.mod; mods.push(`${tacKey} +${tac.mod}`); }

  const sit = B['Thế trận'] || {};
  const roundNo = (Number(B['Hiệp']) || 0) + 1;
  const terM = TERRAIN_MOD[sit['Địa lợi']] || 0;
  if (terM !== 0) { myMod += terM; mods.push(`Địa lợi · ${sit['Địa lợi']} ${terM > 0 ? '+' + terM : terM}`); }
  if (roundNo === 1) {
    const iniM = INIT_MOD[sit['Tiên thủ']] || 0;
    if (iniM !== 0) { myMod += iniM; mods.push(`Tiên thủ hiệp đầu · ${sit['Tiên thủ']} ${iniM > 0 ? '+' + iniM : iniM}`); }
  }
  const fsM = FOE_STATE_MOD[sit['Trạng thái địch']] || 0;
  if (fsM !== 0) { myMod += fsM; mods.push(`Địch ${sit['Trạng thái địch']} ${fsM > 0 ? '+' + fsM : fsM}`); }

  const myRoll = roll2d10(rand);
  const foeRoll = roll2d10(rand);

  if (weapon && weapon['Phá phòng pháp tắc'] && cmp['Hiệu chỉnh xúc xắc'] <= -6) {
    const spiritLv = SPIRIT_REALMS.indexOf((H['Tinh thần lực'] && H['Tinh thần lực']['Cảnh giới']) || '');
    const eyeMod = (H['Tinh thần lực'] && H['Tinh thần lực']['Thần thức'] ? 4 : Math.max(0, spiritLv - 2)) + (FOE_STATE_MOD[sit['Trạng thái địch']] || 0) + (roundNo === 1 ? 2 : 0);
    const foeGuard = lifeTierOf(foeProfile, part) >= 2 ? 6 : lifeTierOf(foeProfile, part) >= 1 ? 3 : 1;
    const pierceNet = (myRoll.total + eyeMod) - (foeRoll.total + foeGuard);
    mods.push(`Kiểm định xuyên thấu phá phòng pháp tắc (đồng thuật tinh thần +${eyeMod} vs cảnh giác hộ thể địch +${foeGuard})`);
    const foeIsGod = lifeTierOf(foeProfile, part) >= 1;
    const hit = pierceNet >= 0;
    return {
      "Chế độ": 'Phá phòng pháp tắc',
      "Hiệp": roundNo,
      "Tên phe ta": H['Họ tên'] || 'Nhân vật chính',
      "Tên đối phương": oppName,
      "Chiến lực phe ta": heroP,
      "Chiến lực đối phương": foeP,
      "Văn bản tỷ lệ": cmp['Văn bản tỷ lệ'],
      "Chiến thuật": `${tacKey} · ${weapon['Tên gọi']}`,
      "Xúc xắc phe ta": myRoll,
      "Xúc xắc đối phương": foeRoll,
      "Chi tiết hiệu chỉnh": mods,
      "Điểm thắng ròng": pierceNet,
      "Mức độ": hit ? 'Phá phòng trọng thương' : 'Phá phòng chệch hướng',
      "Trừ máu địch": hit ? [15, 32] : [0, 5],
      "Khí huyết tối thiểu địch": foeIsGod ? 50 : 1,
      "Trừ máu phe ta": hit ? [0, 20] : [15, 45],
      "Sát khí đã dùng": weapon,
      "Chủ động sát khí": manualKiller,
      "Tích thế hiệp sau": 0,
    };
  }

  const totalAdv = cmp['Hiệu chỉnh xúc xắc'] + myMod;
  if (tac.escape || totalAdv <= -12) {
    let escMod = clampN(Math.round(totalAdv * 0.25), -6, 4);
    const activeW = activeSoul(H);
    if (activeW && /Mẫn công|Không gian|Phi hành/iu.test(`${activeW['Hệ'] || ''} ${(activeW['Thuộc tính'] || []).map((a) => a['Tên gọi']).join(' ')}`)) {
      escMod += 2;
      mods.push('Mẫn công / Không gian cơ động đột vây +2');
    }
    if (/Bộ Pháp Knight Thần Tốc|Thuấn Di|Truyền tống không gian|Hãn Hải Càn Khôn Tráo|Ẩn thân/iu.test(Object.keys(H['Bí pháp'] || {}).join(' ') + ' ' + userText)) {
      escMod += 2;
      mods.push('Thân pháp bí bảo yểm trợ +2');
    }
    const escNet = (myRoll.total + escMod) - foeRoll.total;
    let tier, myLoss;
    if (escNet >= 2) { tier = 'Thoát thân thành công'; myLoss = [0, 18]; }
    else if (escNet >= -4) { tier = 'Khổ chiến cầm cự'; myLoss = [12, 35]; }
    else { tier = 'Đột vây trúng thương'; myLoss = [30, 75]; }
    if (!tac.escape) mods.push('Chênh lệch thực lực quá 30 lần: tự động chuyển sang kiểm định sinh cơ thoát thân');
    return {
      "Chế độ": 'Kiểm định thoát thân',
      "Hiệp": roundNo,
      "Tên phe ta": H['Họ tên'] || 'Nhân vật chính',
      "Tên đối phương": oppName,
      "Chiến lực phe ta": effHeroP,
      "Chiến lực đối phương": foeP,
      "Văn bản tỷ lệ": cmp['Văn bản tỷ lệ'],
      "Chiến thuật": tac.escape ? 'Cưỡng ép đột vây' : 'Tuyệt cảnh chu toàn',
      "Xúc xắc phe ta": myRoll,
      "Xúc xắc đối phương": foeRoll,
      "Chi tiết hiệu chỉnh": mods,
      "Điểm thắng ròng": escNet,
      "Mức độ": tier,
      "Trừ máu địch": [0, 3],
      "Trừ máu phe ta": myLoss,
      "Sát khí đã dùng": weapon,
      "Chủ động sát khí": manualKiller,
      "Tích thế hiệp sau": 0,
    };
  }

  let net = (myRoll.total + totalAdv) - foeRoll.total;
  if (cmp['Hiệu chỉnh xúc xắc'] <= -6) net = Math.min(net, 3);
  else if (cmp['Hiệu chỉnh xúc xắc'] <= -4) net = Math.min(net, 8);

  let tier, foeLoss, myLoss;
  if (net >= 9) {
    tier = 'Càn quét áp đảo'; foeLoss = [35, 100]; myLoss = [0, 5];
  } else if (net >= 4) {
    tier = 'Chiếm ưu phá phòng'; foeLoss = [15, 35]; myLoss = [0, 10];
  } else if (net >= -3) {
    tier = 'Cân bằng ăn miếng trả miếng'; foeLoss = [5, 18]; myLoss = [5, 18];
  } else if (net >= -8) {
    tier = 'Bị đẩy lùi trúng thương'; foeLoss = [0, 10]; myLoss = [15, 35];
  } else {
    tier = 'Thất bại trọng thương'; foeLoss = [0, 5]; myLoss = [35, 85];
  }

  const scaleRange = ([lo, hi], k) => [Math.round(lo * k), Math.min(100, Math.round(hi * k))];
  foeLoss = scaleRange(foeLoss, tac.atkScale);
  myLoss = scaleRange(myLoss, tac.defScale);

  return {
    "Chế độ": 'Đối kháng trực diện',
    "Hiệp": roundNo,
    "Tên phe ta": H['Họ tên'] || 'Nhân vật chính',
    "Tên đối phương": oppName,
    "Chiến lực phe ta": effHeroP,
    "Chiến lực đối phương": foeP,
    "Văn bản tỷ lệ": cmp['Văn bản tỷ lệ'],
    "Chiến thuật": tacKey,
    "Xúc xắc phe ta": myRoll,
    "Xúc xắc đối phương": foeRoll,
    "Chi tiết hiệu chỉnh": mods,
    "Điểm thắng ròng": net,
    "Mức độ": tier,
    "Trừ máu địch": foeLoss,
    "Trừ máu phe ta": myLoss,
    "Sát khí đã dùng": weapon,
    "Chủ động sát khí": manualKiller,
    "Tích thế hiệp sau": tac.poiseNext ? clampN((Number(B['Tích thế']) || 0) + tac.poiseNext, 0, 4) : 0,
  };
}

function formatVerdictPrompt(v) {
  if (!v) return '';
  const dH = v['Xúc xắc phe ta'], dF = v['Xúc xắc đối phương'];
  const diceLine = dH && dF
    ? `Phe ta 2d10 [${dH.d1}+${dH.d2}${dH.crit ? (dH.crit > 0 ? ' Song thập đại vận+2' : ' Song nhất thất thủ-2') : ''}] vs Địch 2d10 [${dF.d1}+${dF.d2}${dF.crit ? (dF.crit > 0 ? ' +2' : ' -2') : ''}]｜Điểm thắng ròng ${v['Điểm thắng ròng'] >= 0 ? '+' + v['Điểm thắng ròng'] : v['Điểm thắng ròng']}`
    : 'Chênh lệch áp đảo, miễn kiểm định';
  const lines = [
    '<Kiểm định xúc xắc đối kháng hiệp này>',
    `【Xúc xắc đối kháng 2d10 · Hiệp ${v['Hiệp']} · ${v['Chế độ']}】`,
    `- Đối trận: ${v['Tên phe ta']} (Thực chiến ${fmtPower(v['Chiến lực phe ta'])}) vs ${v['Tên đối phương']} (Thực chiến ${fmtPower(v['Chiến lực đối phương'])}, tỷ lệ ${v['Văn bản tỷ lệ']})｜Chiến thuật: ${v['Chiến thuật']}`,
    `- Gieo xúc xắc: ${diceLine}`,
    `- Hiệu chỉnh: ${(v['Chi tiết hiệu chỉnh'] || []).join('; ')}`,
    `- Mức độ giao phong hiệp này: 【${v['Mức độ']}】 (tham khảo tổn thất: Khí huyết địch khoảng −${v['Trừ máu địch'][0]}%～${v['Trừ máu địch'][1]}%${v['Khí huyết tối thiểu địch'] ? ` [thân thần chân chính giữ tối thiểu ${v['Khí huyết tối thiểu địch']}%]` : ''}, Khí huyết phe ta khoảng −${v['Trừ máu phe ta'][0]}%～${v['Trừ máu phe ta'][1]}%).`,
    '- Quy tắc tự sự & thu chiến: Nếu hiệp này đôi bên tiếp tục giao thủ, hãy tham khảo mức độ xúc xắc và tỷ lệ chiến lực trên để miêu tả diễn biến công thủ và biến động tài nguyên/thương thế; nếu kịch bản đã phân thắng bại, thoát vây, đình chiến, giảng hòa hoặc chuyển sang đi đường thường ngày, chỉ cần đổi /Chiến đấu/Đang giao chiến thành false và dọn sạch /Chiến đấu/Đối thủ là thu chiến không tổn thất.',
  ];
  if (v['Sát khí đã dùng']) {
    lines.push(`- Nhắc tiêu hao át chủ bài: Nếu lượt này thực sự kích phát "${v['Sát khí đã dùng']['Tên gọi']}", hãy đồng bộ trừ số lượng trong kho${v['Sát khí đã dùng']['Rút cạn ma lực'] ? ' và đưa Ma lực nhân vật chính về 0' : ''}.`);
  }
  lines.push('</Kiểm định xúc xắc đối kháng hiệp này>');
  return lines.join('\n');
}

// ───────── 4. settleBattleDice: ghi sổ xúc xắc đối kháng (tiến hiệp/tích thế, khấu trừ đạn dược; không khóa máu, không cấm thu chiến) ─────────
function settleBattleDice(prev, next, verdict) {
  if (!next || !isObj(next['Nhân vật chính']) || !isObj(next['Chiến đấu'])) return null;
  const H = next['Nhân vật chính'];
  const prevH = (prev && prev['Nhân vật chính']) || {};
  const B = next['Chiến đấu'];
  const prevB = (prev && prev['Chiến đấu']) || {};
  if (!verdict) {
    B['Phán quyết'] = null;
    return null;
  }

  const hpField = (next['Thời không'] && next['Thời không']['Tầng thời gian'] === 'Thế giới ảo') ? 'Khí huyết hình chiếu' : 'Khí huyết';
  const getHp = (p) => {
    const r = (p && p['Tài nguyên']) || {};
    return isNum(r[hpField]) ? r[hpField] : isNum(r['Khí huyết']) ? r['Khí huyết'] : 100;
  };

  let fought = !!B['Đang giao chiến'];
  if (!fought) {
    const oppName = verdict['Tên đối phương'];
    const heroHurt = getHp(H) < getHp(prevH);
    const prevOpp = (prevB['Đối thủ'] && prevB['Đối thủ'][oppName]) || (prev && prev['Nhân vật'] && prev['Nhân vật'][oppName]) || null;
    const curOpp = (B['Đối thủ'] && B['Đối thủ'][oppName]) || (next['Nhân vật'] && next['Nhân vật'][oppName]) || null;
    const foeHurt = prevOpp && curOpp && getHp(curOpp) < getHp(prevOpp);
    const foeDefeated = !!(oppName && prev && prev['Nhân vật'] && (oppName in prev['Nhân vật']) && !(oppName in (next['Nhân vật'] || {})));
    fought = !!(heroHurt || foeHurt || foeDefeated);
  }

  B['Chiến thuật'] = null;
  if (!fought) {
    B['Hiệp'] = 0;
    B['Tích thế'] = 0;
    B['Phán quyết'] = null;
    return null;
  }

  const wp = verdict['Chủ động sát khí'] ? verdict['Sát khí đã dùng'] : null;
  if (wp) {
    if (wp['Đường dẫn kho'] === 'Linh đạn chiến thuật') {
      const prevCnt = (prevH['Trang bị'] && prevH['Trang bị']['Linh đạn chiến thuật'] && prevH['Trang bị']['Linh đạn chiến thuật'][wp['Tên gọi']] && prevH['Trang bị']['Linh đạn chiến thuật'][wp['Tên gọi']]['Số lượng']) || 0;
      const curSh = H['Trang bị'] && H['Trang bị']['Linh đạn chiến thuật'] && H['Trang bị']['Linh đạn chiến thuật'][wp['Tên gọi']];
      if (curSh && curSh['Số lượng'] >= prevCnt && prevCnt > 0) {
        curSh['Số lượng'] = prevCnt - 1;
        if (curSh['Số lượng'] <= 0) delete H['Trang bị']['Linh đạn chiến thuật'][wp['Tên gọi']];
      }
    } else if (wp['Đường dẫn kho'] === 'Hành trang') {
      const prevCnt = (prev && prev['Hành trang'] && prev['Hành trang'][wp['Tên gọi']] && prev['Hành trang'][wp['Tên gọi']]['Số lượng']) || 0;
      const curIt = next['Hành trang'] && next['Hành trang'][wp['Tên gọi']];
      if (curIt && curIt['Số lượng'] >= prevCnt && prevCnt > 0) {
        curIt['Số lượng'] = prevCnt - 1;
        if (curIt['Số lượng'] <= 0) delete next['Hành trang'][wp['Tên gọi']];
      }
    }
    if (wp['Rút cạn ma lực'] && H['Tài nguyên'] && H['Tài nguyên']['Ma lực'] > 0) {
      H['Tài nguyên']['Ma lực'] = 0;
    }
  }

  if (B['Đang giao chiến']) {
    B['Hiệp'] = verdict['Hiệp'];
    B['Tích thế'] = verdict['Tích thế hiệp sau'] || 0;
  } else {
    B['Hiệp'] = 0;
    B['Tích thế'] = 0;
  }
  B['Phán quyết'] = JSON.parse(JSON.stringify(verdict));
  return null;
}


// ───────── Danh hiệu, ngưỡng tiếp theo, cảnh giới tinh thần lực ─────────
const TITLES = ['Phàm Nhân Giác Tỉnh', 'Hạ Cấp Sơ Giai', 'Hạ Cấp Đỉnh Phong', 'Trung Cấp Thực Chiến', 'Trung Cấp Tinh Anh', 'Thượng Cấp Sơ Giai', 'Thượng Cấp Đỉnh Phong', 'Tối Thượng Cấp', 'Chuẩn Ma Vương', 'Cấp Ma Vương'];
function beastTitle(years, fierce) {
  if (!isNum(years)) return 'Sinh vật thần thoại';
  if (years >= 1e6) return 'Long Vương Thần Thoại';
  if (fierce) return 'Cổ Long Vương';
  if (years >= 1e5) return 'Chân Long Cổ Đại';
  if (years >= 1e4) return 'Đại Yêu Thượng Vị';
  if (years >= 1e3) return 'Huyễn Thú Tinh Anh';
  if (years >= 100) return 'Ma Thú Thành Thục';
  return 'Sử Ma Ấu Thể';
}
function titleOf(p, part) {
  const seat = p['Thần đồ'] && p['Thần đồ']['Thần vị'];
  if (seat && seat['Thần giai']) return seat['Thần giai'];
  if (p['Thần giai'] && GOD_LEVEL[p['Thần giai']]) return p['Thần giai'];
  const L = p['Cấp bậc Ma lực'];
  if (!isNum(L)) return p['Xuất thân'] === 'Sinh vật thần thoại' || isNum(p['Niên hạn tu vi']) ? beastTitle(p['Niên hạn tu vi'], p['Cổ Long Vương']) : '';
  
  if (L >= 99) return part === 'Tiền Truyện' ? 'Thiên Long Đỉnh Phong' : 'Cấp Thiên Long';
  if (L >= 95) return part === 'Tiền Truyện' ? 'Cấp Chủ Thần' : 'Siêu Việt Giả';
  // Khi kẹt ở cấp tròn chục, đã lấy được ấn thức tỉnh tiếp theo thì tính là vào bậc tiếp theo (cấp 30 ba hoàn = Trung Cấp Thực Chiến)
  const idx = Math.max(Math.ceil(L / 10) - 1, Math.min(ringCount(p), Math.floor(L / 10)));
  return TITLES[clampN(idx, 0, 9)];
}
const RING_ORD = ['', 'nhất', 'hai', 'ba', 'tư', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
function ringCount(p) {
  let n = 0;
  for (const [, w] of entriesOf(p['Thần Khí'])) {
    if (!w || w['Hình thái'] === 'Huyết mạch') continue;
    n = Math.max(n, (w['Ấn thức tỉnh'] || []).filter((r) => r && !r['Thần cấp']).length);
  }
  return n;
}
function ringHurdle(p, part) {
  const L = p['Cấp bậc Ma lực'];
  const peak = part === 'Tiền Truyện' ? 'Thiên Long Đỉnh Phong' : 'Cấp Thiên Long';
  const seat = p['Thần đồ'] && p['Thần đồ']['Thần vị'];
  if (!isNum(L)) {
    const y = p['Niên hạn tu vi'];
    if (!isNum(y)) return null;
    if (y < 1e5) return { "Cấp độ": null, "Giải thích": `Thiên kiếp mười vạn năm · còn dư ${cnNumber(1e5 - y)} năm` };
    if (y < 1e6) return { "Cấp độ": null, "Giải thích": p['Cổ Long Vương'] ? 'Thiên kiếp tiếp theo · hướng tới triệu năm' : 'Thiên kiếp mười vạn năm đã tới · vượt qua sẽ thành Cổ Long Vương' };
    return { "Cấp độ": null, "Giải thích": 'Triệu năm · cận Thần' };
  }
  if (seat) return { "Cấp độ": null, "Giải thích": 'Đã thành Thần · thăng cấp Thần giai theo cốt truyện' };
  if (L >= 99) return { "Cấp độ": null, "Giải thích": `Cấp 99 · ${peak}; lên nữa cần kế thừa Thần vị` };
  if (L >= 90) return { "Cấp độ": 99, "Giải thích": `Cấp 99 · ${peak}; lên nữa cần Thần vị` };
  const rings = ringCount(p);
  let T = Math.max(10, Math.ceil(L / 10) * 10);
  while (rings >= T / 10 && T < 90) T += 10;
  const need = T / 10;
  return { "Cấp độ": T, "Giải thích": `Bình cảnh cấp ${T} · cần ấn thức tỉnh thứ ${RING_ORD[need] || need}` };
}
const CORE_HELD_RE = /^(?:Ngưng thành|Thoái biến|Nứt hạch|Nứt vỡ|Nứt tổn|Tổn thương|Vỡ nát|Phong ấn)$/iu;
const coreGate = (part) => (part === 'Shin DxD' ? 70 : 90);
function coreListOf(p) {
  const raw = p && p['Long hạch'];
  return Array.isArray(raw) ? raw : isObj(raw) ? Object.values(raw) : [];
}
const coresHeld = (p) => coreListOf(p).filter((c) => isObj(c) && CORE_HELD_RE.test(String(c['Giai đoạn'] || 'Ngưng thành').trim())).length;
const coresNeeded = (level, part) => (!isNum(level) ? 0 : level >= 99 ? 2 : level >= coreGate(part) ? 1 : 0);
function appendCoreHurdle(res, p, part, isHero) {
  const L = p['Cấp bậc Ma lực'];
  if (!res || !isNum(L) || (p['Thần đồ'] && p['Thần đồ']['Thần vị']) || (p['Thần giai'] && GOD_LEVEL[p['Thần giai']]) || L > 99) return res;
  const list = coreListOf(p);
  const treatHero = isHero === true || (isHero === undefined && ('Khí vận' in p || 'Tiến độ tu vi' in p));
  if (!treatHero && !list.length) return res;
  const held = coresHeld(p), nowNeed = coresNeeded(L, part);
  const ord = (n) => (typeof RING_ORD !== 'undefined' && RING_ORD[n] ? RING_ORD[n].toLowerCase() : n);
  const put = (txt) => {
    const s = res['Giải thích'];
    if (s.includes('; muốn lên')) return { ...res, "Giải thích": s.replace('; muốn lên', txt + '; muốn lên') };
    if (s.includes('; lên nữa')) return { ...res, "Giải thích": s.replace('; lên nữa', txt + '; lên nữa') };
    return { ...res, "Giải thích": s + txt };
  };
  if (nowNeed > held) {
    const why = held === 0 ? `từ cấp ${coreGate(part)} cần có Long hạch` : 'cấp 99 cần Long hạch thứ hai';
    return put(`; thiếu Long hạch thứ ${ord(held + 1)} (${why}, hiện có ${held} viên; không cản lên cấp)`);
  }
  const T = res['Cấp độ'];
  if (isNum(T) && T <= 99 && coresNeeded(T, part) > held) return put(`, đồng thời ngưng tụ Long hạch thứ ${ord(held + 1)}`);
  return res;
}
function nextHurdle(p, part, isHero) {
  return appendCoreHurdle(ringHurdle(p, part, isHero), p, part, isHero);
}
const SPIRIT_REALMS = ['Phàm Tâm Cảnh', 'Linh Giác Cảnh', 'Ma Thức Cảnh', 'Tâm Nhãn Cảnh', 'Bá Long Ý Chí', 'Vô Hạn Thần Thức'];
function spiritRealm(points, part) {
  if (!isNum(points)) return null;
  const cut = [100, 500, 5000, 20000, 50000];
  let i = 0;
  while (i < cut.length && points >= cut[i]) i += 1;
  return SPIRIT_REALMS[i];
}

// ───────── Màu sắc Ấn thức tỉnh ─────────
function ringColor(r) {
  if (r['Thần cấp']) return 'Thần Kim';
  if (r['Cổ Long Vương']) return 'Cam Kim';
  const y = r['Niên hạn'];
  if (!isNum(y)) return 'Đặc biệt'; // Ấn thức tỉnh huyết mạch v.v. không tính theo số năm, hiển thị xem màu đặc biệt
  if (y >= 1e6) return 'Vàng';
  if (y >= 1e5) return 'Đỏ';
  if (y >= 1e4) return 'Đen';
  if (y >= 1e3) return 'Tím';
  if (y >= 100) return 'Vàng nhạt';
  return 'Trắng';
}
const goldLines = (r, color) => (color === 'Đỏ' && isNum(r['Niên hạn']) ? Math.floor(r['Niên hạn'] / 1e5) : 0);

// ───────── Hảo cảm ─────────
const AFFECTION_STAGES = Object.freeze([
  [-151, 'Không đội trời chung'], [-101, 'Thù hận'], [-51, 'Địch ý'], [-21, 'Cảnh giác'], [20, 'Người xa lạ'],
  [50, 'Thân thiện'], [100, 'Tin tưởng'], [150, 'Thân cận'], [Infinity, 'Sống chết có nhau'],
]);
function affectionStage(v) {
  if (!isNum(v)) return 'Người xa lạ';
  if (v <= -151) return 'Không đội trời chung';
  for (const [hi, name] of AFFECTION_STAGES.slice(1)) if (v <= hi) return name;
  return 'Sống chết có nhau';
}

// ───────── Tầng thời gian ─────────
const LAYERS = Object.freeze(['Lịch sử thực tế', 'Thần Vực', 'Tiểu thế giới', 'Huyễn cảnh', 'Thế giới ảo']);
const DAMAGE_MODE = Object.freeze({ "Lịch sử thực tế": 'Chân thực', "Thần Vực": 'Chân thực', "Tiểu thế giới": 'Chân thực', "Huyễn cảnh": 'Chỉ trừ tinh thần', "Thế giới ảo": 'Khí huyết hình chiếu' });const ACT_INDEX = {"Phần":[{"Tên":"Tiền Truyện","Thiên Tiền Sử":"Biên Niên Sử Tam Giới Thiên Tiền Sử","Tiền sử":[["Biên Niên Sử Tam Giới Thiên Tiền Sử · Màn thứ nhất: Đại chiến Ba Thế Lực và sự ngã xuống của Thần",-30000101,-10001231,[[1,-30000101,-23341231,"Ba thế lực Kinh Thánh bùng nổ đại chiến toàn diện"],[2,-23330101,-16681231,"Nhị Thiên Long Ddraig và Albion đại náo chiến trường, hóa thành Longinus"],[3,-16670101,-10001231,"Thần Kinh Thánh và Tứ Đại Ma Vương đồng quy vu tận, thiết lập đình chiến"]]],["Biên Niên Sử Tam Giới Thiên Tiền Sử · Màn thứ hai: Kỷ nguyên số không Minh Giới và cải cách Quân Cờ Ác Quỷ",16000101,19981231,[[1,16000101,16990929,"Sự thức tỉnh của Hoàng tử diệt vong và cuộc gặp gỡ đầu tiên"],[2,16990930,17990630,"Dàn đồng ca héo úa và cơn thịnh nộ của mái tóc đỏ"],[3,17990701,18990331,"Đám mây mù của Vuốt Ác Quỷ và con đường Tu La"],[4,18990401,19981231,"Kế thừa danh hiệu Lucifer và bình minh của trật tự mới"]]],["Biên Niên Sử Tam Giới Thiên Tiền Sử · Màn thứ ba: Bi kịch Kế hoạch Thánh Kiếm và biến cố Ngũ Đại Tông Gia",19990101,20050331,[[1,19990101,20010129,"Bi kịch Himejima Shuri và Akeno gia nhập quyến thuộc Rias"],[2,20010130,20030228,"Thảm án Kế hoạch Thánh Kiếm và lời thề báo thù của Kiba Yuuto"],[3,20030301,20050331,"Biến cố tỷ muội Nekomata: Kuroka bỏ trốn, Koneko mang tên mới"]]]],"Chính truyện":[["Cẩu Thần Sa Ngã Thiên · Màn thứ nhất: Thảm kịch du thuyền và lưỡi kiếm sinh ra trong bóng tối",20060410,20060630,[[1,20060410,20060425,"Cuộc tập kích và sự cứu rỗi sau thảm kịch"],[2,20060426,20060511,"Lưỡi kiếm sinh ra trong bóng tối"],[3,20060512,20060527,"Sự tập hợp của những người sống sót"],[4,20060528,20060612,"Sự lựa chọn tiến sâu vào hang cọp"],[5,20060613,20060630,"Sự thức tỉnh của Cẩu thần sa ngã"]]],["Cẩu Thần Sa Ngã Thiên · Màn thứ hai: Nhẫn Cẩu hiện thân cùng cuộc săn Tứ Hung",20060705,20061025,[[1,20060705,20060801,"Cuộc sống đặc huấn thường ngày của Fallen"],[2,20060802,20060829,"Sự tiếp xúc của Tông gia và chiến tuyến chung"],[3,20060830,20060926,"Trận chiến tranh đoạt Tứ Hung ở ngôi làng trên núi"],[4,20060927,20061025,"Vị thần đêm cực, Dạ Thiên Quang Loạn Nhẫn Cẩu Thần"]]],["Cẩu Thần Sa Ngã Thiên · Màn thứ ba: Tia lửa Himejima và trận huyết chiến Okunoin",20061102,20070320,[[1,20061102,20061128,"Đón năm mới và Ủy viên hội đồng xám"],[2,20061129,20061226,"Cuộc đột kích của Sứ giả Thánh kiếm"],[3,20061227,20070122,"Trận chiến phán xét ở Okunoin"],[4,20070123,20070219,"Đánh thức ngọn lửa vực thẳm"],[5,20070220,20070320,"Tuyên bố hôn ước và khế ước trong bóng tối"]]],["Giao Điểm Định Mệnh Thiên · Màn thứ nhất: Đội Slash Dog thành lập và đêm trước Kuoh",20070401,20081220,[[1,20070401,20081220,"Đội Slash Dog thành lập và đêm trước Kuoh"]]]]},{"Tên":"DxD Đầu","Thiên Tiền Sử":"Học Viện Kuoh Thiên Tiền Sử","Tiền sử":[["Học Viện Kuoh Thiên Tiền Sử · Màn thứ nhất: Hai danh môn Gremory và Sitri trấn giữ Thị trấn Kuoh",20080401,20090407,[[1,20080401,20081002,"Học viện Kuoh mở cửa tuyển nam sinh khóa mới"],[2,20081003,20090407,"Amano Yuuma tỏ tình với Hyoudou Issei trước cổng trường"]]]],"Chính truyện":[["Khởi Nguyên Xích Long Thiên · Màn thứ nhất: Ác quỷ ở dãy nhà cũ và tiếng gầm Xích Long Đế",20090408,20090422,[[1,20090408,20090410,"Cuộc hẹn hò chí mạng và lời hứa tóc đỏ"],[2,20090411,20090414,"Khóa tu hành làm thêm của ác quỷ tân binh"],[3,20090415,20090417,"Thánh nữ lạc lối và tình bạn vượt chủng tộc"],[4,20090418,20090422,"Quyết chiến nhà thờ bỏ hoang: Tiếng gầm đầu tiên của Xích Long Đế"]]],["Khởi Nguyên Xích Long Thiên · Màn thứ hai: Phượng hoàng bất tử của dãy nhà chiến đấu",20090425,20090512,[[1,20090425,20090429,"Vị hôn phu tấn công và vụ cá cược lớn"],[2,20090430,20090505,"Cuộc đọ sức thảm liệt của Rating Game"],[3,20090506,20090512,"Cánh tay hiến tế và Balance Breaker màu đỏ"]]],["Thánh Kiếm Và Hòa Ước Thiên · Màn thứ nhất: Thanh gươm Excalibur dưới ánh trăng sân trường",20090515,20090528,[[1,20090515,20090517,"Cuộc sống thường ngày tan vỡ và bức ảnh định mệnh"],[2,20090518,20090520,"Sứ giả Thánh kiếm tấn công và liên minh mỗi người một ý"],[3,20090521,20090523,"Quyết chiến dưới ánh trăng và sự cộng hưởng của thánh ma"],[4,20090524,20090528,"Kẻ hủy diệt màu trắng và đồng đội mới"]]],["Thánh Kiếm Và Hòa Ước Thiên · Màn thứ hai: Ma cà rồng lớp học ngưng đọng và Hội đàm Tam Phương",20090601,20090616,[[1,20090601,20090605,"Giải trừ cấm kỵ và ngày phụ huynh tham quan"],[2,20090606,20090610,"Cuộc nổi loạn ở Hội nghị thượng đỉnh"],[3,20090611,20090616,"Cuộc đối đầu của túc địch rồng và trận chiến bảo vệ 'vú'"]]],["Đặc Huấn Minh Giới Thiên · Màn thứ nhất: Mèo địa ngục và quyết đấu Gremory đối chiến Sitri",20090701,20090718,[[1,20090701,20090702,"Kỳ nghỉ hè xa cách hiện thực, tiến đến lãnh địa Minh giới"],[2,20090703,20090705,"Thế hệ mới tập hợp, sự cọ xát giữa ước mơ và giai cấp"],[3,20090706,20090708,"Tắm chung suối nước nóng và đặc huấn địa ngục mang sắc thái riêng"],[4,20090709,20090711,"Đột kích trong rừng, nụ hôn/cú chọc thức tỉnh Balance Breaker"],[5,20090712,20090714,"Rating Game của trí lược và nhiệt huyết —— Trận chiến trung tâm mua sắm"],[6,20090715,20090718,"Suy ngẫm sau khi chiến thắng và lời cầu hôn đột ngột"]]],["Đặc Huấn Minh Giới Thiên · Màn thứ hai: Ánh sáng thánh sau nhà thi đấu và Bá Long bạo tẩu",20090720,20090728,[[1,20090720,20090720,"Học sinh chuyển trường và bóng tối của kẻ cầu hôn"],[2,20090721,20090722,"Tấn công khủng bố và kiếp nạn của Thánh nữ"],[3,20090723,20090723,"Chấp niệm sa ngã và ngọn lửa man lực"],[4,20090724,20090725,"Bá vương thức tỉnh và bài ca Nhũ Long"],[5,20090726,20090728,"Khúc vĩ thanh của đại hội thể thao và lời thề"]]],["Đặc Huấn Minh Giới Thiên · Màn thứ ba: Hoàng hôn chư thần Ragnarok sau giờ học",20090730,20090805,[[1,20090730,20090730,"Sự ra đời của Nhũ Long Đế và lời hẹn hò"],[2,20090731,20090731,"Chủ thần Bắc Âu giáng lâm và quá khứ đẫm máu"],[3,20090801,20090801,"Cấu thành và huấn luyện chiến tuyến chung"],[4,20090802,20090802,"Trận chiến Ragnarok"],[5,20090803,20090805,"Nơi chốn mới và nguy cơ tiềm ẩn"]]],["Phong Ba Học Đường Thiên · Màn thứ nhất: Công việc của ác quỷ và những ủy thác kỳ quặc",20090806,20090811,[[1,20090806,20090806,"Khế ước thành công đầu tiên của Ác quỷ (Tình yêu khải giáp)"],[2,20090806,20090807,"Trò hề ở khu rừng sử ma và sự ra đời của Rassei"],[3,20090807,20090808,"Tìm kiếm đạo sư Oppai và câu chuyện cổ tích tái hiện"],[4,20090808,20090809,"Trận đấu tennis ảo ảnh và khải giáp của kỵ sĩ không đầu"],[5,20090809,20090810,"Thực nghiệm của giáo viên địa ngục và trận chiến tiêu diệt phân thân Issei"],[6,20090810,20090811,"Nghi thức truyền thống của gia tộc tóc đỏ vui nhộn (Satan Ranger)"]]],["Phong Ba Học Đường Thiên · Màn thứ hai: Thường ngày ác quỷ trung học: Ảo tưởng và đặc huấn",20090812,20090814,[[1,20090812,20090812,"Công chúa lạc đà tóc đỏ rực lửa"],[2,20090812,20090812,"Chiếc xe đạp bay lên Thiên quốc"],[3,20090812,20090813,"Sự thật về áo giáp trong khu rừng ma quái"],[4,20090813,20090813,"Nôn mửa, tỏi và sự phối hợp chiến thuật"],[5,20090813,20090813,"Vở kịch lớn về thuộc tính của Slime cầu vồng"],[6,20090813,20090814,"Cuộc điều tra ngoại tình bám đuôi Issei"]]],["Phong Ba Học Đường Thiên · Màn thứ ba: Đặc quyền Minh Giới: Tạp chí ảo tưởng và bí mật",20090815,20090817,[[1,20090815,20090815,"Lời hứa buổi sáng và lời cảm ơn của Asia"],[2,20090815,20090815,"Xenovia dư thừa chiến lực và sushi băng chuyền"],[3,20090815,20090816,"Trò chơi cờ bàn Minh giới và đặc quyền của Koneko"],[4,20090816,20090816,"Lớp học nam nhi: Mua sách khiêu dâm và anh hùng cứu mỹ nhân"],[5,20090816,20090816,"Sự dịu dàng của Akeno và quy tắc kỳ diệu của Sơn Miêu Hiên"],[6,20090816,20090817,"Ủy thác đột xuất của Rias và sự bại lộ của Tổng đốc Đọa thiên thần"]]],["Lửa Thử Vàng Kyoto Thiên · Màn thứ nhất: Chuyến dã ngoại Pandemonium nơi cố đô Kyoto",20090818,20090821,[[1,20090818,20090818,"Buổi diễn tập của nắm đấm và lời hứa"],[2,20090818,20090819,"Dị loại ở cố đô và trận chiến đầu tiên"],[3,20090819,20090819,"Phái Anh hùng Khaos Brigade xuất hiện ở cầu Togetsukyo"],[4,20090819,20090820,"Sự thức tỉnh núm vú ở Lâu đài Nijo và Tam Xoa Thăng Biến"],[5,20090820,20090821,"Đường về và dư âm mới"]]],["Lửa Thử Vàng Kyoto Thiên · Màn thứ hai: Trái tim Sư Tử Bael giữa lễ hội trường Kuoh",20090822,20090825,[[1,20090822,20090822,"Buổi biểu diễn anh hùng và kỳ vọng của gia tộc Gremory"],[2,20090822,20090823,"Mẹ của Sairaorg Bael và lời hứa của những người đàn ông"],[3,20090823,20090823,"Đấu xúc xắc khai chiến: Sự giác ngộ của các quyến thuộc"],[4,20090823,20090824,"Chân Hồng thức tỉnh: Xích Long Đế đối đầu Sư tử vương"],[5,20090824,20090825,"Sau khi phân thắng bại: Thăng cấp và lời tỏ tình dưới ánh trăng"]]],["Anh Hùng Phái Tập Kích Thiên · Màn thứ nhất: Kỳ thi thăng cấp Trung cấp và Vô Hạn Long Thần",20090826,20090828,[[1,20090826,20090826,"Khúc dạo đầu của sự thăng cấp và kỳ động dục của Nekomata"],[2,20090826,20090827,"Cuộc tập kích của Phái Anh hùng Khaos Brigade và chất độc của Samael"],[3,20090827,20090827,"Pháo kích của tình yêu và sự thức tỉnh nhũ lực"],[4,20090827,20090828,"Sự kết thúc của Xích Long Đế và những quân cờ bị bỏ lại"]]],["Anh Hùng Phái Tập Kích Thiên · Màn thứ hai: Những anh hùng học phụ đạo và Chân Nữ Hoàng Đỏ",20090829,20090830,[[1,20090829,20090829,"Gremory không có Xích Long Đế"],[2,20090829,20090829,"Phương trình của Ajuka và sự trả thù của Kiba"],[3,20090829,20090829,"Đối đầu ở Minh phủ và Bạch Long Hoàng bạch ngân"],[4,20090829,20090829,"Anh hùng trở về và sự đảo ngược của tên lửa ngực"],[5,20090829,20090830,"Huân chương thăng cấp và cuộc sống thường ngày mới"]]],["Anh Hùng Phái Tập Kích Thiên · Màn thứ ba: Lần đầu tiên chỉ thuộc về cậu giữa bầu trời Minh Giới",20090831,20090831,[[1,20090831,20090831,"Thân thế và cuộc thảo luận về giới tính của Long Thần"],[2,20090831,20090831,"Cuộc hỗn chiến Pandemonium ở trung tâm thương mại"],[3,20090831,20090831,"Lĩnh vực nội y cấm kỵ và khủng hoảng tín ngưỡng"],[4,20090831,20090831,"Phát thanh khiến toàn bộ thành viên chết đứng và nụ cười của Long Thần"]]]]},{"Tên":"DxD Sau","Thiên Tiền Sử":"Hỗn Độn Họa Đoàn Thiên Tiền Sử","Tiền sử":[["Hỗn Độn Họa Đoàn Thiên Tiền Sử · Màn thứ nhất: Sự trỗi dậy của Qlippoth và bóng tối Hoàng Thú 666",20080601,20090831,[[1,20080601,20090831,"Rizevim đánh thức các Tà Long cổ đại và chế tạo Chén Thánh giả"]]]],"Chính truyện":[["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ nhất: Tín hiệu khẩn Issei SOS và sóng gió học đường",20090903,20090914,[[1,20090903,20090904,"Ác quỷ Tokusatsu và thùng giấy bay"],[2,20090905,20090906,"Ác quỷ, Rồng và cảm cúm trang phục y tá"],[3,20090907,20090908,"Sự thức tỉnh trên núi tuyết của Bất tử điểu (?)"],[4,20090909,20090910,"Truyền thuyết rồng biến thái của đại hội thể thao tận thế"],[5,20090911,20090914,"Chuyến kiến tập của hoàng tử và điểm khởi đầu của hậu cung bay"]]],["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ hai: Pháp sư tư vấn hướng nghiệp và hiệp hội Grauzauberer",20090916,20090927,[[1,20090916,20090920,"Cuộc sống thường ngày hỗn loạn và thử thách công sở"],[2,20090921,20090927,"Tà long nhảy múa và lời thề đỏ thắm"]]],["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ ba: Hắc kỵ sĩ nơi ngập nắng và lời tỏ tình đỏ thẫm",20091001,20091013,[[1,20091001,20091002,"Bạo động thử vai thiếu nữ phép thuật"],[2,20091003,20091004,"Sự cứu rỗi của Đỏ và Đỏ thẫm"],[3,20091005,20091006,"Chuyến hành hương Akihabara của cô Thánh"],[4,20091007,20091008,"Đặc huấn địa ngục và bí mật của Đọa thiên sứ"],[5,20091009,20091010,"Khủng hoảng tâm lý của Nhị Thiên Long và chuyến đi của kẻ mạnh"],[6,20091011,20091013,"Kỵ sĩ nơi ngập nắng"]]],["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ tư: Thiên thần chuyển sinh phát cuồng: Bản đa tấu hỗn loạn",20091015,20091021,[[1,20091015,20091015,"ERO bị đánh cắp! Sự kiện đĩa bay tấn công"],[2,20091016,20091016,"Mặt nạ anh trai điên cuồng và nhiệm vụ chụp ảnh đêm khuya"],[3,20091017,20091017,"Nhật ký lang thang của Nhũ Long Đế: Trận chiến quyết định thật giả"],[4,20091018,20091018,"Công việc của thiên thần chuyển sinh và sự phán xét của Nữ hoàng Cơ"],[5,20091019,20091019,"Tắm chung ở Izu! Sự cám dỗ của Nữ hoàng say xỉn"],[6,20091020,20091021,"Tái chiến định mệnh: Ngọn lửa Phượng hoàng trên sân thượng dãy nhà"]]],["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ năm: Hãy tôn thờ đi! Thiếu nữ Long Thần giáng lâm nhà Hyoudou",20091022,20091028,[[1,20091022,20091022,"Nhân ngư ác quỷ và sự kiện lớn trên bãi biển"],[2,20091022,20091023,"Mối tình ngầm của Hội học sinh và nhật ký làm thay"],[3,20091023,20091024,"Cuộc phiêu lưu lớn của Azazel"],[4,20091024,20091025,"Đền thờ của thiếu nữ Long Thần"],[5,20091025,20091026,"Tu hành ninja và cuộc đại hỗn chiến của yêu quái"],[6,20091026,20091027,"Cuộc đột kích của nữ otaku robot"],[7,20091027,20091028,"Thử thách của Nurarihyon và kỹ năng mới thức tỉnh"]]],["Huyết Tộc Và Bắc Âu Thiên · Màn thứ nhất: Daywalker buổi học ngoại khóa và lâu đài Tepes",20091101,20091112,[[1,20091101,20091102,"Hội nghiên cứu khỏa thân hoang đường và lệnh triệu tập khẩn cấp"],[2,20091103,20091104,"Lẻn vào Romania, diện kiến tân vương Valerie"],[3,20091105,20091106,"Tiến vào lòng đất, tiếng gầm thét của Ma thần Balor"],[4,20091107,20091108,"Ác ý của Qliphoth và sự phản công của Nhị Thiên Long"],[5,20091109,20091112,"Tổ chức D×D thành lập, hướng tới lĩnh vực của Thần"]]],["Huyết Tộc Và Bắc Âu Thiên · Màn thứ hai: Valkyrie thực tập giáo viên và mặt trận Qlippoth",20091115,20091128,[[1,20091115,20091118,"Lời đề nghị làm bạn trai đột ngột"],[2,20091119,20091122,"Phong tỏa ác ý và trận chiến phòng vệ học viện"],[3,20091123,20091128,"Ngục viêm thức tỉnh và sự phản công màu đỏ"]]],["Huyết Tộc Và Bắc Âu Thiên · Màn thứ ba: Thiên thần hài hước đêm Giáng sinh thánh thiện",20091215,20091225,[[1,20091215,20091216,"Vết sẹo cấm kỵ"],[2,20091217,20091219,"Trận đột kích Thiên giới"],[3,20091220,20091221,"Vảy ngược và Cú đấm Xuyên Thấu"],[4,20091222,20091225,"Sự chuyển giao và Lời thề đêm Thánh"]]],["Huyết Tộc Và Bắc Âu Thiên · Màn thứ tư: Thập tự x Khủng hoảng: Khúc dạo đầu của gắn kết",20091226,20091230,[[1,20091226,20091226,"Báu vật của Asia và khế ước quần lót"],[2,20091226,20091227,"Bạn tập của Xích Long Đế và tân tinh của Sitri"],[3,20091227,20091228,"Đạo tu hành linh vật của Sairaorg"],[4,20091228,20091229,"Sự hiệp thương 'vật lý' của Hội học sinh và chấp niệm Gundam của Ma cà rồng"],[5,20091229,20091230,"Chuyến du lịch tốt nghiệp: Xuyên Nhật Bản và sự diệt vong của 'Đoàn Xoáy Nước'"]]],["Quyết Chiến Khải Huyền Thiên · Màn thứ nhất: Thánh kiếm Durandal giữa cuộc tổng tuyển cử Giáo hội",20100105,20100116,[[1,20100105,20100107,"Sự náo động đầu năm mới và thư khiêu chiến"],[2,20100108,20100111,"Sự dịu dàng của anh hùng và phép màu đoàn tụ"],[3,20100112,20100116,"Bài diễn thuyết tranh cử và đoạn phim bị cắt đứt"]]],["Quyết Chiến Khải Huyền Thiên · Màn thứ hai: Belial tư vấn hướng nghiệp và Long Thần Hóa thức tỉnh",20100119,20100202,[[1,20100119,20100120,"Sự phản bội của nhà vô địch và mặt tối của trò chơi"],[2,20100121,20100123,"Thánh vực bị tấn công và cha mẹ bị bắt làm tù binh"],[3,20100124,20100126,"Tấn công mạnh mẽ Agreas"],[4,20100127,20100129,"Long Thần gầm thét và sự kết thúc của Rizevim Livan Lucifer"],[5,20100130,20100202,"Hoàng thú thức tỉnh và khúc dạo đầu của ngày tận thế"]]],["Quyết Chiến Khải Huyền Thiên · Màn thứ ba: Lucifer tự do đến trường và đại chiến Hoàng Thú 666",20100205,20100220,[[1,20100205,20100207,"Ký ức cứu rỗi của Bạch Long sa ngã"],[2,20100208,20100211,"Trận chiến tôn nghiêm của lâu đài Bael"],[3,20100212,20100215,"Màn diễn võ tối thượng của song long"],[4,20100216,20100220,"Hoàng hôn của chư thần: Sự cách ly vĩnh viễn và lời hứa"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ nhất: Gremory của lễ tốt nghiệp và tân Thượng Cấp Sơ Giai",20100224,20100304,[[1,20100224,20100225,"Lễ tốt nghiệp cuối cùng và dự báo thăng cấp"],[2,20100226,20100228,"Sự ra đời của vị vua màu đỏ thẫm"],[3,20100301,20100304,"Lời kêu gọi ngoài bàn cờ"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ hai: Lễ rửa tội tân sinh và bài ca tình yêu của thiên thần",20100305,20100309,[[1,20100305,20100305,"Cuộc 'đặc huấn' kỳ dị tại cơ sở Thiên thần sa ngã"],[2,20100305,20100306,"Thời gian cha con của Akeno và cuộc thanh trừng SM"],[3,20100306,20100307,"Cải tạo trong thùng giấy và Ma cà rồng tên lửa"],[4,20100307,20100307,"Sự điều giáo 'trừ tà' của sơ Griselda"],[5,20100307,20100308,"Rias rơi vào thế giới song song và lời thề của Issei"],[6,20100308,20100309,"Sự cám dỗ tắm chung trong chuyến du lịch suối nước nóng và cơn say của Grayfia"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ ba: Át chủ bài Joker giữa đại hội thể thao học viện",20100310,20100314,[[1,20100310,20100310,"Sự khai trương của văn phòng ác quỷ và sự gia nhập của quyến thuộc mới"],[2,20100310,20100311,"Buổi tụ tập câu cá của Nhị Thiên Long và lời khuyên của Thần minh"],[3,20100311,20100312,"Quyết chiến 'Át chủ bài Thiên giới' —— Trận đấu bóng cuồng nhiệt"],[4,20100312,20100313,"Nhà vô địch trở lại và Strada quay lại chiến trường"],[5,20100313,20100314,"Sự thật về Lilith và khói lửa của Minh giới"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ tư: Hội học sinh và Leviathan: Minh chứng của anh hùng",20100315,20100318,[[1,20100315,20100315,"Bóng tối và ánh sáng của anh hùng"],[2,20100315,20100316,"Lời ca tụng của sư tử và trường thương"],[3,20100316,20100317,"Khúc dạo đầu của sự phục thù: Bí mật của Hội học sinh"],[4,20100317,20100318,"Long Vương và Long Đế: Kết cục của những người đồng kỳ"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ năm: Tử thần của buổi học ngoại khóa và bóng tối Minh Phủ",20100319,20100323,[[1,20100319,20100319,"Tranh chấp ở hồ bơi và cuộc đột kích của phụ huynh"],[2,20100319,20100320,"Quá khứ của Koneko và bóng tối của Tử thần"],[3,20100320,20100321,"Quyết chiến đỉnh cao và cuộc chiến ngầm phía sau"],[4,20100321,20100322,"Ba động pháo thức tỉnh và hôn ước cuối cùng"],[5,20100322,20100323,"Sự giáng lâm của Siêu việt giả nhân tạo và khủng hoảng mới"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ sáu: Cây thế giới Yggdrasil của khóa học mùa hè",20100324,20100327,[[1,20100324,20100324,"Bóng tối ngoài lý lẽ và sóng gió xem mắt"],[2,20100324,20100325,"Nghi thức bí mật của Biển Sữa và đặc huấn của trò chơi"],[3,20100325,20100326,"Quyết chiến Cây Thế Giới mô phỏng"],[4,20100326,20100327,"Vòng loại khép lại và khúc dạo đầu của vực thẳm"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ bảy: Thử thách của siêu anh hùng đặc nhiếp Minh Giới",20100328,20100329,[[1,20100328,20100328,"Cuộc tuyển chọn kỳ quặc của Phenex"],[2,20100328,20100328,"Chuyện tình của Pendragon và Longinus mới"],[3,20100328,20100328,"Sự hòa nhập và hiểu lầm của Tosca"],[4,20100328,20100328,"Ủy thác kỳ diệu của nhóm Tây Du Ký"],[5,20100328,20100328,"Trận chiến bảo vệ lịch sử đen tối của Vali"],[6,20100328,20100328,"Bài kiểm tra nhập đoàn của phái Anh hùng"],[7,20100328,20100329,"Hồi ức lần đầu dạo phố của Long Thần"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ tám: Xin hỏi hôm nay ngài có muốn gọi chút ác quỷ không",20100330,20100330,[[1,20100330,20100330,"Di sản của ác quỷ lạc loài và cuộc chiến giành phòng tắm"],[2,20100330,20100330,"Trải nghiệm nghề nghiệp ác quỷ và nỗi kinh hoàng ở bảo tàng"],[3,20100330,20100330,"Quán cà phê 『C×C』 và cứ điểm của danh môn"],[4,20100330,20100330,"Áo lót thời Chiến Quốc và khúc dạo đầu của Thánh kiếm"],[5,20100330,20100330,"Sự đảo ngược không thời gian của 『Ngự Cứu Linh Thức』"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ chín: Tổ tiên đại nhân nhà Gremory là kẻ phá bĩnh",20100331,20100331,[[1,20100331,20100331,"Thủy tổ giá lâm và bữa tiệc trừng phạt"],[2,20100331,20100331,"Thảm họa cưỡi lạc đà"],[3,20100331,20100331,"Nữ tu đua tốc độ và bãi phóng Thiên giới"],[4,20100331,20100331,"Thần linh đằng sau hòm công đức và lương duyên"],[5,20100331,20100331,"Trận hỗn chiến trên võ đài của các cô gái"],[6,20100331,20100331,"Cuộc phản công của Slime cầu vồng"],[7,20100331,20100331,"Theo dõi! Cuộc gặp gỡ bí mật của bạn trai"],[8,20100331,20100331,"Hải Long thức tỉnh, chĩa kiếm vào Babel Belial"]]]]},{"Tên":"Shin DxD","Thiên Tiền Sử":"Giải Đấu Thế Giới Thiên Tiền Sử","Tiền sử":[["Giải Đấu Thế Giới Thiên Tiền Sử · Màn thứ nhất: Hiệp ước Azazel Cup và mưu đồ Liên minh Chúa tể Địa Ngục",20100315,20100404,[[1,20100315,20100324,"Công bố quy chế Azazel Cup xuyên thần hệ và đăng ký đội tuyển"],[2,20100325,20100404,"Hades và Liên minh Địa Ngục bí mật kích hoạt mẫu thể Lilith"]]]],"Chính truyện":[["Đấu Trường Quốc Tế Thiên · Màn thứ nhất: Xích Long Đế học kỳ mới và khúc ca biển xanh Leviathan",20100405,20100425,[[1,20100405,20100408,"Ra ở riêng và cơn bão đính hôn"],[2,20100409,20100412,"Ca nữ tóc tím và cuộc tập kích chưa rõ"],[3,20100413,20100416,"Thân phận của Leviathan và cuộc phục kích bên bờ biển"],[4,20100417,20100420,"Quyết chiến thần điện: Tiếng gầm của Long Thần Hóa"],[5,20100421,20100425,"Khế ước trở thành người nhà và cuộc đối đầu định mệnh"]]],["Đấu Trường Quốc Tế Thiên · Màn thứ hai: Công chúa hủy diệt kỳ thi thực lực — Đại chiến Issei đấu Rias",20100501,20100522,[[1,20100501,20100505,"Giấc mơ và màn ra mắt của người mới"],[2,20100506,20100510,"Ngựa ô của giải đấu quốc tế và sự chuẩn bị"],[3,20100511,20100515,"Nội chiến định mệnh——Trận chiến bảo vệ nhà Hyoudou"],[4,20100516,20100522,"Cuộc đối đầu đỉnh cao và bóng tối sau chiến thắng"]]],["Đấu Trường Quốc Tế Thiên · Màn thứ ba: Tắm nắng chuyến dã ngoại — Quyết đấu Sư Tử Vương Bael",20100601,20100625,[[1,20100601,20100606,"Khúc dạo đầu ở Kyoto và cuộc tập kích đêm khuya"],[2,20100607,20100612,"Trận hỗn chiến trong không gian mô phỏng"],[3,20100613,20100618,"Tuyệt cảnh của Naraku và Long Thần hiện thân"],[4,20100619,20100625,"Trở về và bóng tối mới"]]],["Đấu Trường Quốc Tế Thiên · Màn thứ tư: Vương quốc du học quyết chiến và Tà Thần Cơ Giới",20100701,20100820,[[1,20100701,20100712,"Lời nguyền của thánh đinh và sự cách tuyệt với vú"],[2,20100713,20100725,"Liên quân xuất chinh London và Nhị Thiên Long tái ngộ"],[3,20100726,20100806,"Quyết chiến thần điện và Chân Long Thần Hóa thức tỉnh"],[4,20100807,20100820,"Điềm báo tận thế và móng vuốt quỷ thần"]]],["Hồng Tuyến Tương Lai Thiên · Màn thứ nhất: Ba mươi năm sau và sợi dây đỏ kết nối tương lai",20390410,20390530,[[1,20390410,20390421,"Dị vật màu bạc và sứ giả của tương lai"],[2,20390422,20390504,"Những chiến binh thế hệ thứ hai kế thừa ý chí"],[3,20390505,20390516,"Tuyến phòng thủ Kyoto và bá chủ vượt không thời gian"],[4,20390517,20390530,"Mặt trận thống nhất không nên tồn tại và tiếng gầm cuối cùng"]]]]}]};
/* Khai cuộc DxD · Quy tắc cửa sổ cốt truyện (hàm thuần túy, không chạm máy chủ)
 * Phụ thuộc: Dùng chung/Quy tắc.js (partOf, dateKey, fmtKey, PARTS v.v., cùng phạm vi).
 * Trang khai cuộc và script cửa sổ cốt truyện dùng chung bản này, bảo đảm cửa sổ tính ra ở hai bên giống hệt nhau.
 * Nguồn quy tắc: Thiết kế quyết định.md §16.2, ADR 0004.
 *
 * Định dạng chỉ mục giống ZOD: { "Phần": [{ Tên, Tiền sử thiên, "Tiền sử": [[Tên màn, Khởi, Kết, Sự]], "Chính truyện": [[Tên màn, Khởi, Kết, Sự]] }] }
 */

const PART_TITLE = Object.freeze({ "Tiền Truyện": 'High School DxD', "DxD Đầu": 'Xích Long Thức Tỉnh', "DxD Sau": 'Hoàng Hôn Khải Huyền 666', "Shin DxD": 'Bá Vương Thế Giới' });
const PART_CN = Object.freeze({ "Tiền Truyện": 'Tiền Truyện', "DxD Đầu": 'DxD Đầu', "DxD Sau": 'DxD Sau', "Shin DxD": 'Shin DxD' });
const INDEX_ENTRY = Object.freeze({ "Tiền Truyện": 'Tiền Truyện Chương hồi cốt truyện', "DxD Đầu": 'DxD Đầu Chương hồi cốt truyện', "DxD Sau": 'DxD Sau Chương hồi cốt truyện', "Shin DxD": 'Shin DxD Chương hồi cốt truyện' });
const WINDOW_MAX = 4;

const bookOf = (index, part) => ((index && index.Phần) || []).find((b) => b.Tên === part) || null;

// Toàn bộ màn của một phần, kèm phần sở hữu, có phải tiền sử không; tiền sử và chính truyện xếp lẫn, xếp theo ngày bắt đầu (cùng ngày thì tiền sử trước, rồi theo thứ tự gốc)
function partActs(index, part) {
  const b = bookOf(index, part);
  if (!b) return [];
  const list = [];
  b['Tiền sử'].forEach((a, i) => list.push({ "Tên": a[0], "Khởi đầu": a[1], Kết: a[2], "Sự": a[3], "Phần": part, "Tiền sử": true, "Thứ tự": i }));
  b['Chính truyện'].forEach((a, i) => list.push({ "Tên": a[0], "Khởi đầu": a[1], Kết: a[2], "Sự": a[3], "Phần": part, "Tiền sử": false, Thứ: 1000 + i }));
  return list.sort((x, y) => x.Khởi - y.Khởi || x.Thứ - y.Thứ);
}

/** Thứ tự thời gian thực: các màn của phần hiện tại xếp theo ngày bắt đầu, nối tiếp các màn của phần sau có ngày bắt đầu muộn hơn màn cuối phần hiện tại. Các phần sau nữa không vào. */
function orderedActs(index, part) {
  const own = partActs(index, part);
  const nextPart = PARTS[PARTS.indexOf(part) + 1];
  if (!nextPart || !own.length) return own;
  const lastStart = own[own.length - 1].Khởi;
  return own.concat(partActs(index, nextPart).filter((a) => a.Khởi > lastStart));
}

/** Ngày kết thúc cuối cùng của chính truyện một phần (dùng để phán đoán "giữa hai phần") */
function partEnd(index, part) {
  const b = bookOf(index, part);
  return b && b['Chính truyện'].length ? Math.max(...b['Chính truyện'].map((a) => a[2])) : null;
}

/** Cốt truyện của một ngày thuộc phần nào quản lý: nhất quán với ZOD locateAct — qua kết thúc chính truyện của phần này thì thuộc tiền sử phần sau */
function findActBook(index, actName) {
  if (!index || !actName || actName === 'Giữa các màn' || actName === '幕间') return null;
  for (const b of index['Phần'] || []) {
    const preIdx = (b['Tiền sử'] || []).findIndex((a) => a[0] === actName);
    if (preIdx >= 0) return { book: b, kind: 'pre', idx: preIdx };
    const mainIdx = (b['Chính truyện'] || []).findIndex((a) => a[0] === actName);
    if (mainIdx >= 0) return { book: b, kind: 'main', idx: mainIdx };
  }
  return null;
}
function contentPart(index, key, hint) {
  if (isObj(hint)) {
    const pinRaw = hint['Khóa màn'] || hint['锁幕'];
    const pin = typeof pinRaw === 'string' && pinRaw.trim() ? (pinRaw.trim() === '幕间' ? 'Giữa các màn' : pinRaw.trim()) : null;
    if (pin) {
      const hit = findActBook(index, pin);
      if (hit) return hit.book['Tên'];
      const curP = hint['Phần hiện tại'] || hint['当前部'];
      if (pin === 'Giữa các màn' && curP && PARTS.includes(curP)) return curP;
    }
  }
  if (!isNum(key)) return null;
  if (explicitDou3Track(index, hint) && inDou3MortalSpan(index, key)) return 'Shin DxD';
  const p = partOf(key);
  if (!p) return null;
  const end = partEnd(index, p);
  const next = PARTS[partNo(p) + 1];
  return end != null && key > end && next ? next : p;
}

/** Tìm màn điểm neo theo ngày: màn cuối cùng trong thứ tự thời gian thực có ngày bắt đầu không muộn hơn ngày này; khi sớm hơn mọi màn (khai cuộc viễn cổ) lấy màn đầu tiên */
function anchorByDate(index, part, key) {
  const acts = orderedActs(index, part);
  let hit = null;
  for (const a of acts) if (a.Khởi <= key) hit = a; else break;
  return hit || acts[0] || null;
}

function findAct(index, name) {
  for (const b of (index && index.Phần) || []) {
    for (const [i, a] of b['Tiền sử'].entries()) if (a[0] === name) return { "Tên": a[0], "Khởi đầu": a[1], Kết: a[2], "Sự": a[3], "Phần": b.Tên, "Tiền sử": true, "Thứ tự": i };
    for (const [i, a] of b['Chính truyện'].entries()) if (a[0] === name) return { "Tên": a[0], "Khởi đầu": a[1], Kết: a[2], "Sự": a[3], "Phần": b.Tên, "Tiền sử": false, Thứ: 1000 + i };
  }
  return null;
}

// ── Phân tích <story> (dự phòng khi thiếu biến) ──
function cnOrd(s) {
  s = String(s).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).trim();
  if (/^\d+$/.test(s)) return Number(s);
  return parseCnInt(s);
}
const ACT_NUMW = 'không|linh|lẻ|một|mốt|hai|lưỡng|ba|bốn|tư|năm|lăm|sáu|bảy|tám|chín|nhất|nhị|nhì|tam|tứ|ngũ|lục|thất|bát|cửu|mười|mươi|thập|trăm|bách';
// "X Thiên · Màn thứ nhất: Tên" hoặc "X Thiên·Màn 1 Tên"
const ACT_LABEL = new RegExp('^(.+?)\\s*·\\s*Màn\\s*(?:thứ\\s*)?([0-9０-９]+|(?:' + ACT_NUMW + ')(?:\\s+(?:' + ACT_NUMW + '))*)\\s*[:：]?\\s*(.*)$', 'iu');
function splitLabel(label) {
  const m = String(label || '').trim().match(ACT_LABEL);
  return m ? { "Thiên": m[1], "Số": cnOrd(m[2]), "Tên": m[3].trim() } : null;
}
/** Nhận diện màn viết trong <story> từ chính văn: trước hết khớp chính xác cùng tên, tiếp theo theo Thiên + Số màn, cuối cùng theo Tên màn (chỉ tính khi duy nhất toàn sách) */
function storyAct(index, text) {
  const s = String(text || '').replace(/<(think|thinking)>[\s\S]*?<\/\1>/giu, '');
  const m = s.match(/<story\s*>([^<\n]{0,240})(?:<\/story>|\n|$)/iu);
  if (!m) return null;
  const tail = m[1].split(/[｜|]/u).slice(1).join('｜').trim();
  if (!tail) return null;
  const exact = findAct(index, tail);
  if (exact) return exact;
  const want = splitLabel(tail);
  const all = [];
  for (const b of index.Phần) for (const a of b['Tiền sử'].concat(b['Chính truyện'])) all.push(a[0]);
  if (want) {
    const hit = all.find((n) => { const x = splitLabel(n); return x && x.Thiên === want.Thiên && x.Số === want.Số; });
    if (hit) return findAct(index, hit);
    if (want.Tên) {
      const same = all.filter((n) => { const x = splitLabel(n); return x && x.Tên === want.Tên; });
      if (same.length === 1) return findAct(index, same[0]);
    }
  }
  return null;
}

/**
 * Định điểm neo: biến Thời không.Màn hiện tại → theo Ngày giới ngoại → <story>; đều không nhận ra thì trả về null (bên gọi không đụng sách thế giới)
 * @param stat  stat_data của tầng mới nhất (có thể thiếu)
 * @param storyText nguyên văn hồi đáp AI mới nhất (có thể thiếu)
 * @returns { Phần, "Điểm neo": đối tượng màn, "Nguồn": 'Biến'|'Ngày'|'story' } | null
 */
function locateAnchor(index, stat, storyText) {
  const T = stat && (stat['Thời không'] || stat['时空']);
  const G = stat && (stat['Chỉ dẫn nguyên tác'] || stat['原作指导']);
  const rawPin = G && (typeof G['Khóa màn'] === 'string' ? G['Khóa màn'] : (typeof G['锁幕'] === 'string' ? G['锁幕'] : ''));
  const pin = rawPin && rawPin.trim() ? (rawPin.trim() === '幕间' ? 'Giữa các màn' : rawPin.trim()) : '';
  const curAct = T && (T['Màn hiện tại'] || T['当前幕']);
  const curPart = T && (T['Phần hiện tại'] || T['当前部']);
  const curDate = T && (T['Ngày giới ngoại'] || T['外界日期']);
  if (pin && pin !== 'Giữa các màn') {
    const a = findAct(index, pin);
    if (a) return { "Phần": curPart && PARTS.includes(curPart) ? curPart : a['Phần'], "Điểm neo": a, "Nguồn": 'Biến', "Khóa màn": pin };
  }
  if (curAct) {
    const a = findAct(index, curAct);
    if (a) return { "Phần": curPart && PARTS.includes(curPart) ? curPart : a['Phần'], "Điểm neo": a, "Nguồn": 'Biến', ...(pin ? { "Khóa màn": pin } : {}) };
  }
  const key = typeof curDate === 'string' && (() => { const p = parseViDate(curDate); return !!(p && p.m && p.d); })() ? dateKey(curDate) : null;
  if (key != null) {
    const hint = T ? { ...T, "Màn": G && (G['Màn'] || G['幕']), ...(pin ? { "Khóa màn": pin } : {}) } : null;
    const part = contentPart(index, key, hint) || (curPart && PARTS.includes(curPart) ? curPart : null);
    const a = anchorByDate(index, part, key);
    if (a) return { "Phần": part, "Điểm neo": a, "Nguồn": 'Ngày tháng', ...(pin ? { "Khóa màn": pin } : {}) };
  }
  if (pin === 'Giữa các màn') {
    const part = curPart && PARTS.includes(curPart) ? curPart : null;
    const acts = part ? orderedActs(index, part) : [];
    if (acts[0]) return { "Phần": part, "Điểm neo": acts[0], "Nguồn": 'Ngày tháng', "Khóa màn": 'Giữa các màn' };
    return null;
  }
  const s = storyAct(index, storyText);
  if (s) return { "Phần": s['Phần'], "Điểm neo": s, "Nguồn": 'story' };
  return null;
}

/** Cửa sổ cốt truyện: điểm neo + n màn tiếp theo trong thứ tự thời gian thực; n lấy 0–4 */
function windowActs(index, part, anchorName, n = WINDOW_MAX) {
  const list = orderedActs(index, part);
  const i = list.findIndex((a) => a.Tên === anchorName);
  if (i < 0) return [];
  return list.slice(i, i + 1 + Math.max(0, Math.min(WINDOW_MAX, n | 0)));
}

/** Chỉ mục chương cốt truyện: phần hiện tại và phần tiếp theo, Shin DxD chỉ mở chính mình */
function indexEntries(part) {
  const next = PARTS[PARTS.indexOf(part) + 1];
  return [INDEX_ENTRY[part], next ? INDEX_ENTRY[next] : null].filter(Boolean);
}

/**
 * Tính ra cần sửa những mục nào. Chỉ chạm hai loại: mục màn có tên bằng tiêu đề một màn nào đó, bốn chỉ mục chương cốt truyện; còn lại giữ nguyên.
 * @param entries kết quả của getWorldbook (chỉ dùng uid, name, enabled)
 * @returns { "Thay đổi": [{uid,name,enabled}], "Thiếu màn": [Tên màn], "Đang mở": [Tên màn] }
 */
function windowPlan(index, entries, plan) {
  const acts = new Set();
  for (const b of index.Phần) for (const a of b['Tiền sử'].concat(b['Chính truyện'])) acts.add(a[0]);
  const idx = new Set(Object.values(INDEX_ENTRY));
  const wantActs = new Set(plan.Màn), wantIdx = new Set(plan['Chỉ mục']);
  const present = new Set(), ThayĐổi = [];
  for (const e of entries || []) {
    const name = e && e.name;
    let on;
    if (acts.has(name)) { on = wantActs.has(name); if (on) present.add(name); }
    else if (idx.has(name)) on = wantIdx.has(name);
    else continue;
    if (Boolean(e.enabled) !== on) ThayĐổi.push({ uid: e.uid, name, enabled: on });
  }
  return { "Thay đổi": ThayĐổi, "Thiếu màn": plan.Màn.filter((n) => !present.has(n)), "Đang mở": plan.Màn.filter((n) => present.has(n)) };
}

// ── Mục nhân vật ("Họ tên·Đấu N") và mục tổng quan nhân vật ("Đấu N Tổng quan nhân vật"): chỉ mở của phần hiện tại ──
const PERSON_ENTRY = /·\s*(Tiền Truyện|DxD Đầu|DxD Sau|Shin DxD)$/u;
const PERSON_ENTRY_RANGE = /·\s*(Tiền Truyện|DxD Đầu|DxD Sau|Shin DxD)\s*[-–—]\s*(Tiền Truyện|DxD Đầu|DxD Sau|Shin DxD)$/u;
const PERSON_INDEX = /^Tổng quan nhân vật\s+(Tiền Truyện|DxD Đầu|DxD Sau|Shin DxD)$/iu;
/** Tên mục thuộc loại nhân vật của phần nào; không phải mục loại nhân vật thì trả về null */
function personPartOf(name) {
  const s = String(name || '');
  const m = s.match(PERSON_INDEX) || s.match(PERSON_ENTRY);
  return m ? m[1] : null;
}
/** Danh sách các phần áp dụng cho mục nhân vật (hỗ trợ cả mục liên phần như "· DxD Đầu-Shin DxD") */
function personPartsOf(name) {
  const s = String(name || '');
  const mr = s.match(PERSON_ENTRY_RANGE);
  if (mr) {
    const a = mr[1], b = mr[2];
    const out = [];
    if (PARTS.includes(a)) out.push(a);
    if (PARTS.includes(b) && b !== a) out.push(b);
    if (out.length) return out;
  }
  const p = personPartOf(s);
  return p ? [p] : [];
}
/** Mục nhân vật đi theo phần nào: biến Thời không.Phần hiện tại → phần chứa điểm neo cửa sổ (suy từ ngày, <story>); đều không có trả về null (không đụng sách thế giới) */
function personPart(stat, plan) {
  const T = stat && (stat['Thời không'] || stat['时空']);
  const p = T && (T['Phần hiện tại'] || T['当前部']);
  if (p && PARTS.includes(p)) return p;
  return plan && PARTS.includes(plan.Phần) ? plan.Phần : null;
}
/**
 * Đóng mở mục nhân vật: mở hết phần hiện tại, tắt hết các phần còn lại. Không chịu ảnh hưởng bởi công tắc "tự động" của cửa sổ cốt truyện (quyết định thiết kế: thiết lập nhân vật luôn đi theo phần hiện tại).
 * @returns { "Thay đổi": [{uid,name,enabled}], "Đang mở": số lượng mục }
 */
function personPlan(entries, part) {
  const ThayĐổi = [];
  let ĐangMở = 0;
  if (!PARTS.includes(part)) return { "Thay đổi": ThayĐổi, "Đang mở": ĐangMở };
  // Đối chiếu 12 mục [Tự chọn] Nữ Hóa trong Worldbook bản Mira + giữ tương thích các gói [Tự chọn] Workshop
  const _gbPairs = [["[Tự chọn]-[DxD Đầu]-Nhân vật-Kiba Yuuko (nữ hóa của Kiba Yuuto)",["Kiba Yuuto"]],["[Tự chọn]-[DxD Đầu]-Nhân vật-Gasper Vladi (thiếu nữ Ma cà rồng bản nữ)",["Gasper Vladi","Gasper"]],["[Tự chọn]-[DxD Đầu]-Nhân vật-Valiria Lucifer (nữ hóa của Bạch Long Hoàng Vali)",["Vali Lucifer"]],["[Tự chọn]-[DxD Đầu]-Nhân vật-Saira Bael (nữ hóa của Sư Tử Vương Sairaorg)",["Sairaorg Bael"]],["[Tự chọn]-[DxD Đầu]-Nhân vật-Hyoudou Issei (nữ hóa Xích Long Cơ)",["Hyoudou Issei"]],["[Tự chọn]-[Tiền Truyện]-Nhân vật-Ikuse Tobiko (nữ hóa của Nhẫn Cẩu Tobio)",["Ikuse Tobio"]],["[Tự chọn]-[DxD Đầu]-Nhân vật-Sirzechs Lucifer (nữ hóa Hồng Phát Nữ Ma Vương)",["Sirzechs Gremory","Sirzechs Lucifer"]],["[Tự chọn]-[Tiền Truyện]-Nhân vật-Azazel (nữ hóa Nữ Tổng Đốc Đọa Thiên Sứ)",["Azazel"]],["[Tự chọn]-[DxD Đầu]-Nhân vật-Saji Genshiko (nữ hóa của Saji Genshirou)",["Saji Genshirou"]],["[Tự chọn]-[DxD Đầu]-Nhân vật-Tào Tháo (nữ hóa Nữ Đế Hoàng Hôn Thánh Thương)",["Tào Tháo"]]];
  const _gbOverridden = new Set();
  for (const e of entries || []) {
    if (!e || !e.enabled) continue;
    const en = String(e.name || e.comment || '').trim();
    if (!en.includes('[Tự chọn]')) continue;
    for (const [tcName, baseNames] of _gbPairs) {
      if (en === tcName || en.includes(tcName.slice(0, 42))) {
        for (const bn of baseNames) _gbOverridden.add(bn);
      }
    }
  }
  // Đọc thêm trực tiếp từ Bộ điều khiển Nữ Hóa (nếu đang bật) để không bao giờ bật lại bản nam gốc
  try {
    const topW = (typeof window !== 'undefined' && window.parent && window.parent !== window) ? window.parent : (typeof window !== 'undefined' ? window : null);
    const activeGb = topW && (topW.__DXD_GENDERBEND_ACTIVE_RULES__ || JSON.parse(topW.localStorage?.getItem('__DXD_GENDERBEND_ACTIVE_RULES_V1__') || '[]'));
    for (const r of Array.isArray(activeGb) ? activeGb : []) {
      if (!r || !r.is_genderbend) continue;
      for (const bc of Array.isArray(r.base_comments) ? r.base_comments : []) _gbOverridden.add(String(bc).trim());
    }
  } catch (_) {}
  for (const e of entries || []) {
    const epList = personPartsOf(e && e.name);
    if (!epList.length) continue;
    const en = String(e.name || '').trim();
    const on = epList.includes(part) && !_gbOverridden.has(en);
    if (on) ĐangMở += 1;
    if (Boolean(e.enabled) !== on) ThayĐổi.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { "Thay đổi": ThayĐổi, "Đang mở": ĐangMở };
}

// ── Quyến thuộc & Thế giới quan ──
const SECT_ENTRY = 'Tra cứu nhanh Quyến thuộc';
function sectPlan(entries, stat) {
  const changes = [];
  if (!stat || typeof stat !== 'object') return { "Thay đổi": changes, "Đang bật": 0 };
  const sect = stat['Quyến thuộc'] || stat['宗门'];
  const on = !!(sect && typeof sect === 'object' && String(sect['Tên gọi'] || sect['名称'] || '').trim());
  for (const e of entries || []) {
    if (!e || e.name !== SECT_ENTRY) continue;
    if (Boolean(e.enabled) !== on) changes.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { "Thay đổi": changes, "Đang bật": on ? 1 : 0 };
}

const EXPR_ENTRY = 'Bổ sung định dạng · Biểu cảm sai phân';
const EXPR_ENTRY_CN = '格式补充·表情差分';
function exprWanted(format, has) {
  if (format === 'Bật' || format === '开') return true;
  if (format === 'Tắt' || format === '关') return false;
  return !!has;
}
function exprPlan(entries, on) {
  const changes = [];
  for (const e of entries || []) {
    if (!e || (e.name !== EXPR_ENTRY && e.name !== EXPR_ENTRY_CN)) continue;
    if (Boolean(e.enabled) !== !!on) changes.push({ uid: e.uid, name: e.name, enabled: !!on });
  }
  return { "Thay đổi": changes, "Đang bật": on ? 1 : 0 };
}

const WORLD_ENTRY = /^Thế giới quan·(?:Chung|(Tiền Truyện|DxD Đầu|DxD Sau|Shin DxD)·([^·\r\n]+))$/u;
function worldPartOf(name) {
  const m = String(name || '').match(WORLD_ENTRY);
  return m ? (m[1] || 'Chung') : null;
}
const worldIsRegion = (e) => /^Phương vị[:：]/mu.test(String((e && e.content) || ''));
const worldKeys = (e) => {
  const k = (e && e.strategy && Array.isArray(e.strategy.keys))
    ? e.strategy.keys
    : (e && Array.isArray(e.key) ? e.key : []);
  return k.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim());
};
function worldPlan(entries, part, place) {
  const changes = [], constList = [];
  let openCount = 0;
  if (!PARTS.includes(part)) return { "Thay đổi": changes, "Đang bật": openCount, "Thường trực": constList };
  const at = String(place == null ? '' : place).trim().toLowerCase();
  for (const e of entries || []) {
    const p = worldPartOf(e && e.name);
    if (!p) continue;
    const on = p === 'Chung' || p === part;
    const m = String(e.name).match(WORLD_ENTRY);
    let type = null;
    if (m && m[2] && m[2] !== 'Tổng cương' && e.strategy && (e.strategy.type === 'constant' || e.strategy.type === 'selective')) {
      const here = on && at !== '' && worldIsRegion(e) && worldKeys(e).some((k) => at.includes(k.toLowerCase()));
      const want = here ? 'constant' : 'selective';
      if (here) constList.push(e.name);
      if (e.strategy.type !== want) type = want;
    }
    if (on) openCount += 1;
    if (Boolean(e.enabled) !== on || type) {
      changes.push(type ? { uid: e.uid, name: e.name, enabled: on, type } : { uid: e.uid, name: e.name, enabled: on });
    }
  }
  return { "Thay đổi": changes, "Đang bật": openCount, "Thường trực": constList };
}
function applyEntryChanges(list, changes) {
  const set = new Map((changes || []).map((x) => [x.uid, x]));
  if (!set.size) return list;
  return list.map((e) => {
    const x = set.get(e.uid);
    if (!x) return e;
    const out = { ...e, enabled: x.enabled };
    if (x.type && e.strategy) out.strategy = { ...e.strategy, type: x.type };
    return out;
  });
}
function undoEntryChanges(entries, changes) {
  const before = new Map((entries || []).map((e) => [e.uid, e]));
  const out = [];
  for (const x of changes || []) {
    const e = before.get(x.uid);
    if (!e) continue;
    const y = { uid: x.uid, name: x.name, enabled: Boolean(e.enabled) };
    if (x.type && e.strategy) y.type = e.strategy.type;
    out.push(y);
  }
  return out;
}

/** Một bước tới đích: tính ra kế hoạch cửa sổ từ biến/chính văn */
function planWindow(index, stat, storyText, n = WINDOW_MAX) {
  const at = locateAnchor(index, stat, storyText);
  if (!at) return null;
  return { ...at, Màn: windowActs(index, at.Phần, at['Điểm neo'].Tên, n).map((a) => a.Tên), "Chỉ mục": indexEntries(at.Phần) };
}

// ── Tách sự kiện từ chính văn mục màn (dùng cho trang khai cuộc hiển thị chi tiết sự kiện) ──
function parseActText(text) {
  const out = { "Tiếp nối": '', "Sự kiện": {} };
  let cur = null;
  for (const raw of String(text || '').split(/\r?\n/u)) {
    const ln = raw.trim();
    let m;
    if ((m = ln.match(/^Sự kiện\s*(\d+)\s*[｜|]\s*([^｜|]+?)\s*[｜|]\s*(.+)$/u))) { cur = out['Sự kiện'][m[1]] = { "Ngày tháng": m[2], "Tiêu đề": m[3], "Bối cảnh": '', "Có mặt": '', "Điểm can thiệp": '' }; continue; }
    if ((m = ln.match(/^Tiếp nối[：:]\s*(.*)$/u))) { out['Tiếp nối'] = m[1]; continue; }
    if (!cur) continue;
    if ((m = ln.match(/^(Bối cảnh|Có mặt|Điểm can thiệp)[：:]\s*(.*)$/u))) cur[m[1]] = m[2];
  }
  return out;
}

// ── Cốt lõi tự sự · Quy tắc dùng chung ──
const CORES = Object.freeze(['Vạn Niên Hắc Mạc', 'Toàn Viên Gia Hào', 'Thần Vực Ô Nhiễm', 'Tố Giảm Cầu Không', 'Chư Thần Vây Xem', 'Y Quan Tu La', 'Chư Thiên Liệp Trường', 'Tiền Trần Hồi Hưởng']);
const NO_CORE = 'Không có cốt lõi';
const CORE_CN_ALIAS = Object.freeze({
  '万年黑幕': 'Vạn Niên Hắc Mạc',
  '全员嘉豪': 'Toàn Viên Gia Hào',
  '神界污染': 'Thần Vực Ô Nhiễm',
  '做减求空': 'Tố Giảm Cầu Không',
  '诸神围观': 'Chư Thần Vây Xem',
  '衣冠修罗': 'Y Quan Tu La',
  '诸天猎场': 'Chư Thiên Liệp Trường',
  '前尘回响': 'Tiền Trần Hồi Hưởng',
  '无核心': 'Không có cốt lõi',
});
const CORE_ID_RE = /^[^·/\r\n]{1,36}$/u;
const CORE_INFO = Object.freeze({
  'Vạn Niên Hắc Mạc': Object.freeze({ "Tên đầy đủ": 'Vạn Niên Hắc Mạc · Bàn Cờ Hậu Thần Chiến', "Tiêu đề": 'Bàn Cờ Hậu Thần Chiến', "Dẫn nhập": 'Tam Giới mà ngươi biết, là kịch bản do kẻ sống sót sau Đại Chiến viết nên.' }),
  'Toàn Viên Gia Hào': Object.freeze({ "Tên đầy đủ": 'Toàn Viên Gia Hào · Thể Diện Trên Hết', "Tiêu đề": 'Thể Diện Trên Hết', "Dẫn nhập": 'Giữa Kuoh và đấu trường Rating Game, ai cũng sống dưới ánh đèn sân khấu.' }),
  'Thần Vực Ô Nhiễm': Object.freeze({ "Tên đầy đủ": 'Thần Vực Ô Nhiễm · Lừa Bịp Phi Thăng', "Tiêu đề": 'Lừa Bịp Phi Thăng', "Dẫn nhập": 'Khoảnh khắc chạm tới Siêu Việt Giả, họ mới thấy thứ đang rình rập ngoài Khe Hở Thứ Nguyên.' }),
  'Tố Giảm Cầu Không': Object.freeze({ "Tên đầy đủ": 'Tố Giảm Cầu Không · Trảm Ngã Kiến Chân', "Tiêu đề": 'Trảm Ngã Kiến Chân', "Dẫn nhập": 'Người đời tu hành đều làm phép cộng, chỉ có ngươi từng nhát chém bỏ chính mình.' }),
  'Chư Thần Vây Xem': Object.freeze({ "Tên đầy đủ": 'Chư Thần Vây Xem · Thần Tọa Tặng Thưởng', "Tiêu đề": 'Thần Tọa Tặng Thưởng', "Dẫn nhập": 'Trên tầng mây ngồi kín những thần minh nhàn rỗi, bi hoan của ngươi là trò tiêu khiển của các Ngài.' }),
  'Y Quan Tu La': Object.freeze({ "Tên đầy đủ": 'Y Quan Tu La · Giai Vi Lợi Vãng', "Tiêu đề": 'Giai Vi Lợi Vãng', "Dẫn nhập": 'Tình nghĩa là vẻ thể diện khi tiền cược chưa đủ, chí thân là ấn thức tỉnh còn chưa nuôi chín.' }),
  'Chư Thiên Liệp Trường': Object.freeze({ "Tên đầy đủ": 'Chư Thiên Liệp Trường · Mê Cục Đoạt Xá', "Tiêu đề": 'Mê Cục Đoạt Xá', "Dẫn nhập": 'Bên dưới lớp da quen thuộc đã đổi mất lõi hồn, mỗi kẻ đều đang mang phương thế giới này đi đổi tiền thưởng.' }),
  'Tiền Trần Hồi Hưởng': Object.freeze({ "Tên đầy đủ": 'Tiền Trần Hồi Hưởng · Duy Quân Vong Xuyên', "Tiêu đề": 'Duy Quân Vong Xuyên', "Dẫn nhập": 'Người xưa mang mộng quay về thời khắc khai cuộc, chỉ riêng ngươi uống cạn nước Vong Xuyên mà chẳng hay tiền trần.' }),
});
const CORE_ENTRY = /^(?:\[mvu_update\]\s*)?(?:Cốt lõi tự sự|叙事核心)\s*·\s*([^·/\r\n]{1,36}?)\s*·\s*\S[^\r\n]*$/u;

function normCoreId(c) {
  if (typeof c !== 'string') return '';
  const t = c.trim();
  return CORE_CN_ALIAS[t] || t;
}
function coreHostWin(win) {
  if (win && typeof win === 'object') return win;
  try {
    if (typeof window !== 'undefined') {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
      return window;
    }
  } catch (_) {
    if (typeof window !== 'undefined') return window;
  }
  return typeof globalThis !== 'undefined' ? globalThis : null;
}

const isValidCoreId = (c) => {
  const n = normCoreId(c);
  return !!n && CORE_ID_RE.test(n) && n !== NO_CORE && n !== NO_GF && n !== '无金手指';
};

function extCoreMap(win) {
  const W = coreHostWin(win);
  const m = W && W.__DL_EXT__ && W.__DL_EXT__.cores;
  return m && typeof m.get === 'function' ? m : null;
}

function extCoreOf(c, win) {
  const id = normCoreId(c);
  if (!isValidCoreId(id) || CORES.includes(id)) return null;
  const m = extCoreMap(win);
  const rec = m ? m.get(id) : null;
  if (!rec || rec.destroyed) return null;
  return rec.def || rec;
}

const isCore = (c, win) => CORES.includes(normCoreId(c)) || !!extCoreOf(c, win);

function allCores(win) {
  const m = extCoreMap(win);
  if (!m) return CORES.slice();
  const extra = [];
  for (const [k, rec] of m.entries()) {
    if (rec && !rec.destroyed && isValidCoreId(k) && !CORES.includes(k)) extra.push(k);
  }
  return CORES.concat(extra);
}

function coreInfoOf(c, win) {
  const id = normCoreId(c);
  if (CORE_INFO[id]) return CORE_INFO[id];
  return extCoreOf(id, win);
}

function coreRequiredEntries(c) {
  const id = normCoreId(c);
  if (!isValidCoreId(id)) return [];
  return [`Cốt lõi tự sự·${id}·Thiết lập`, `Cốt lõi tự sự·${id}·Thẩm tra`, `[mvu_update]Cốt lõi tự sự·${id}·Quy tắc cập nhật biến số`];
}

function coreOfEntry(name) {
  const m = CORE_ENTRY.exec(String(name || '').trim());
  const id = m && normCoreId(m[1]);
  return id && id !== NO_CORE && id !== NO_GF ? id : null;
}

function chatCore(record, stat) {
  const r = record && typeof record === 'object' ? record : null;
  const drafts = [r && r['Bản nháp'], r && r['草稿'], r && r.draft].filter((x) => x && typeof x === 'object');
  const rawCands = [
    r && r['Cốt lõi tự sự'], r && r['叙事核心'],
    ...drafts.flatMap((d) => [d['Cốt lõi tự sự'], d['叙事核心']]),
  ];
  for (const raw of rawCands) {
    const c = normCoreId(raw);
    if (c === NO_CORE) return null;
    if (isValidCoreId(c)) return c;
  }
  const s = stat && typeof stat === 'object' && (stat['Cốt lõi tự sự'] || stat['叙事核心']);
  const sid = s && normCoreId(s['Cốt lõi'] || s['核心']);
  return isValidCoreId(sid) ? sid : null;
}

function corePlan(entries, core) {
  const want = core ? normCoreId(core) : null;
  const changes = [];
  let openCount = 0;
  for (const e of entries || []) {
    const c = coreOfEntry(e && e.name);
    if (!c) continue;
    const on = c === want;
    if (on) openCount += 1;
    if (Boolean(e.enabled) !== on) changes.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { "Thay đổi": changes, "Đang bật": openCount };
}

const PAST_ECHO_SCALES = Object.freeze(['Nhân tuyển chỉ định', 'Quần tượng trọng yếu', 'Toàn bộ trong danh sách']);
const PAST_ECHO_TAGS = Object.freeze([
  'Ánh trăng sáng tuẫn đạo',
  'Ân nặng cứu mạng',
  'Chí ái phản bội',
  'Huyết trái túc địch',
  'Sư đồ trở mặt',
  'Mắc nợ một chiều',
  'Kề vai chiến tử',
  'Vướng mắc kiếp trước',
]);
const PAST_ECHO_KARMA_MAX = 64;
const PAST_ECHO_ROSTER_MAX = 120;

const cleanCanonName = (s) => String(s == null ? '' : s).replace(/[（(][^）)]*[）)]/gu, '').replace(/\s+/gu, ' ').trim();

/** Lấy danh sách phân hạng nhân vật nguyên tác của một phần [{ Tên, Bậc, Tộc, 'Biệt danh' }]; trả về mảng rỗng nếu chưa nạp danh sách */
function pastEchoRosterFor(part) {
  const R = typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER['Phần'];
  const p = part && typeof CORE_PART_ALIAS !== 'undefined' && CORE_PART_ALIAS[part] ? CORE_PART_ALIAS[part] : part;
  return (R && p && Array.isArray(R[p])) ? R[p] : [];
}

/** Kiểm tra hai tên nhân vật có cùng chỉ một nhân vật nguyên tác không (hỗ trợ biệt danh như Irina Shidou/Gabriel, Rias Gremory/Rias Gremory/Rias Gremory, v.v.) */
function isSameCanonPerson(a, b, part) {
  const ca = cleanCanonName(a).toLowerCase(), cb = cleanCanonName(b).toLowerCase();
  if (!ca || !cb) return false;
  if (ca === cb) return true;
  const R = typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER['Phần'];
  if (!R) return false;
  const p = part && typeof CORE_PART_ALIAS !== 'undefined' && CORE_PART_ALIAS[part] ? CORE_PART_ALIAS[part] : part;
  const pools = p && Array.isArray(R[p]) ? [R[p]] : Object.values(R);
  for (const list of pools) {
    for (const item of list || []) {
      if (!item || !item['Tên']) continue;
      const aliases = Array.isArray(item['Biệt danh']) ? item['Biệt danh'] : [];
      const names = [cleanCanonName(item['Tên']).toLowerCase()].concat(aliases.map((x) => cleanCanonName(x).toLowerCase()));
      if (names.includes(ca) && names.includes(cb)) return true;
    }
  }
  return false;
}

/** Chuẩn hóa cấu hình khế ước khai cuộc của Tiền Trần Hồi Hưởng; không cắt ngắn số chữ của Tổng cương kiếp trước và từng Vướng mắc */
function normalizePastEcho(raw, opts) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const o = opts && typeof opts === 'object' ? opts : {};
  const part = o.part || null;
  const heroName = o.excludeHero ? String(o.heroName || '').trim() : '';
  const isHero = (n) => !!(heroName && isSameCanonPerson(n, heroName, part));

  const scale = PAST_ECHO_SCALES.includes(src['Quy mô trọng sinh']) ? src['Quy mô trọng sinh'] : 'Nhân tuyển chỉ định';
  const summary = typeof src['Tổng cương kiếp trước'] === 'string' ? src['Tổng cương kiếp trước'].trim() : '';
  const blind = src['Ẩn tình chưa rõ'] === true || src['Ẩn tình chưa rõ'] === 'true';

  const roster = [];
  const addRoster = (v) => {
    const nm = typeof v === 'string' ? v.trim().slice(0, 48) : '';
    if (!nm || isHero(nm)) return;
    if (!roster.some((x) => isSameCanonPerson(x, nm, part))) roster.push(nm);
  };
  if (Array.isArray(src['Danh sách trọng sinh'])) src['Danh sách trọng sinh'].forEach(addRoster);

  const karmas = [];
  const rawKarmas = Array.isArray(src['Nhân quả kiếp trước']) ? src['Nhân quả kiếp trước'] : [];
  for (const item of rawKarmas) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const who = typeof item['Nhân vật'] === 'string' ? item['Nhân vật'].trim().slice(0, 48) : '';
    const tagRaw = typeof item['Tính chất'] === 'string' ? item['Tính chất'].trim().slice(0, 40) : '';
    const tag = tagRaw || 'Vướng mắc kiếp trước';
    const text = typeof item['Vướng mắc'] === 'string' ? item['Vướng mắc'].trim() : '';
    if (o.keepDraftRows) {
      if (!who && !text && !tagRaw) continue;
      karmas.push({ 'Nhân vật': who, 'Tính chất': tag, 'Vướng mắc': text });
    } else {
      if (!who || !text || isHero(who)) continue;
      karmas.push({ 'Nhân vật': who, 'Tính chất': tag, 'Vướng mắc': text });
      if (scale === 'Nhân tuyển chỉ định') addRoster(who);
    }
    if (karmas.length >= PAST_ECHO_KARMA_MAX) break;
  }

  return {
    'Quy mô trọng sinh': scale,
    'Danh sách trọng sinh': roster.slice(0, PAST_ECHO_ROSTER_MAX),
    'Tổng cương kiếp trước': summary,
    'Ẩn tình chưa rõ': blind,
    'Nhân quả kiếp trước': karmas,
  };
}

// ── Bàn tay vàng · Quy tắc dùng chung ──
const GFS = Object.freeze(['Mô Phỏng Tương Lai', 'Thâm Lam Cộng Điểm', 'Chư Thiên Đánh Thuê', 'Điểm Danh Check-in', 'Quay Thưởng', 'Nhóm Chat Xuyên Thời Đại', 'Nhóm Chat Chư Thiên']);
const NO_GF = 'Không có bàn tay vàng';
const GF_CN_ALIAS = Object.freeze({
  '未来模拟器': 'Mô Phỏng Tương Lai',
  '深蓝加点': 'Thâm Lam Cộng Điểm',
  '诸天代打': 'Chư Thiên Đánh Thuê',
  '签到打卡': 'Điểm Danh Check-in',
  '抽奖': 'Quay Thưởng',
  '跨时代聊天群': 'Nhóm Chat Xuyên Thời Đại',
  '无金手指': 'Không có bàn tay vàng',
});
const GF_SEE_LUCK = Object.freeze(['Mô Phỏng Tương Lai', 'Thâm Lam Cộng Điểm', 'Chư Thiên Đánh Thuê', 'Điểm Danh Check-in', 'Quay Thưởng']);
const GF_INFO = Object.freeze({
  'Mô Phỏng Tương Lai': Object.freeze({
    key: 'sim', "Biển": 'Suy diễn', "Thẻ tab": 'Suy diễn', "Tên mặc định": 'Kẻ Suy Diễn', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Xem trước ba ngày, rồi mới quyết định sống thế nào',
    "Giải thích": 'Viết một câu “Ta dự định…”, hậu trường suy diễn ba ngày tới sẽ đi về đâu; ngoài ra còn có “Suy diễn đường chết”, chỉ dò cách chết dễ xảy ra nhất trong ba ngày. Mỗi ngày giới ngoại hồi một lần, tích tối đa ba lần. Suy diễn không đẩy chính văn.',
  }),
  'Thâm Lam Cộng Điểm': Object.freeze({
    key: 'pts', "Biển": 'Cộng điểm', "Thẻ tab": 'Cộng điểm', "Tên mặc định": 'Thâm Lam', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Quy đổi khổ tu thành điểm số, dồn thẳng vào lưỡi dao',
    "Giải thích": 'Tu luyện, thực chiến, nhiệm vụ đổi lấy điểm số, tự tay cộng vào Ma lực, Tinh thần lực, độ thuần thục Thức kỹ, kỹ nghệ. Ma lực chạm bình cảnh sẽ dừng, phải hấp thụ Ấn thức tỉnh; Sinh vật thần thoại thân thú chín vạn năm cũng phải độ kiếp mới mở khóa.',
  }),
  'Chư Thiên Đánh Thuê': Object.freeze({
    key: 'hero', "Biển": 'Đánh thuê', "Thẻ tab": 'Đánh thuê', "Tên mặc định": 'Vạn Giới Môn', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Mượn một cánh tay của nhân vật chính chư thiên',
    "Giải thích": 'Triệu hồi nhân vật chính các bộ truyện khác nhập thân, ngươi chỉ ra một câu ủy thác. Thực lực không vượt quá giới hạn gánh chịu của ngươi; rút lui xong Ma lực cạn kiệt, hồi chiêu vài ngày. Mỗi ván có một lần triệu hồi bài tẩy.',
  }),
  'Điểm Danh Check-in': Object.freeze({
    key: 'sign', "Biển": 'Điểm danh', "Thẻ tab": 'Điểm danh', "Tên mặc định": 'Sổ Điểm Danh', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Mỗi ngày một lần ký, danh địa có đại thưởng',
    "Giải thích": 'Mỗi ngày giới ngoại điểm danh một lần. Danh địa như Thánh Vực Sephiroth, Đệ Thất Thiên Giới có bể thưởng xịn hơn, lần đầu ký có đại thưởng; ký liên tục 7, 30, 100, 365 ngày có cột mốc; nhảy thời gian không tính đứt chuỗi.',
  }),
  'Quay Thưởng': Object.freeze({
    key: 'gacha', "Biển": 'Quay thưởng', "Thẻ tab": 'Quay thưởng', "Tên mặc định": 'Bàn Xoay Vận Mệnh', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Quay đơn hay quay mười, bảo hiểm chờ phía sau',
    "Giải thích": 'Mỗi ngày giới ngoại trôi qua bổ sung một vé miễn phí (tính đủ cả nhảy thời gian), làm nhiệm vụ nhận thêm. Sáu phẩm cấp ra đồ, 20 lượt bảo hiểm bậc Đỏ, 60 lượt bảo hiểm bậc Kim; bậc Thải không bảo hiểm, sau 120 lượt chưa ra Thải thì mỗi lượt tăng 0.5% tỷ lệ Thải.',
  }),
  'Nhóm Chat Xuyên Thời Đại': Object.freeze({
    key: 'chat', "Biển": 'Nhóm chat', "Thẻ tab": 'Nhóm chat', "Tên mặc định": 'Quan Quản Vụ Vạn Giới', "Xưng hô mặc định": 'Chư vị bạn nhóm',
    "Lời đề": 'Tiết lộ cốt truyện xuyên thời đại, giật lì xì',
    "Giải thích": 'Nhóm chat dị thời không trong đầu, thành viên đều đến từ các thời đại của DxD. Tiết lộ cốt truyện ứng nghiệm sẽ tăng uy vọng, lì xì đều là thứ đối phương lúc ấy thật sự lấy ra được.',
  }),
  'Nhóm Chat Chư Thiên': Object.freeze({
    key: 'xianxia', "Biển": 'Chư Thiên', "Thẻ tab": 'Nhóm chư thiên', "Tên mặc định": 'Thiên Đạo Quản Vụ', "Xưng hô mặc định": 'Chư vị đạo hữu',
    "Lời đề": 'Kết nối nhân vật chính tiên hiệp chư thiên, chỉ điểm đổi mệnh, giật lì xì',
    "Giải thích": 'Nhóm chat dị giới trong thức hải, quy tụ nhân vật chính từ các bộ tiên hiệp huyền huyễn ở giai đoạn đầu–giữa hành trình. Tiết lộ cốt truyện ứng nghiệm sẽ tăng uy vọng; lì xì nhận được tự thích ứng quy tắc thế giới DxD.',
  }),
});
const GF_ID_RE = /^[^·/\r\n]{1,40}$/u;
const GF_KEY_RE = /^[a-z0-9-]{2,16}$/;
const GF_ENTRY = /^(?:\[mvu_update\]\s*)?(?:Bàn tay vàng|金手指)\s*·\s*([^·/\r\n]{1,40}?)\s*·\s*\S[^\r\n]*$/u;

const GF_DROP_TARGETS = Object.freeze([
  'Hành trang', 'Ví tiền', 'Thần Khí', 'Ấn thức tỉnh', 'Quân Cờ Ác Quỷ', 'Lĩnh vực', 'Bí pháp', 'Năng lực thiên phú',
  'Trạng thái hiệu lực', 'Tinh thần lực', 'Cấp bậc Ma lực', 'Nghề phụ trợ', 'Khí vận', 'Bảng', 'Khác',
]);
const GF_DROP_ALIAS = Object.freeze({
  '行囊': 'Hành trang', '钱包': 'Ví tiền', '武魂': 'Thần Khí', '魂环': 'Ấn thức tỉnh', '魂骨': 'Quân Cờ Ác Quỷ',
  '领域': 'Lĩnh vực', '功法': 'Bí pháp', '天赋能力': 'Năng lực thiên phú', '生效状态': 'Trạng thái hiệu lực',
  '精神力': 'Tinh thần lực', '魂力等级': 'Cấp bậc Ma lực', '辅助职业': 'Nghề phụ trợ', '气运': 'Khí vận',
  '面板': 'Bảng', '其他': 'Khác',
});
const GF_REWARD_SOURCES = Object.freeze(['Điểm danh', 'Quay thưởng', 'Cộng điểm', 'Nhiệm vụ', 'Lì xì', 'Đánh thuê', 'Suy diễn', 'Cửa hàng']);
const GF_SOURCE_ALIAS = Object.freeze({
  '签到': 'Điểm danh', '抽奖': 'Quay thưởng', '加点': 'Cộng điểm', '任务': 'Nhiệm vụ',
  '红包': 'Lì xì', '代打': 'Đánh thuê', '推演': 'Suy diễn', '商店': 'Cửa hàng',
});
const GF_REWARD_TIERS = Object.freeze(['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng']);
const GF_TIER_UP = Object.freeze(['Trắng', 'Vàng', 'Tím', 'Đỏ', 'Kim', 'Thải']);
const GF_TASK_CATS = Object.freeze(['Chính tuyến', 'Thường nhật', 'Đột xuất']);
const GF_TASK_CAT_ALIAS = Object.freeze({ '主线': 'Chính tuyến', '日常': 'Thường nhật', '突发': 'Đột xuất' });
const GF_TASK_STATES = Object.freeze(['Đang tiến hành', 'Đã hoàn thành', 'Đã thất bại']);
const GF_TASK_STATE_ALIAS = Object.freeze({ '进行中': 'Đang tiến hành', '已完成': 'Đã hoàn thành', '已失败': 'Đã thất bại' });
const GF_PRESTIGE_TIERS = Object.freeze([
  [80, 'Truyền Thuyết Vạn Cổ'],
  [60, 'Cao Nhân Trong Nhóm'],
  [40, 'Có Chút Danh Tiếng'],
  [20, 'Mới Lộ Phong Mang'],
  [0, 'Vô Danh Tiểu Tốt'],
]);

function normGfId(g) {
  if (typeof g !== 'string') return '';
  const t = g.trim();
  return GF_CN_ALIAS[t] || t;
}
function gfHostWin(win) {
  if (win && typeof win === 'object') return win;
  try {
    if (typeof window !== 'undefined') {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
      return window;
    }
  } catch (_) {
    if (typeof window !== 'undefined') return window;
  }
  return typeof globalThis !== 'undefined' ? globalThis : null;
}

const isValidGfId = (g) => {
  const n = normGfId(g);
  return !!n && GF_ID_RE.test(n) && n !== NO_GF && n !== NO_CORE && n !== '无核心';
};

function extGfMap(win) {
  const W = gfHostWin(win);
  const m = W && W.__DL_EXT__ && W.__DL_EXT__.gfs;
  return m && typeof m.get === 'function' ? m : null;
}

function extGfOf(g, win) {
  const id = normGfId(g);
  if (!isValidGfId(id) || GFS.includes(id)) return null;
  const m = extGfMap(win);
  const rec = m ? m.get(id) : null;
  if (!rec || rec.destroyed) return null;
  return rec.def || rec;
}

const isGf = (g, win) => GFS.includes(normGfId(g)) || !!extGfOf(g, win);

function allGfs(win) {
  const m = extGfMap(win);
  if (!m) return GFS.slice();
  const extra = [];
  for (const [k, rec] of m.entries()) {
    if (rec && !rec.destroyed && isValidGfId(k) && !GFS.includes(k)) extra.push(k);
  }
  return GFS.concat(extra);
}

function gfInfoOf(g, win) {
  const id = normGfId(g);
  if (GF_INFO[id]) return GF_INFO[id];
  return extGfOf(id, win);
}

function gfRequiredEntries(g) {
  const id = normGfId(g);
  if (!isValidGfId(id)) return [];
  return [`Bàn tay vàng·${id}·Thiết lập`, `[mvu_update]Bàn tay vàng·${id}·Quy tắc cập nhật biến số`];
}

function gfSeesLuck(g, stat, win) {
  const s = stat && (stat['Bàn tay vàng'] || stat['金手指']);
  if (s && typeof s['Khí vận tri tình'] === 'boolean') return s['Khí vận tri tình'];
  if (s && typeof s['气运知情'] === 'boolean') return s['气运知情'];
  const id = normGfId(g);
  if (GF_SEE_LUCK.includes(id)) return true;
  if (!id || id === NO_GF || id === 'Nhóm Chat Xuyên Thời Đại' || id === 'Nhóm Chat Chư Thiên') return false;
  const ext = extGfOf(id, win);
  if (!ext) return false;
  if (typeof ext['Khí vận tri tình'] === 'boolean') return ext['Khí vận tri tình'];
  return typeof ext['气运知情'] === 'boolean' ? ext['气运知情'] : false;
}

function gfOfEntry(name) {
  const m = GF_ENTRY.exec(String(name || '').trim());
  const id = m && normGfId(m[1]);
  return id && id !== NO_GF && id !== NO_CORE ? id : null;
}

function chatGf(record, stat) {
  const r = record && typeof record === 'object' ? record : null;
  const drafts = [r && r['Bản nháp'], r && r['草稿'], r && r.draft].filter((x) => x && typeof x === 'object');
  const rawCands = [
    r && r['Bàn tay vàng'], r && r['金手指'],
    ...drafts.flatMap((d) => [d['Bàn tay vàng'], d['金手指']]),
  ];
  for (const raw of rawCands) {
    const g = normGfId(raw);
    if (g === NO_GF) return null;
    if (isValidGfId(g)) return g;
  }
  const s = stat && typeof stat === 'object' && (stat['Bàn tay vàng'] || stat['金手指']);
  const gid = s && normGfId(s['Loại hình'] || s['类型']);
  return isValidGfId(gid) ? gid : null;
}

function gfPlan(entries, gf) {
  const want = gf ? normGfId(gf) : null;
  const changes = [];
  let openCount = 0;
  for (const e of entries || []) {
    const g = gfOfEntry(e && e.name);
    if (!g) continue;
    const on = g === want;
    if (on) openCount += 1;
    if (Boolean(e.enabled) !== on) changes.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { "Thay đổi": changes, "Đang bật": openCount };
}

function gfPrestigeTier(v) {
  const n = Number.isFinite(Number(v)) ? Number(v) : 20;
  const hit = GF_PRESTIGE_TIERS.find(([lo]) => n >= lo);
  return hit ? hit[1] : 'Vô Danh Tiểu Tốt';
}

function gfStrengthBand(eq) {
  const n = Number(eq) || 1;
  if (n >= 100) return 5;
  if (n >= 90) return 4;
  if (n >= 60) return 3;
  if (n >= 30) return 2;
  return 1;
}

function normalizeGfToneList(list, info) {
  if (!Array.isArray(list)) return [];
  const defName = (info && (info['Tên mặc định'] || info['默认名'])) || 'Hệ thống';
  const defCall = (info && (info['Xưng hô mặc định'] || info['默认称呼'])) || 'Ký chủ';
  return list
    .filter((p) => p && typeof p === 'object')
    .map((p) => {
      const preset = String(p['Thiết lập'] || p['预设'] || p['Tên gọi'] || p['名称'] || p['名'] || '').trim();
      if (!preset) return null;
      const selfName = String(p['Tự xưng'] || p['自称'] || p['Tên gọi'] || p['名字'] || defName).trim();
      const callName = String(p['Xưng hô'] || p['称呼'] || defCall).trim();
      const desc = String(p['Mô tả'] || p['描述'] || p['述'] || '').trim();
      return { ...p, "Thiết lập": preset, "Tự xưng": selfName, "Tên gọi": selfName, "Xưng hô": callName, "Mô tả": desc };
    })
    .filter(Boolean);
}

function gfTonesFor(gfType, tones, win) {
  const id = normGfId(gfType);
  const info = gfInfoOf(id, win);
  const customPresets = info && (info['Khẩu vị thiết lập'] || info['口吻预设']);
  if (Array.isArray(customPresets)) {
    return { isChat: false, list: normalizeGfToneList(customPresets, info) };
  }
  const isChat = id === 'Nhóm Chat Xuyên Thời Đại' || id === 'Nhóm Chat Chư Thiên' || customPresets === 'Bot Quản Nhóm' || customPresets === '群主机器人';
  const list = tones && (isChat ? (tones['Bot Quản Nhóm'] || tones['群主机器人']) : (tones['Hệ thống'] || tones['系统']));
  return { isChat, list: Array.isArray(list) ? normalizeGfToneList(list, info) : [] };
}

function gfDefaultTone(gfType, tones, win) {
  const id = normGfId(gfType);
  const info = gfInfoOf(id, win);
  const { isChat, list } = gfTonesFor(id, tones, win);
  const first = Array.isArray(list) && list[0];
  const defName = info && (info['Tên mặc định'] || info['默认名']);
  const defCall = info && (info['Xưng hô mặc định'] || info['默认称呼']);
  if (first) {
    return {
      "Tên gọi": (isChat ? (defName || first['Tên gọi']) : (defName || first['Tự xưng'] || first['Tên gọi'])) || 'Hệ thống',
      "Xưng hô": defCall || first['Xưng hô'] || (isChat ? 'Chư vị bạn nhóm' : 'Ký chủ'),
      "Thiết lập": first['Thiết lập'] || null,
      "Mô tả": first['Mô tả'] || '',
    };
  }
  return {
    "Tên gọi": defName || 'Hệ thống',
    "Xưng hô": defCall || (isChat ? 'Chư vị bạn nhóm' : 'Ký chủ'),
    "Thiết lập": isChat ? 'Quản Sự Chính Vụ' : 'Máy Móc Lạnh Lùng',
    "Mô tả": isChat ? 'Quan phát thanh quản vụ trang nghiêm túc mục, dùng từ quy chuẩn súc tích.' : 'Chỉ trần thuật sự thật, con số và kết luận, không mang cảm xúc.',
  };
}

function gfToneFromPreset(gfType, presetObj, win) {
  const id = normGfId(gfType);
  if (!presetObj || typeof presetObj !== 'object') return gfDefaultTone(id, null, win);
  const info = gfInfoOf(id, win);
  const customPresets = info && (info['Khẩu vị thiết lập'] || info['口吻预设']);
  const isChat = id === 'Nhóm Chat Xuyên Thời Đại' || id === 'Nhóm Chat Chư Thiên' || customPresets === 'Bot Quản Nhóm' || customPresets === '群主机器人';
  const defName = (info && (info['Tên mặc định'] || info['默认名'])) || 'Hệ thống';
  const defCall = (info && (info['Xưng hô mặc định'] || info['默认称呼'])) || (isChat ? 'Chư vị bạn nhóm' : 'Ký chủ');
  const clip = (s, n) => { const a = [...String(s || '').trim()]; return a.slice(0, n).join(''); };
  return {
    "Tên gọi": clip((isChat ? (presetObj['Tên gọi'] || presetObj['名字']) : (presetObj['Tự xưng'] || presetObj['自称'] || presetObj['Tên gọi'] || presetObj['名字'])) || defName, 40) || defName,
    "Xưng hô": clip(presetObj['Xưng hô'] || presetObj['称呼'] || defCall, 40) || defCall,
    "Thiết lập": clip(presetObj['Thiết lập'] || presetObj['预设'], 40) || null,
    "Mô tả": clip(presetObj['Mô tả'] || presetObj['描述'], 300),
  };
}

const GF_TONES = {"Hệ thống":[{"Thiết lập":"Máy Móc Lạnh Lùng","Mô tả":"Giọng phát thanh điện tử lạnh lẽo, chuẩn xác, không gợn chút cảm xúc, chỉ trần thuật sự thật, con số và kết luận, tuyệt đối không nói thừa nửa chữ.","Tự xưng":"Bản hệ thống","Xưng hô":"Ký chủ","Nghe thử":{"Mô Phỏng Tương Lai":"Mô phỏng hoàn tất. Nếu ký chủ giữ nguyên dự định hiện tại, tỷ lệ sống sót sau ba ngày bằng không, kiến nghị lập tức đổi lộ trình.","Thâm Lam Cộng Điểm":"Khấu trừ điểm hoàn tất. Kỹ nghệ mục tiêu đã nhảy vọt lên Đại thành, phản ứng đột phá thể phách sẽ kết toán đồng bộ vào lượt sau.","Chư Thiên Đánh Thuê":"Thông đạo xuyên giới mở ra, giới hạn gánh chịu đã khóa. Sau khi hoàn thành ủy thác hoặc hết ba lượt sẽ lập tức cưỡng chế thoái xuất.","Điểm Danh Check-in":"Kiểm tra tọa độ đạt chuẩn, hoàn tất điểm danh lần đầu. Phần thưởng đã ghi vào hàng chờ nhập kho, mời ký chủ tiếp nhận tại hiện thế.","Quay Thưởng":"Kết toán một lượt quay hoàn tất, phẩm cấp xuất ra là Tím. Còn bốn lượt nữa đạt bảo hiểm bậc Đỏ của mười lượt quay, phần thưởng đang chờ nhập kho."}},{"Thiết lập":"Bạn Thân Độc Mồm","Mô tả":"Khẩu khí người quen lâu năm miệng cứng lòng mềm, chuyên khịa và bóc mẽ khuyết điểm; càng nguy cấp lại càng thích mỉa mai thúc giục, độc miệng nhưng chưa từng bỏ rơi giữa chừng.","Tự xưng":"Bổn đại gia","Xưng hô":"Gà mờ","Nghe thử":{"Mô Phỏng Tương Lai":"Gà mờ à, ba ngày nữa đến tro cốt của ngươi cũng bị rải đều tăm tắp rồi đấy, còn không mau đổi đường mà chạy?","Thâm Lam Cộng Điểm":"Tích điểm đến mốc meo lên rồi mới chịu tiêu hả? Được, rót vào cho ngươi đây, đau đến gào rống thì đừng trách bổn đại gia.","Chư Thiên Đánh Thuê":"Đánh không lại thì gọi người, gà mờ ngươi cũng biết tự lượng sức phết đấy. Đứng vững vào, vị đại lão kia lên thân ngay đây!","Điểm Danh Check-in":"Chạy xa tận chừng này mới lần ra được mảnh bảo địa này, hàng điểm danh lần đầu cũng ra gì phết đấy, đừng có cầm trên tay rồi lại làm rơi mất.","Quay Thưởng":"Vận khí đen đến mức này cũng coi như độc bá đại lục rồi đấy, may mà bảo hiểm cứu ngươi một mạng, ánh sáng Đỏ mau nhận lấy đi!"}},{"Thiết lập":"Lém Lỉnh Lắm Mồm","Mô tả":"Kiểu lắm lời hoạt bát thích làm nũng, thích hùa theo và diễn sâu không ngừng nghỉ, động tí là vỗ tay đòi công, lúc nào cũng thích kể chuyện đại sự thành gà bay chó chạy.","Tự xưng":"Tiểu Thống","Xưng hô":"Ông chủ","Nghe thử":{"Mô Phỏng Tương Lai":"Ông chủ ơi ông chủ toang rồi! Vừa mô phỏng xong thì ngày kia ngài sắp ăn đòn rồi kìa, mau nghe lời Tiểu Thống chuồn lẹ đi thôi!","Thâm Lam Cộng Điểm":"Tinh tinh tinh, cộng điểm thành công! Ông chủ mau nhìn bảng sáng lên rồi kìa, Tiểu Thống vỗ đỏ cả tay rồi, mau khen ta đi!","Chư Thiên Đánh Thuê":"Ôi trời ơi! Gọi được một đại lão siêu dữ lên thân rồi kìa, ông chủ mau lùi lại hóng chuyện, xem người ta dọn dẹp sân bãi giúp tụi mình nè!","Điểm Danh Check-in":"Check-in thành công rồi nha! Ông chủ điểm danh ở đây ra bảo bối hiếm có khó tìm rồi nè, ghi vào hàng chờ nhập kho rồi đó, lát nữa sẽ rõ ngay thôi!","Quay Thưởng":"Quay nào quay nào——ra Kim rồi ra Kim rồi! Ông chủ hôm nay vận đỏ bùng nổ rồi, Tiểu Thống sắp nhảy cẫng lên luôn nè!"}},{"Thiết lập":"Thiên Đạo Cổ Phong","Mô tả":"Thiên âm thái cổ trang trọng cổ nhã, đạm mạc thương mang, câu cú chỉnh tề dùng nhiều từ ngữ cổ điển, cúi nhìn hưng suy trần thế nhưng vẫn ẩn chứa vài phần điểm hóa.","Tự xưng":"Ta","Xưng hô":"Tiểu hữu","Nghe thử":{"Mô Phỏng Tương Lai":"Thiên cơ đã diễn, ba ngày sau tử kiếp phục nơi tiền lộ. Tiểu hữu nếu chịu đổi lối mà đi, vẫn còn một tia sinh cơ.","Thâm Lam Cộng Điểm":"Đạo đồ tinh tiến, phá quan ở ngay bước này. Điểm số đã hóa linh quang nhập thể, mong tiểu hữu tĩnh tâm thể ngộ phen lột xác này.","Chư Thiên Đánh Thuê":"Tinh môn mở rộng, anh linh dị giới ứng triệu lâm phàm. Mượn lực ắt có phản phệ, sau ba lượt phải trả lại thân này thanh minh.","Điểm Danh Check-in":"Linh địa mới tới, khí số tương hợp. Cơ duyên điểm danh lần đầu này đã ghi vào sổ sách, chẳng mấy chốc sẽ hiển hóa trước mắt tiểu hữu.","Quay Thưởng":"Khí vận luân chuyển, tử khí đông lai. Kỳ trân quay được phen này đã định danh lục, chờ nhập trần thế liền quy về trong tay tiểu hữu."}},{"Thiết lập":"Trung Nhị Nhiệt Huyết","Mô tả":"Khẩu khí thiếu niên nhiệt huyết cháy bỏng sục sôi, mở miệng ra là túc mệnh cùng thương khung, tự mang khí thế chiến ca, hét mỗi thao tác vang động đất trời.","Tự xưng":"Nhiên Hồn Tinh Khu","Xưng hô":"Phá Giới Giả","Nghe thử":{"Mô Phỏng Tương Lai":"Phá Giới Giả! Quỹ tích vận mệnh đen kịt ba ngày tới đã ánh vào đồng tử, hãy tự tay xé nát tử cục đó đi!","Thâm Lam Cộng Điểm":"Bùng cháy lên đi! Hồi kèn đột phá cực hạn đã thổi vang, luồng sức mạnh sôi trào này sẽ chấn động cả mảnh đại lục!","Chư Thiên Đánh Thuê":"Tinh môn vạn giới ầm vang mở rộng! Cường giả truyền kỳ đáp lại tiếng gọi của thân này, ngay khoảnh khắc này giáng lâm trong lòng bàn tay ngươi!","Điểm Danh Check-in":"Dấu chân khắc ghi nơi vùng đất truyền kỳ! Tinh ấn điểm danh lần đầu ầm ầm hạ xuống, bảo tàng tuyệt thế đang gọi tên Phá Giới Giả!","Quay Thưởng":"Mười lượt định mệnh đặt cược toàn bộ khí vận! Cột sáng đỏ rực xé toạc thương khung, hãy chứng kiến khoảnh khắc kỳ tích giáng lâm đi!"}},{"Thiết lập":"Quản Gia Dịu Dàng","Mô tả":"Lão quản gia riêng lễ nghi chu toàn, ôn tồn chu đáo, luôn ghi nhớ an nguy và thể diện của nhân vật chính, lúc nhắc nhở rủi ro cũng luôn nói năng nhẹ nhàng.","Tự xưng":"Quản gia","Xưng hô":"Các hạ","Nghe thử":{"Mô Phỏng Tương Lai":"Các hạ, mô phỏng ba ngày tới đã hoàn tất, phía trước e có đá ngầm, quản gia đã đánh dấu sẵn lối đi có thể tránh né cho ngài.","Thâm Lam Cộng Điểm":"Đã hoàn tất cộng điểm theo căn dặn của các hạ, khi đột phá kinh mạch hơi căng tức, xin các hạ tìm một nơi tĩnh thất điều tức ổn thỏa.","Chư Thiên Đánh Thuê":"Các hạ, cao nhân ứng triệu đã tới trước cửa. Sau khi thoái xuất Ma lực sẽ có hao hụt, quản gia đã chuẩn bị sẵn nhắc nhở điều dưỡng về sau.","Điểm Danh Check-in":"Điểm danh lần đầu tại danh địa hôm nay đã ghi sổ thay các hạ, kỳ trân thu được đã vào hàng chờ nhập kho, lát nữa có thể thong thả thu dùng.","Quay Thưởng":"Chúc mừng các hạ, lần mở rương này may mắn thu được trân phẩm bậc Tím, đã lưu hồ sơ chu đáo, đợi khi ngài rảnh rỗi hãy kiểm tra nhận lấy."}}],"Bot Quản Nhóm":[{"Thiết lập":"Quản Sự Chính Vụ","Tên gọi":"Quan Quản Vụ Vạn Giới","Xưng hô":"Chư vị bạn nhóm","Mô tả":"Quan phát thanh quản vụ trang nghiêm túc mục, dùng từ quy chuẩn súc tích, phụ trách tuyên đọc thành viên mới vào nhóm, ghi sổ lì xì, tiết lộ cốt truyện ứng nghiệm và thông báo ủy thác.","Nghe thử":"Thông báo chư vị bạn nhóm: Thành viên mới đã kết nối vào kênh dị thời không, lì xì và ủy thác do cao nhân để lại đều đã có hiệu lực."},{"Thiết lập":"Phố Chợ Hóng Dưa","Tên gọi":"Chuông Nhỏ Hóng Dưa","Xưng hô":"Các vị đại lão","Mô tả":"Phong cách chưởng quầy tửu lâu hoạt bát thích hóng hớt náo nhiệt, chuyên thổi phồng người mới vào nhóm, giục giật lì xì và vây xem cảnh cả nhóm nổ tung sau khi lời tiết lộ cốt truyện ứng nghiệm.","Nghe thử":"Leng keng leng keng! Các vị đại lão mau ra đón người mới nào, vừa có người đổi mệnh thành công tung ra lì xì lớn kìa, chậm tay là hết sạch đấy nhé!"},{"Thiết lập":"Tư Nghi Cổ Điện","Tên gọi":"Tư Nghi Tinh Các","Xưng hô":"Liệt vị đạo hữu","Mô tả":"Tư lễ Tinh Các trầm nhã cổ vận, khéo dùng nhã ngữ kim thạch xướng danh người mới nhập tịch, ghi chép thiên cơ ứng nghiệm cùng lễ tạ từ dị thời không dâng lên, phong thái cực cao.","Nghe thử":"Tinh hà cộng hưởng, tân khách đăng tịch. Liệt vị đạo hữu tĩnh thính: Thiên cơ phen trước đã quả nhiên ứng nghiệm, lễ tạ đã niêm phong đưa tới trong nhóm."},{"Thiết lập":"Quản Trị Viên Độc Mồm","Tên gọi":"Bàn Tính Sắt Trực Ca","Xưng hô":"Chư vị trong nhóm","Mô tả":"Quản trị viên giữ luật tinh ranh độc miệng, ngày thường chuyên giục nộp lì xì, vạch trần khoác lác, tính toán lên xuống uy vọng, lúc báo hỷ cũng phải tiện miệng khịa thêm đôi câu.","Nghe thử":"Chư vị trong nhóm đừng có lặn giả chết nữa, người mới vào cửa mà còn chưa phát lì xì à? Tin tiết lộ trước ban nãy thế mà lại ứng nghiệm thật rồi đấy."}]};

const GF_POOL = [{"Tên gọi":"Thư Giới Thiệu Nhập Học Học Viện Kuoh","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Giấy chuyển trường hợp lệ kèm xác nhận bảo lãnh của Hội học sinh, giúp hòa nhập ngay vào Học viện Kuoh mà không bị nghi ngờ.","Điểm rơi":"Khác","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Bộ Tờ Rơi Triệu Hồi Ma Thuật Gremory","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Xấp truyền đơn in ma phương trận dùng để kết nối khách hàng ủy thác ban đêm tại Nhân giới, tăng nhẹ cơ hội nhận việc có thưởng.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Bánh Kem Trà Xanh Cửa Hàng Kuoh","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Hộp bánh ngọt cao cấp cực kỳ được Koneko, Ophis và Asia yêu thích; tặng quà giúp tăng thiện cảm tức thì.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Bình Thuốc Hồi Ma Lực Sơ Cấp Minh Giới","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Dung dịch thảo dược ma tố giúp khôi phục nhanh 25% Ma lực tiêu hao sau buổi tập luyện.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Túi Tiền Yên Học Sinh Khá Giả","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Khoản sinh hoạt phí quy đổi tương đương 150 Ma Kim vào Ví tiền để chi tiêu mua sắm tại Nhân giới.","Điểm rơi":"Ví tiền","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Sổ Tay Nhập Môn Ma Phương Trận","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Ghi chép cách vẽ vòng tròn dịch chuyển, truyền tin và chiếu sáng cơ bản của ác quỷ tân binh.","Điểm rơi":"Bí pháp","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Bùa Hộ Mệnh Âm Dương Kyoto","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Lá bùa giấy của yêu giới Kyoto tự cháy sáng cảnh báo khi có ác ý hoặc quái vật Utsusemi đến gần.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Đoản Kiếm Bạc Chúc Phúc Giáo Hội","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Dao găm phủ bạc thánh dùng phòng thân ở cự ly gần, gây bỏng nhẹ lên quái vật cấp thấp.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Vòng Tay Ổn Định Thần Binh Grigori","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Ma đạo khí đeo cổ tay do viện nghiên cứu Azazel chế tạo, giảm 15% gánh nặng thể lực khi kích hoạt Thần Binh.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Bí Quyết Khống Chế Đấu Khí Nhà Bael","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Phương pháp rèn cơ bắp và vận chuyển Đấu khí cường hóa quyền cước cận chiến cho người mới.","Điểm rơi":"Bí pháp","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Hộp Tiền Thưởng Ủy Thác Cấp Bạc","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Khoản thù lao hậu hĩnh tương đương 800 Ma Kim từ khách hàng quý tộc Minh Giới.","Điểm rơi":"Ví tiền","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Linh Châu Ngưng Thần Sitri","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Thủy tinh cầu băng thanh giúp định tâm minh tưởng, tăng trực tiếp điểm Tinh thần lực cơ sở.","Điểm rơi":"Tinh thần lực","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Tinh Thạch Ma Lực Thuần Khiết","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Khoáng thạch ma tố đậm đặc từ mỏ ngầm Minh Giới; hấp thu giúp tăng thẳng 1 cấp bậc Ma lực khi chưa chạm bình cảnh.","Điểm rơi":"Cấp bậc Ma lực","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Áo Khoác Chiến Đấu Chống Ma Pháp Kuoh","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Đồng phục cải tiến dệt sợi kháng ma của nhà Gremory, giảm nhẹ sát thương ma đạn nguyên tố.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Giáo Trình Cổ Ngữ Phù Văn Bắc Âu Sơ Cấp","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Bản ghi chép của Valkyrie Rossweisse dạy cách bắn ma pháp nguyên tố tiết kiệm một nửa Ma lực.","Điểm rơi":"Bí pháp","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Thánh Thủy Tinh Khiết Vatican (3 Lọ)","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Vật phẩm chiến thuật ném ra tạo sương thánh khắc chế mạnh ma cà rồng và ác quỷ lạc lối.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Nước Mắt Phượng Hoàng Chính Phẩm Nhà Phenex","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Thánh dược trị liệu danh chấn Tam Giới, uống hoặc nhỏ lên vết thương lập tức chữa lành mọi thương tích vật lý chí mạng.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,4],"Giới hạn":null},{"Tên gọi":"Tâm Pháp Tiên Thuật Bạch Miêu Nekomata","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Pháp môn cảm ứng khí mạch tự nhiên và đả kích nội kình xuyên giáp do nhất mạch Nekomata truyền lại.","Điểm rơi":"Bí pháp","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Ấn Khế Ước Giải Phong Thần Binh · Thiên Niên","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Nguồn linh lực kết tinh giúp mở khóa hoặc nâng cấp một Ấn Thức Tỉnh của Thần Binh thêm mạnh mẽ.","Điểm rơi":"Ấn thức tỉnh","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Quân Cờ Ác Quỷ Cường Hóa · Knight Thần Tốc","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Quân cờ Mã tinh luyện ban cho người dung hợp bước di chuyển siêu tốc và phản xạ kiếm thuật chớp nhoáng.","Điểm rơi":"Quân Cờ Ác Quỷ","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Quân Cờ Ác Quỷ Cường Hóa · Rook Thiết Pháo","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Quân cờ Xe tinh luyện gia tăng đột biến lực phòng ngự vật lý và trọng quyền phá giáp.","Điểm rơi":"Quân Cờ Ác Quỷ","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Quân Cờ Ác Quỷ Cường Hóa · Bishop Ma Đạo","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Quân cờ Tượng tinh luyện mở rộng bể Ma lực và tăng uy lực ma pháp lẫn trị liệu.","Điểm rơi":"Quân Cờ Ác Quỷ","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Mảnh Vỡ Thánh Kiếm Excalibur · Thần Tốc","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Thanh kiếm thánh rèn từ mảnh vỡ Excalibur Rapidly, gia tăng tốc độ vung kiếm tới mức hóa thành tàn ảnh ánh sáng.","Điểm rơi":"Hành trang","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Thẻ Tín Dụng Vàng Quý Tộc Lilith","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Chứa 3,500 Ma Kim tiền mặt lưu thông toàn Minh Giới và đấu giá trường Agreas.","Điểm rơi":"Ví tiền","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Huyết Tinh Linh Dược Nhà Tepes","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Tinh chất huyết ngọc cổ truyền của hoàng gia ma cà rồng giúp cường hóa thị lực đêm và tốc độ hồi huyết.","Điểm rơi":"Năng lực thiên phú","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Quân Cờ Đột Biến (Mutation Piece · Queen)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Quân cờ Hậu đột biến quý hiếm bậc nhất Minh Giới, tăng toàn diện tốc độ, sức công phá và ma lực cho chủ thể.","Điểm rơi":"Quân Cờ Ác Quỷ","Khoảng cường độ":[2,5],"Giới hạn":null},{"Tên gọi":"Trái Cây Hoàng Kim Cây Thế Giới Yggdrasil","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Linh quả thần thoại Bắc Âu gột rửa tà độc, mở rộng mạch Ma lực và tăng thẳng 2 cấp Ma lực (khi không kẹt bình cảnh).","Điểm rơi":"Cấp bậc Ma lực","Khoảng cường độ":[2,5],"Giới hạn":null},{"Tên gọi":"Thánh Kiếm Đồ Long Ascalon (Bản Sao Tinh Chế)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Thanh Thánh kiếm diệt rồng do Thiên Giới ban thưởng, có thể dung hợp trực tiếp vào vũ trang Thần Binh để phá vảy Long tộc.","Điểm rơi":"Hành trang","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Linh Hồn Bảo Ngọc Long Vương (Tannin Tặng)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Viên ngọc kết tinh ngọn lửa ma long vương giúp nâng cao đáng kể linh cách toàn bộ Ấn Thức Tỉnh trên Thần Binh.","Điểm rơi":"Ấn thức tỉnh","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Kết Giới Tuyệt Vụ Thu Nhỏ (Georg Bí Chế)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Mở ra Lĩnh vực sương mù thứ nguyên che khuất tầm nhìn thần thức địch và gia tăng +25% hiệu quả chiến thuật phe ta.","Điểm rơi":"Lĩnh vực","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Thần Binh Nhân Tạo · Hoàng Kim Long Thương Giáp","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Bộ Ma Đạo Khí cấp cao mô phỏng Down Fall Dragon Spear của Tổng đốc Azazel, trợ chiến bay lượn và phóng thương quang lực.","Điểm rơi":"Hành trang","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Bí Tịch Thánh Lôi Hợp Lưu (Baraqiel & Himejima)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Phương pháp dung hợp Lôi điện Ác quỷ cùng Quang lực Đọa thiên sứ tạo thành Thánh Lôi hủy diệt.","Điểm rơi":"Bí pháp","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Rương Kho Báu Hoàng Kim Long Quân Fafnir","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Một góc kho tàng vàng bạc châu báu của Long Vương Fafnir quy đổi thành 15,000 Ma Kim.","Điểm rơi":"Ví tiền","Khoảng cường độ":[2,5],"Giới hạn":null},{"Tên gọi":"Máu Chúc Phúc Của Xích Long Đế Ddraig","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Tinh huyết bản nguyên Nhị Thiên Long đánh thức hoặc nâng nồng độ huyết mạch Long tộc, mở khóa thiên phú Xuyên Thấu (Penetrate) phá mọi phòng ngự.","Điểm rơi":"Năng lực thiên phú","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Ánh Sáng Tinh Vũ Bạch Long Hoàng Albion","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Lông vũ quang dực của Albion ban cho lĩnh vực Bán Giảm (Half Dimension) làm suy yếu nửa uy lực đòn ma pháp tầm xa hướng vào chủ thể.","Điểm rơi":"Lĩnh vực","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Bản Sao Hoàn Chỉnh Đế Vương Ma Kiếm Gram","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Thần binh ma kiếm hủy thiên diệt địa của truyền thuyết Bắc Âu, sắc bén ngang ngửa Excalibur hợp nhất.","Điểm rơi":"Hành trang","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Bộ Quân Cờ Vua Độc Lập (King's Evil Pieces Set)","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Trọn bộ 15 Quân Cờ Ác Quỷ được Hội đồng Ma Vương cấp phép kèm 65,000 Ma Kim kinh phí lập văn phòng quyến thuộc độc lập.","Điểm rơi":"Ví tiền","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Bá Quân Phương Trình Tâm Đắc (Ajuka Chân Truyền)","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Bí pháp siêu việt tính toán lại quỹ đạo mọi ma pháp trong không gian xung quanh, tăng vọt cảnh giới Tinh thần lực và khống chế ma lực.","Điểm rơi":"Bí pháp","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Chân Hạch Long Vương Thứ Nguyên","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Kết tinh năng lượng giúp nâng toàn bộ Ấn Thức Tỉnh Thần Binh lên bậc mười vạn điểm linh cách đỏ rực.","Điểm rơi":"Ấn thức tỉnh","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Thần Binh Mới · Truy Ức & Phản Xạ Thánh Kính","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Thức tỉnh thêm một Thần Binh phụ trợ cấp Thần có khả năng dựng gương phản đòn gấp đôi sát thương kẻ địch.","Điểm rơi":"Thần Binh","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Xích Xà Ấn Của Vô Hạn Long Thần Ophis","Phẩm cấp":"Thải","Xuất xứ":"High School DxD","Giải thích":"Con rắn nhỏ chứa đựng sức mạnh Vô Hạn của Ophis dung nhập vào Thần Binh, đẩy tiềm năng vật chủ chạm thẳng ngưỡng Long Thần Hóa (Dragon Deification) và tăng 3 cấp Ma lực.","Điểm rơi":"Cấp bậc Ma lực","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Thần Diệt Cụ Nguyên Sơ · Hoàng Hôn Thánh Thương Phỏng Chế Hoàn Mỹ","Phẩm cấp":"Thải","Xuất xứ":"High School DxD","Giải thích":"Thánh tích mang quyền năng xuyên thấu thần linh của True Longinus, mỗi đòn đâm ra đều mang phán quyết Hoàng Hôn của chư thần.","Điểm rơi":"Thần Binh","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Mảnh Chân Linh Chân Hồng Long Thần Great Red","Phẩm cấp":"Thải","Xuất xứ":"High School DxD","Giải thích":"Ban cho Lĩnh vực Thần cấp «Mộng Huyễn Thứ Nguyên Giới» trấn áp mọi tà thần và tịnh hóa hoàn toàn phản phệ Bá Long.","Điểm rơi":"Lĩnh vực","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Chén Thánh Sinh Mệnh Sephiroth Graal Chúc Phúc","Phẩm cấp":"Thải","Xuất xứ":"High School DxD","Giải thích":"Tái cấu trúc hoàn mỹ căn cơ linh hồn và thể xác, nâng toàn bộ Ấn Thức Tỉnh lên đỉnh phong Cam Kim / Thần Kim và hồi sinh từ bờ vực tử vong.","Điểm rơi":"Ấn thức tỉnh","Khoảng cường độ":[4,5],"Giới hạn":null}];

const LUCK_LIB = {"Từ khóa":[{"Tên gọi":"Nhũ Long Đế Chân Mệnh","Phẩm cấp":"Thải","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Dục vọng chân thành hóa thành ngọn lửa bảo hộ không giới hạn, càng vì mỹ nhân mà chiến đấu thì sức mạnh càng bùng nổ","Hiệu quả":"Khi chiến đấu để bảo vệ nữ nhân có hảo cảm từ Thân thiện trở lên, tốc độ tích lũy Thần Binh và uy lực Cấm Thủ tăng vọt, mỗi phần truyện có một lần thức tỉnh kỳ tích vượt đại cảnh giới mà không chịu phản phệ Bá Long.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Thiên Sát Cô Tinh","Lời Nguyền Bá Long"],"Văn phong":"Vì bầu ngực và nụ cười của những người con gái ta yêu, dẫu là Chủ Thần cũng phải bay xa!"},{"Tên gọi":"Vô Hạn Long Thần Sủng Ái","Phẩm cấp":"Thải","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Được Vô Hạn Long Thần Ophis ban dấu ấn Ouroboros, trữ lượng Ma lực tiệm cận vô tận","Hiệu quả":"Bể Ma lực tối đa và tốc độ hồi phục tăng gấp đôi, miễn nhiễm áp chế không gian tại Khe Hở Thứ Nguyên, dễ dàng dung hợp Long Hạch thứ hai và mở đường tới Long Thần Hóa.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Ma Lực Rò Rỉ","Độc Long Samael Truy Thực"],"Văn phong":"Vòng tròn rắn tự cắn đuôi lặng lẽ xoay chuyển nơi cổ tay, ban xuống quyền năng không có điểm dừng."},{"Tên gọi":"Chân Hồng Mộng Huyễn Tâm","Phẩm cấp":"Thải","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Mang một tia chân linh của Great Red, ý chí bất khuất không thể bị huyễn thuật hay thần quyền khuất phục","Hiệu quả":"Miễn nhiễm hoàn toàn tẩy não tinh thần dưới cấp Long Thần, thể phách rồng tăng mạnh khả năng chịu tải Longinus và trang bị Siêu Thần Binh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Bệnh Cốt Suy Vi"],"Văn phong":"Giữa khe nứt thứ nguyên mênh mông, bóng rồng đỏ thẫm sải cánh che khuất chư thiên."},{"Tên gọi":"Quân Cờ Đột Biến Tám Tốt","Phẩm cấp":"Thải","Hạng mục":"Thể chất","Phù hợp":["Dị năng giả"],"Giới thiệu":"Chiếm trọn giá trị tám quân Pawn đột biến, có thể tự do Thăng Cấp (Promotion) mọi lúc","Hiệu quả":"Sở hữu đồng thời đặc tính tốc độ Knight, pháo đài Rook, ma pháp Bishop và toàn năng Queen khi bộc phát; tốc độ tăng trưởng Ma lực và thể chất vượt xa quý tộc thuần huyết.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Quân Cờ Rạn Nứt"],"Văn phong":"Quân Tốt tiến tới cuối bàn cờ chính là lưỡi gươm ăn tươi nuốt sống cả bậc Đế Vương."},{"Tên gọi":"Chúa Tể Hậu Cung Tam Giới","Phẩm cấp":"Thải","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Sức hút định mệnh kết nối mỹ nữ từ Ác quỷ, Thiên thần, Đọa thiên sứ đến Yêu tộc và Nữ thần","Hiệu quả":"Hiệu quả tăng độ hảo cảm với nhân vật nữ +50%, khi nhiều nữ nhân cùng có mặt sẽ biến ghen tuông Tu La Trường thành động lực cộng hưởng Hợp Kích Kỹ cực mạnh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Thiên Sát Cô Tinh","Tình Kiếp Phệ Tâm"],"Văn phong":"Chiếc giường chữ Xuyên rộng mười người vẫn chẳng đủ chứa hết nhân duyên vây quanh."},{"Tên gọi":"Siêu Việt Giả Tiên Thiên","Phẩm cấp":"Thải","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Bẩm sinh mang tư chất dị biến cấp Sirzechs và Ajuka, phá vỡ trần giới hạn chủng tộc","Hiệu quả":"Mỗi lần thăng đại cảnh giới nhận thêm hệ số bản nguyên vượt trội, lĩnh ngộ thuật thức và Bí pháp nhanh gấp đôi, không bị kẹt bình cảnh dưới cấp Ma Vương.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Huyết Mạch Bài Xích"],"Văn phong":"Ngay từ khoảnh khắc cất tiếng khóc chào đời, cán cân Tam Giới đã nghiêng về một phía."},{"Tên gọi":"Kẻ Phá Vỡ Mọi Cấm Thủ","Phẩm cấp":"Thải","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Tâm cảnh sáng suốt thấu triệt linh hồn Thần Binh, mở khóa biến thể Cấm Thủ độc nhất vô nhị","Hiệu quả":"Giảm một nửa ngưỡng Ma lực cần thiết để triển khai Cấm Thủ Hóa, tự động thông hiểu ý chí Khế Ước Linh và dễ dàng sáng tạo hình thái Á종 (Sub-species) vượt chuẩn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Thần Binh Băng Giải"],"Văn phong":"Định luật của Thần lập ra là để con người dùng ý chí đập tan và bước qua."},{"Tên gọi":"Cổ Long Vương Chí Tôn","Phẩm cấp":"Thải","Hạng mục":"Huyết mạch","Phù hợp":["Sinh vật thần thoại"],"Giới thiệu":"Đứng trên đỉnh phả hệ sinh vật thần thoại, vạn thú và Á Long đều cúi đầu triều bái","Hiệu quả":"Áp chế huyết mạch toàn diện đối với sinh vật hệ Long và Yêu thú cấp thấp hơn, độ kiếp ngưng tụ Long Hạch không gặp bình cảnh tâm ma.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một tiếng long ngâm vang dội Minh Giới, vạn loài huyễn thú rạp mình quy phục."},{"Tên gọi":"Huyết Thống Ma Vương Nguyên Sơ","Phẩm cấp":"Kim","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Thừa hưởng tinh huyết thuần khiết nhất từ Tứ Đại Ma Vương khởi nguyên","Hiệu quả":"Uy áp ma lực bẩm sinh cực cao, tốc độ tu luyện Ma lực +35%, dễ dàng giành được sự kính trọng của Hội đồng 72 Trụ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Sắc máu cao quý ngàn năm chưa từng phai nhạt qua khói lửa đại chiến."},{"Tên gọi":"Thánh Ma Đồng Nguyên Thể","Phẩm cấp":"Kim","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Thể chất kỳ tích dung hòa hoàn hảo cả Thánh quang lẫn Ma lực mà không hề xung đột","Hiệu quả":"Miễn nhiễm sát thương khắc chế Thánh-Ma một chiều, có thể đồng thời cầm Thánh kiếm và thi triển ma pháp Ác quỷ, uy lực Thánh Ma hợp nhất tăng mạnh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Phản Phệ Thánh Lực"],"Văn phong":"Tay trái dâng lửa địa ngục, tay phải nắm ánh sáng thiên đường."},{"Tên gọi":"Bá Thú Kim Cương Thân","Phẩm cấp":"Kim","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Nhục thân tôi luyện cùng Đấu khí đạt tới cảnh giới tay không đón đỡ Longinus như Sairaorg Bael","Hiệu quả":"Sức chịu đựng vật lý và Khí huyết cực cao, khi đánh cận chiến bằng quyền cước được cộng thêm sát thương xuyên phá kết giới.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Không cần phép màu hoa mỹ, một nắm đấm rèn từ vạn lần gục ngã đủ nghiền nát tất cả."},{"Tên gọi":"Bất Tử Hỏa Phượng Hộ Mệnh","Phẩm cấp":"Kim","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Ngọn lửa tái sinh của nhà Phenex chảy trong huyết quản","Hiệu quả":"Tốc độ tự lành vết thương trong và sau chiến đấu nhanh gấp ba lần, mỗi trận sinh tử có thể tự đốt bất tử viêm hồi phục một lần trọng thương.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Từ đống tro tàn rực lửa, đôi cánh vàng kim lại kiêu hãnh vươn cao."},{"Tên gọi":"Thiên Tài Thuật Thức Ajuka","Phẩm cấp":"Kim","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Đầu óc phân tích ma pháp như siêu máy tính, nhìn thấu cấu trúc mọi ma phương trận","Hiệu quả":"Học tập Bí pháp, Phù văn Bắc Âu và chế tạo Ma Đạo Khí nhanh vượt bậc, có thể giải mã điểm yếu chiêu thức đối thủ ngay trong giao chiến.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Mọi tia chớp ma lực giữa bầu trời đều chỉ là những con số nằm gọn trong lòng bàn tay."},{"Tên gọi":"Hoàng Đế Đấu Trường Rating Game","Phẩm cấp":"Kim","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Sinh ra cho sân khấu Rating Game, càng dưới ánh mắt vạn người càng đánh xuất thần","Hiệu quả":"Trong mọi trận đấu giải, tỷ thí chính thức hoặc Azazel Cup nhận gia thành chiến thuật, thanh thế và danh vọng thế lực tăng gấp đôi.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tiếng reo hò khắp đấu trường Agreas chính là khúc khải hoàn vang dội nhất."},{"Tên gọi":"Kiếm Thánh Trời Sinh","Phẩm cấp":"Kim","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Kiếm tâm thông minh đạt đến cảnh giới hợp nhất cùng mọi thanh Thánh kiếm và Ma kiếm","Hiệu quả":"Khi sử dụng vũ khí hệ kiếm (Excalibur, Durandal, Gram, Ma kiếm) nhận gia thành tốc độ và lực chém sắc bén vượt bậc.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một đường kiếm vạch ngang ánh trăng sân trường Kuoh, vạn tà đều tịch diệt."},{"Tên gọi":"Sủng Nhi Ba Thế Lực","Phẩm cấp":"Kim","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Khéo léo kết giao với lãnh tụ Minh Giới, Thiên Giới và Grigori","Hiệu quả":"Điểm danh vọng khởi đầu và tốc độ tăng danh vọng tại cả ba phe Kinh Thánh đều tăng mạnh, dễ nhận được viện trợ từ Sirzechs, Michael và Azazel.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Kẻ Thù Của Tam Giới"],"Văn phong":"Đi giữa lằn ranh ba cõi mà nơi nào cũng mở rộng cửa đón chào."},{"Tên gọi":"Tiên Khí Cửu Vĩ Chúc Phúc","Phẩm cấp":"Kim","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Được long mạch cố đô Kyoto và Cửu Vĩ Hồ ưu ái ban phước lành","Hiệu quả":"Tốc độ tu luyện Tiên thuật và cảm nhận khí mạch tăng +40%, kháng độc và tà khí xâm nhập cực mạnh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Lá phong đỏ Kyoto xoay vòng theo hơi thở thiên nhiên thuần khiết."},{"Tên gọi":"Tâm Nhãn Vô Ngại","Phẩm cấp":"Kim","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Trực giác chiến đấu nhạy bén đến mức nhìn trước nửa nhịp đòn sát thủ","Hiệu quả":"Điểm Tinh thần lực tăng trưởng nhanh, khi kiểm định né tránh đánh lén hoặc nhìn thấu ảo ảnh được ưu thế lớn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Gió chưa kịp lay ngọn cỏ, mũi kiếm của địch đã in rõ trong đáy mắt."},{"Tên gọi":"Khế Ước Linh Tri Kỷ","Phẩm cấp":"Kim","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Linh hồn đồng điệu sâu sắc với rồng và tinh linh trú ngụ trong Thần Binh","Hiệu quả":"Độ ăn ý cùng Khế Ước Linh luôn ở mức tối đa, dễ dàng mượn sức mạnh bản nguyên mà không tốn tuổi thọ hay tinh thần.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Hai linh hồn chung một nhịp đập, gọi tên nhau giữa chiến trường rực lửa."},{"Tên gọi":"Quý Công Tử Tài Phú Minh Giới","Phẩm cấp":"Kim","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Mạng lưới thương mại trải rộng từ Nhân giới tới thủ đô Lilith","Hiệu quả":"Thu nhập từ ủy thác ác quỷ và sản nghiệp gia tộc +45%, mua sắm vật tư hiếm luôn gặp nguồn hàng tốt.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Vàng bạc ma thạch chất đầy kho, dùng tài lực đè bẹp cả những kẻ kiêu ngạo nhất."},{"Tên gọi":"Đào Hoa Học Viện Kuoh","Phẩm cấp":"Đỏ","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Nổi bật giữa ngôi trường nữ sinh vừa chuyển hệ, đi tới đâu cũng thu hút ánh nhìn thiếu nữ","Hiệu quả":"Dễ dàng kích hoạt sự kiện làm quen, hẹn hò và tăng thiện cảm ban đầu với các nữ sinh tại Học viện Kuoh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Hoa anh đào bay qua khung cửa lớp, ánh mắt ai đó cứ ngập ngừng dõi theo."},{"Tên gọi":"Lôi Quang Thánh Phạt","Phẩm cấp":"Đỏ","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Thân hòa nguyên tố Lôi điện và Quang minh ở mức thượng thừa","Hiệu quả":"Chiêu thức hệ Lôi và Quang tăng mạnh sức xuyên phá, đặc biệt khắc chế tà ma và ma cà rồng.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tia chớp vàng xé toạc màn đêm, soi sáng cả dãy nhà cũ."},{"Tên gọi":"Băng Tâm Tuyệt Trần","Phẩm cấp":"Đỏ","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Tâm trí lạnh tĩnh như băng vĩnh cửu, không hoảng loạn trước uy áp Thần Ma","Hiệu quả":"Kháng hiệu ứng sợ hãi, mị hoặc và suy sụp tinh thần trong giao chiến vượt cấp.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Dẫu bầu trời sụp đổ trước mặt, nhịp thở vẫn phẳng lặng như mặt hồ đóng băng."},{"Tên gọi":"Chiến Ý Bùng Cháy","Phẩm cấp":"Đỏ","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Càng bị dồn vào chân tường, ma lực và phản xạ càng sắc bén","Hiệu quả":"Khi Khí huyết giảm xuống dưới một nửa, sức chiến đấu thực chiến tăng vọt giúp lật ngược thế cờ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Vết thương rỉ máu chỉ làm ngọn lửa trong mắt cháy thêm dữ dội."},{"Tên gọi":"Bàn Tay Chế Tác Grigori","Phẩm cấp":"Đỏ","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Năng khiếu bẩm sinh về kỹ thuật tinh chỉnh Ma Đạo Khí và Thần Binh nhân tạo","Hiệu quả":"Hiệu suất rèn đúc, sửa chữa Khải Giáp Cấm Thủ và chế tạo linh đạn tăng cao.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Từng đường mạch ma trận khắc lên kim loại đều chuẩn xác tới từng phần nghìn."},{"Tên gọi":"Bậc Thầy Ủy Thác Đêm Khuya","Phẩm cấp":"Đỏ","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Thực hiện công việc ác quỷ luôn gặp khách hàng hào phóng và cơ duyên bất ngờ","Hiệu quả":"Hoàn thành nhiệm vụ ủy thác nhận thêm tiền thưởng, danh vọng và dễ mở khóa cốt truyện ẩn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tờ rơi ma thuật vừa phát đi, vận may đã theo vòng tròn triệu hồi tìm tới."},{"Tên gọi":"Thần Tốc Kỵ Sĩ","Phẩm cấp":"Đỏ","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Đôi chân và phản xạ thần kinh nhanh như chớp giật của quân cờ Knight","Hiệu quả":"Ưu thế tiên thủ khi mở màn giao chiến và khả năng truy kích / rút lui chiến thuật vượt trội.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Bóng người vừa thoáng qua, lưỡi kiếm đã kề sát cổ họng đối phương."},{"Tên gọi":"Pháo Đài Chiến Xa","Phẩm cấp":"Đỏ","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Khung xương và cơ bắp rắn chắc như quân cờ Rook thượng hạng","Hiệu quả":"Giảm đáng kể chấn thương vật lý nhận vào, có thể đứng mũi chịu sào chắn đòn cho đồng đội phía sau.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Đứng vững như núi đồng vách sắt trước cơn bão ma đạn."},{"Tên gọi":"Hiền Giả Ma Pháp Trận","Phẩm cấp":"Đỏ","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Khả năng điều tiết ma lực tinh tế chuẩn xác của quân cờ Bishop","Hiệu quả":"Giảm 20% tiêu hao Ma lực khi thi triển ma pháp diện rộng, trị liệu và duy trì kết giới.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ma lực vận chuyển tròn đầy không lãng phí dù chỉ một tia nhỏ."},{"Tên gọi":"Huyết Tộc Dạ Hành Giả","Phẩm cấp":"Đỏ","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Ban đêm là sân nhà tuyệt đối, giác quan và tốc độ hồi phục tăng mạnh dưới ánh trăng","Hiệu quả":"Chiến đấu vào ban đêm hoặc trong bóng tối nhận gia thành toàn diện về tốc độ và ẩn nấp.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ánh trăng đỏ lên cao chính là lúc kẻ săn mồi trong bóng tối thức giấc."},{"Tên gọi":"Duyên Thâm Sử Ma","Phẩm cấp":"Đỏ","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Được các loài huyễn thú và Ấu Long trong rừng Sử Ma đặc biệt yêu mến","Hiệu quả":"Khi tìm kiếm Sử Ma hoặc Khế Ước Linh rất dễ gặp cá thể biến dị mang kỹ năng hiếm.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ngay cả chú rồng con kiêu kỳ nhất cũng ngoan ngoãn cọ đầu vào lòng bàn tay."},{"Tên gọi":"Danh Gia Phong Thái","Phẩm cấp":"Đỏ","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Khí độ lịch lãm chuẩn mực khiến giới quý tộc Minh Giới lẫn giáo sĩ đều nể trọng","Hiệu quả":"Đàm phán ngoại giao và giao tiếp với tầng lớp cao của các phe dễ đạt thỏa thuận có lợi.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một lời chào đúng lễ nghi quý tộc mở ra cánh cửa hơn cả ngàn thanh gươm."},{"Tên gọi":"Trực Giác Nguy Hiểm","Phẩm cấp":"Tím","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Linh cảm nhạy bén trước sát khí và bẫy phục kích","Hiệu quả":"Giảm nguy cơ bị đánh lén bất ngờ khi hành động ban đêm.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Cơn ớn lạnh thoáng qua sống lưng luôn báo trước mũi thương sắp phóng tới."},{"Tên gọi":"Thể Lực Dồi Dào","Phẩm cấp":"Tím","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Sức bền vượt trội so với người đồng cấp","Hiệu quả":"Tốc độ hồi phục Khí huyết và Tinh thần sau đặc huấn nhanh hơn rõ rệt.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Chạy mười vòng quanh sườn núi Minh Giới mà hơi thở vẫn đều đặn."},{"Tên gọi":"Thuật Sĩ Kết Giới","Phẩm cấp":"Tím","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Khéo léo dựng màn chắn cách âm và ẩn giấu dao động ma lực","Hiệu quả":"Thuận lợi hành động bí mật tại Nhân giới mà không gây chú ý ngoài ý muốn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một búng tay khép lại không gian riêng tư không ai quấy rầy."},{"Tên gọi":"Thân Hòa Thánh Thảo","Phẩm cấp":"Tím","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Cơ thể hấp thu trọn vẹn dược lực của Nước mắt Phượng Hoàng và linh dược","Hiệu quả":"Hiệu quả sử dụng vật phẩm hồi phục và đan dược tăng +25%.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một giọt linh dược thấm vào liền hóa thành sinh cơ cuồn cuộn."},{"Tên gọi":"Đầu Bếp Hạng Nhất CLB","Phẩm cấp":"Tím","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Tay nghề nấu ăn tuyệt hảo chinh phục dạ dày từ Koneko, Ophis tới Rias","Hiệu quả":"Nấu ăn chiêu đãi đồng đội giúp tăng nhanh hảo cảm và hồi phục Tinh thần.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Mùi thơm từ gian bếp CLB Huyền Bí khiến cả Long Thần cũng phải ghé qua."},{"Tên gọi":"Nhãn Lực Quan Sát","Phẩm cấp":"Tím","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Dễ dàng phát hiện sơ hở nhỏ trong động tác ra đòn của kẻ địch","Hiệu quả":"Tăng độ chính xác khi phản kích và phán đoán ý đồ đối phương.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Mọi thói quen vung kiếm đều để lại dấu vết trước đôi mắt tinh tường."},{"Tên gọi":"Kháng Độc Mạnh Mẽ","Phẩm cấp":"Tím","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Huyết khí thanh sạch đẩy lùi độc tố và lời nguyền cấp thấp","Hiệu quả":"Giảm mạnh tác hại từ chướng khí, độc ma thú và chú thuật.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Khói độc sẫm màu tan biến ngay khi chạm vào làn da."},{"Tên gọi":"Khéo Miệng Đàm Phán","Phẩm cấp":"Tím","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Biết cách xoay chuyển bầu không khí căng thẳng bằng lời nói đúng lúc","Hiệu quả":"Giúp hóa giải hiểu lầm nhỏ và thương lượng giá cả thuận lợi.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ba tấc lưỡi hóa giải gươm tuốt vỏ thành chén trà đàm đạo."},{"Tên gọi":"Tĩnh Tâm Minh Tưởng","Phẩm cấp":"Tím","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Dễ tiến vào trạng thái định tâm sâu khi tu luyện Ma lực","Hiệu quả":"Hiệu suất giờ tu luyện thường nhật trong Tu Hành Bạ tăng nhẹ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Đêm khuya tĩnh lặng, ma lực róc rách hội tụ như suối chảy về biển."},{"Tên gọi":"Bước Chân Vô Thanh","Phẩm cấp":"Tím","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Di chuyển êm ái như mèo trong bóng tối","Hiệu quả":"Thuận lợi trinh sát, bám đuôi và thoát khỏi vòng vây.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Lướt qua hành lang cũ mà chẳng phát ra lấy một tiếng động."},{"Tên gọi":"Đàn Anh Đáng Tin Cậy","Phẩm cấp":"Tím","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Luôn tạo cảm giác an tâm cho các đàn em khóa dưới","Hiệu quả":"Dễ nhận được sự ngưỡng mộ và tin tưởng từ Koneko, Gasper, Ravel, Kunou.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Bờ vai vững chãi luôn đứng chắn phía trước mỗi khi giông bão kéo về."},{"Tên gọi":"Vận May Nhặt Bảo","Phẩm cấp":"Tím","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Đi dạo phố cổ hay chợ đêm Minh Giới cũng dễ bắt gặp vật phẩm giá trị","Hiệu quả":"Tăng cơ hội bắt gặp vật liệu hiếm hoặc cổ vật có ích.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Giữa sạp hàng cũ kỹ bỗng ánh lên tia sáng ma pháp chẳng ai ngờ."},{"Tên gọi":"Học Sinh Gương Mẫu Kuoh","Phẩm cấp":"Vàng","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Thành tích học tập ổn định, được giáo viên và Hội học sinh quý mến","Hiệu quả":"Tránh bị phạt cấm túc, dễ tiếp cận Hội học sinh của Sona Sitri.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Bài kiểm tra luôn đạt điểm cao dù đêm qua vừa đi diệt ác quỷ lạc lối."},{"Tên gọi":"Tay Lái Xe Đạp Siêu Đẳng","Phẩm cấp":"Vàng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Đạp xe xuyên đêm phát tờ rơi nhanh chẳng kém vòng tròn dịch chuyển cấp thấp","Hiệu quả":"Hoàn thành ủy thác cấp thấp nhanh gọn khi chưa dùng được ma pháp dịch chuyển.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Bánh xe lao vút qua con dốc Thị trấn Kuoh dưới ánh trăng."},{"Tên gọi":"Khí Chất Thân Thiện","Phẩm cấp":"Vàng","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Nụ cười cởi mở dễ xóa bỏ sự đề phòng trong lần đầu gặp mặt","Hiệu quả":"Thiện cảm khởi đầu với người dân và NPC trung lập tăng nhẹ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Gương mặt hiền lành khiến ai gặp cũng muốn mở lời trò chuyện."},{"Tên gọi":"Giấc Ngủ Sâu Hồi Sức","Phẩm cấp":"Vàng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Chỉ cần chợp mắt ngắn cũng lấy lại tinh thần tỉnh táo","Hiệu quả":"Giảm mệt mỏi tinh thần sau các trận chiến kéo dài.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ngả lưng một giấc tới sáng là mọi mỏi mệt đều tan biến."},{"Tên gọi":"Trí Nhớ Lịch Sử Thần Thoại","Phẩm cấp":"Vàng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Nắm vững kiến thức điển tích các hệ thần thoại Đông Tây","Hiệu quả":"Dễ nhận diện lai lịch Thần Binh, Thánh kiếm và quái vật cổ đại.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Vừa thấy hoa văn trên lưỡi kiếm đã đọc ra tên vị anh hùng năm xưa."},{"Tên gọi":"Tiết Kiệm Chi Tiêu","Phẩm cấp":"Vàng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Quản lý túi tiền khéo léo như Rossweisse tại cửa hàng giảm giá","Hiệu quả":"Mua sắm nhu yếu phẩm tại Nhân giới tốn ít chi phí hơn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Không bỏ lỡ bất kỳ đợt khuyến mãi siêu thị cuối tuần nào tại Kuoh."},{"Tên gọi":"Sơ Cấp Cảm Ứng Ma Lực","Phẩm cấp":"Vàng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Cảm nhận được dao động ma thuật bất thường quanh bán kính trăm mét","Hiệu quả":"Sớm phát hiện kết giới hoặc sự hiện diện của người siêu nhiên gần đó.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Không khí khẽ rung lên báo hiệu có kẻ vừa mở vòng tròn ma thuật."},{"Tên gọi":"Bình Tĩnh Trước Đám Đông","Phẩm cấp":"Vàng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Không run sợ khi phát biểu hay đứng giữa sân đấu lớn","Hiệu quả":"Giữ phong độ ổn định trong các buổi lễ quý tộc và thi đấu.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ánh đèn rọi thẳng xuống sàn đấu cũng chẳng làm nhịp tim rối loạn."},{"Tên gọi":"Sức Khỏe Dẻo Dai","Phẩm cấp":"Trắng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Ít ốm vặt, chịu đựng tốt thời tiết khắc nghiệt","Hiệu quả":"Thích nghi nhanh với khí hậu lạ tại Minh Giới hay Bắc Âu.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Nắng mưa sương tuyết đều chẳng làm bước chân chùn lại."},{"Tên gọi":"Tay Nghề Sơ Cứu","Phẩm cấp":"Trắng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Biết băng bó cầm máu gọn gàng khi chưa có Bishop đi cùng","Hiệu quả":"Ổn định vết thương nhẹ ngoài chiến trường.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Cuộn băng trắng quấn nhanh và chắc giúp cầm máu tức thì."},{"Tên gọi":"Thính Giác Nhạy Bén","Phẩm cấp":"Trắng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Nghe rõ tiếng bước chân nhỏ phía sau cánh cửa","Hiệu quả":"Khó bị nghe lén hoặc rình mò ở cự ly gần.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tiếng lá khô khẽ vỡ ngoài sân trường lập tức lọt vào tai."},{"Tên gọi":"Thạo Đường Phố Kuoh","Phẩm cấp":"Trắng","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Thuộc lòng mọi con hẻm, công viên và tòa nhà bỏ hoang quanh thị trấn","Hiệu quả":"Di chuyển truy đuổi hoặc cắt đuôi trong Thị trấn Kuoh cực nhanh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Từng lối tắt nhỏ dẫn ra nhà thờ cũ đều nằm rõ trong lòng bàn tay."},{"Tên gọi":"Yêu Thích Đồ Ngọt","Phẩm cấp":"Trắng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Luôn mang theo kẹo bánh ngon trong túi áo","Hiệu quả":"Dễ làm thân với Koneko, Ophis, Kunou và Millicas bằng quà vặt.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một viên sô-cô-la ngọt ngào mở đầu cho tình bạn bất ngờ."},{"Tên gọi":"Chữ Viết Đoan Trang","Phẩm cấp":"Trắng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Viết khế ước và báo cáo CLB sạch đẹp rõ ràng","Hiệu quả":"Tạo ấn tượng chỉnh chu với Grayfia và Sona.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Nét bút ngay ngắn trên tờ giấy da ma thuật toát lên sự nghiêm túc."},{"Tên gọi":"Dậy Sớm Rèn Thể","Phẩm cấp":"Trắng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Thói quen chạy bộ mỗi sáng sớm dưới hàng hoa anh đào","Hiệu quả":"Tinh thần buổi sáng luôn sảng khoái minh mẫn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":" Đón tia nắng đầu tiên trước khi tiếng chuông học viện vang lên."},{"Tên gọi":"Thân Thiện Với Mèo Chó","Phẩm cấp":"Trắng","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Động vật nhỏ và miêu yêu dễ có cảm tình khi tiếp xúc","Hiệu quả":"Tạo thiện cảm tự nhiên với Jin, Koneko và các Sử Ma thú nhỏ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Chú mèo nhỏ khẽ dụi đầu vào ống quần mà không chút cảnh giác."},{"Tên gọi":"Lời Nguyền Bá Long (Juggernaut Drive)","Phẩm cấp":"Tuyệt","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Oán niệm của các đời vật chủ cũ gào thét trong Thần Binh, chực chờ nhấn chìm lý trí và thiêu rụi sinh mệnh","Hiệu quả":"Khi phẫn nộ cực độ dễ cưỡng ép bộc phát sức mạnh Bá Long bạo tẩu nhưng đốt cháy tuổi thọ và Tinh thần dữ dội.","Cái giá":"Mỗi lần mất kiểm soát Tinh thần suy sụp nghiêm trọng; nếu không trấn áp kịp thời sẽ hóa thành quái thú mất nhân tính.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Thức tỉnh Cấm Thủ hoàn chỉnh bằng ý chí bảo vệ chân chính hoặc nhận được sự dẫn dắt tinh thần từ đồng đội tri kỷ và Ophis/Azazel."},"Tử kiếp":{"Điều kiện":"Để oán niệm Thần Binh bạo tẩu vượt ngưỡng chịu đựng thân xác trước khi hóa giải.","Triệu chứng":"Chưa hiện","Thời hạn":null},"Tương khắc":[],"Văn phong":"Giọng tụng niệm cổ xưa vang vọng từ vực thẳm linh hồn, đòi đánh đổi sinh mạng lấy hủy diệt."},{"Tên gọi":"Độc Long Samael Truy Thực","Phẩm cấp":"Tuyệt","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Trúng một tia kịch độc ác ý diệt rồng của Độc Long Thần Samael ăn mòn linh hồn","Hiệu quả":"Người mang huyết thống Long tộc hoặc Longinus hệ Long bị đau đớn suy giảm 20% giới hạn Ma lực cho tới khi tịnh hóa.","Cái giá":"Càng vận dụng Long lực quá tải thì độc tính càng lan nhanh.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Nhận thánh quang trị liệu đỉnh cao, Nước mắt Phượng Hoàng thượng phẩm hoặc máu chúc phúc của Vô Hạn Long Thần."},"Tử kiếp":{"Điều kiện":"Độc tính ăn mòn hoàn toàn lõi linh hồn.","Triệu chứng":"Chưa hiện","Thời hạn":null},"Tương khắc":[],"Văn phong":"Vết rạn đen ngòm như nanh rắn độc quấn chặt quanh lõi linh hồn rồng."},{"Tên gọi":"Mục Tiêu Săn Đuổi Của Khaos Brigade","Phẩm cấp":"Tuyệt","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Tên và Thần Binh của ngươi nằm đầu danh sách thu hồi bằng mọi giá của Phái Anh Hùng và Qlippoth","Hiệu quả":"Thường xuyên bị thích khách Khaos Brigade, Ác quỷ nhân tạo hoặc Tà Long phục kích nhằm cướp đoạt Thần Binh.","Cái giá":"Khó giữ cuộc sống yên bình nếu thực lực chưa đủ tự vệ.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Đánh bại trực diện cán bộ chủ lực Khaos Brigade hoặc đạt cấp Tối Thượng Cấp được liên minh D×D bảo hộ toàn diện."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Trong bóng tối thứ nguyên, hàng chục cặp mắt lạnh lẽo đang khóa chặt vào hơi thở của ngươi."},{"Tên gọi":"Quân Cờ Rạn Nứt","Phẩm cấp":"Ách","Hạng mục":"Thể chất","Phù hợp":["Dị năng giả"],"Giới thiệu":"Quân Cờ Ác Quỷ chuyển sinh không tương thích hoàn toàn với linh hồn, gây nghẽn mạch Ma lực","Hiệu quả":"Tốc độ hồi phục Ma lực chậm hơn 20%, khi dùng kỹ năng quá sức dễ bị đau nhức lồng ngực.","Cái giá":"Hiệu suất chuyển hóa Ma lực bị kìm hãm.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Nhờ Ma Vương Ajuka Beelzebub điều chỉnh lại công thức Quân Cờ hoặc thăng cấp lên Ác quỷ Thượng cấp."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Viên cờ đỏ trong tim thỉnh thoảng nhói lên từng cơn buốt lạnh."},{"Tên gọi":"Phản Phệ Thánh Lực","Phẩm cấp":"Ách","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Cơ thể cực kỳ nhạy cảm với ánh sáng thánh, Thánh thủy và Thánh kiếm","Hiệu quả":"Chịu thêm sát thương bỏng rát khi tiếp xúc trực tiếp với Thánh quang, Thập tự giá hoặc Thánh kiếm Giáo hội.","Cái giá":"Bất lợi rõ rệt khi đối đầu Exorcist và Thiên thần.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Tôi luyện Khải Giáp Cấm Thủ kháng thánh hoặc dung hòa huyết thống lên bậc Chuẩn Ma Vương."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Chỉ một tia nắng phản chiếu từ lưỡi Thánh kiếm cũng làm làn da bỏng rát."},{"Tên gọi":"Ma Lực Rò Rỉ","Phẩm cấp":"Ách","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Mạch ma lực bẩm sinh không khép kín khiến hơi thở siêu nhiên luôn tản ra ngoài","Hiệu quả":"Ma lực tự hao hụt nhẹ theo thời gian và dễ bị quái vật lạc lối đánh hơi thấy vị trí.","Cái giá":"Khó ẩn thân hoàn toàn và hao tốn Ma lực nhanh hơn 15%.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Học thành Tiên thuật điều tức khí mạch hoặc đeo vòng tay áp chế ma lực của Grigori."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Từng đốm sáng ma lực li ti cứ tự ý thoát ra khỏi đầu ngón tay."},{"Tên gọi":"Tình Kiếp Phệ Tâm","Phẩm cấp":"Ách","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Duyên nợ tình cảm rối rắm dễ dẫn tới hiểu lầm và giông bão ghen tuông dữ dội","Hiệu quả":"Khi có từ hai nhân vật nữ hảo cảm cao cùng hiện diện mà xử lý thiếu khéo léo sẽ dễ nổ ra xung đột Tu La Trường căng thẳng.","Cái giá":"Dễ mất Tinh thần nếu đối xử thiên vị hoặc lừa dối tình cảm.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Chân thành chứng minh tấm lòng bảo vệ trọn vẹn trong đại chiến sinh tử khiến các nàng công nhận nhau."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Lời hứa dịu dàng vừa thốt ra đã hóa thành cơn bão sét đánh xuống đầu."},{"Tên gọi":"Thần Binh Ngủ Say","Phẩm cấp":"Ách","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Thần Binh trong người bị phong ấn sâu, ban đầu rất khó gọi ra trọn vẹn uy lực","Hiệu quả":"Ở giai đoạn dưới cấp 30 tiêu hao thêm Tinh thần mỗi khi kích hoạt Thần Binh.","Cái giá":"Khởi đầu chật vật hơn các vật chủ thông thường.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Đạt cấp Ma lực 30 và vượt qua một trận thực chiến sinh tử đánh thức hoàn toàn Thần Binh."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Sức mạnh to lớn nằm ngay trong tim nhưng cách một cánh cửa sắt nặng nề."},{"Tên gọi":"Kẻ Thù Của Giáo Hội Cực Đoan","Phẩm cấp":"Ách","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Bị nhánh Thánh kiếm sĩ bảo thủ xem là dị đoạt cần thanh trừng","Hiệu quả":"Danh vọng khởi đầu với các nhánh Giáo hội bảo thủ ở mức Cảnh giác/Thù địch, dễ gặp Exorcist lạc lối gây sự.","Cái giá":"Dễ nổ ra xung đột khi chạm mặt người của Giáo hội.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Lập công trong Hội đàm Hòa bình Tam Phương hoặc được Đại thiên thần Michael chính thức bảo chứng."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tờ lệnh truy xét đóng dấu sáp đỏ đã nằm trên bàn những kẻ cuồng tín."},{"Tên gọi":"Huyết Mạch Bài Xích","Phẩm cấp":"Ách","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Hai dòng máu dị tộc trong người xung khắc nhau vào mỗi đêm trăng tròn","Hiệu quả":"Thỉnh thoảng chịu cơn sốt huyết mạch làm giảm nhẹ hiệu suất tu luyện trong vài ngày.","Cái giá":"Tiến độ tu luyện chậm lại khi huyết mạch chấn động.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Đánh thức một dòng huyết mạch lên tầng 5 hoặc dùng linh dược điều hòa âm dương tại Kyoto."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Hai luồng năng lượng nóng lạnh giằng xé không ngừng trong huyết quản."},{"Tên gọi":"Thiên Sát Cô Tinh","Phẩm cấp":"Tuyệt","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Mệnh cách cô độc khắc chế thân hữu, người đi cùng dễ gặp tai ương ngoài ý muốn","Hiệu quả":"Khó tăng hảo cảm ban đầu, đồng đội đi chung dễ bị kẻ địch nhắm làm mục tiêu đột kích.","Cái giá":"Hiệu suất tăng thiện cảm giảm một nửa.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Tự mình chắn đứng một đòn tử kiếp cứu sống đồng đội, dùng hành động nghịch thiên đổi lại nhân duyên."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một mình bước đi dưới cơn mưa đêm lạnh lẽo để không kéo ai vào vòng xoáy tai ương."},{"Tên gọi":"Bệnh Cốt Suy Vi","Phẩm cấp":"Ách","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Thể trạng suy nhược do di chứng thí nghiệm hoặc tai nạn thuở nhỏ","Hiệu quả":"Khí huyết tối đa và sức chịu đựng vật lý thấp hơn người thường trước khi được cải tạo thân thể.","Cái giá":"Cận chiến kéo dài nhanh xuống sức.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Chuyển sinh qua Quân Cờ Ác Quỷ thượng phẩm, tu thành Tiên thuật cố bản hoặc uống thánh dược U Thế Thánh Bôi."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Sắc mặt tái nhợt dưới nắng sớm nhưng ánh mắt chưa bao giờ chịu tắt lửa sinh tồn."}]};

const LUCK_NOTES = {"Nhũ Long Đế Chân Mệnh":{"Giới thiệu":"Dục vọng chân thành hóa thành ngọn lửa bảo hộ không giới hạn, càng vì mỹ nhân mà chiến đấu thì sức mạnh càng bùng nổ"},"Vô Hạn Long Thần Sủng Ái":{"Giới thiệu":"Được Vô Hạn Long Thần Ophis ban dấu ấn Ouroboros, trữ lượng Ma lực tiệm cận vô tận"},"Chân Hồng Mộng Huyễn Tâm":{"Giới thiệu":"Mang một tia chân linh của Great Red, ý chí bất khuất không thể bị huyễn thuật hay thần quyền khuất phục"},"Quân Cờ Đột Biến Tám Tốt":{"Giới thiệu":"Chiếm trọn giá trị tám quân Pawn đột biến, có thể tự do Thăng Cấp (Promotion) mọi lúc"},"Chúa Tể Hậu Cung Tam Giới":{"Giới thiệu":"Sức hút định mệnh kết nối mỹ nữ từ Ác quỷ, Thiên thần, Đọa thiên sứ đến Yêu tộc và Nữ thần"},"Siêu Việt Giả Tiên Thiên":{"Giới thiệu":"Bẩm sinh mang tư chất dị biến cấp Sirzechs và Ajuka, phá vỡ trần giới hạn chủng tộc"},"Kẻ Phá Vỡ Mọi Cấm Thủ":{"Giới thiệu":"Tâm cảnh sáng suốt thấu triệt linh hồn Thần Binh, mở khóa biến thể Cấm Thủ độc nhất vô nhị"},"Cổ Long Vương Chí Tôn":{"Giới thiệu":"Đứng trên đỉnh phả hệ sinh vật thần thoại, vạn thú và Á Long đều cúi đầu triều bái"},"Huyết Thống Ma Vương Nguyên Sơ":{"Giới thiệu":"Thừa hưởng tinh huyết thuần khiết nhất từ Tứ Đại Ma Vương khởi nguyên"},"Thánh Ma Đồng Nguyên Thể":{"Giới thiệu":"Thể chất kỳ tích dung hòa hoàn hảo cả Thánh quang lẫn Ma lực mà không hề xung đột"},"Bá Thú Kim Cương Thân":{"Giới thiệu":"Nhục thân tôi luyện cùng Đấu khí đạt tới cảnh giới tay không đón đỡ Longinus như Sairaorg Bael"},"Bất Tử Hỏa Phượng Hộ Mệnh":{"Giới thiệu":"Ngọn lửa tái sinh của nhà Phenex chảy trong huyết quản"},"Thiên Tài Thuật Thức Ajuka":{"Giới thiệu":"Đầu óc phân tích ma pháp như siêu máy tính, nhìn thấu cấu trúc mọi ma phương trận"},"Hoàng Đế Đấu Trường Rating Game":{"Giới thiệu":"Sinh ra cho sân khấu Rating Game, càng dưới ánh mắt vạn người càng đánh xuất thần"},"Kiếm Thánh Trời Sinh":{"Giới thiệu":"Kiếm tâm thông minh đạt đến cảnh giới hợp nhất cùng mọi thanh Thánh kiếm và Ma kiếm"},"Sủng Nhi Ba Thế Lực":{"Giới thiệu":"Khéo léo kết giao với lãnh tụ Minh Giới, Thiên Giới và Grigori"},"Tiên Khí Cửu Vĩ Chúc Phúc":{"Giới thiệu":"Được long mạch cố đô Kyoto và Cửu Vĩ Hồ ưu ái ban phước lành"},"Tâm Nhãn Vô Ngại":{"Giới thiệu":"Trực giác chiến đấu nhạy bén đến mức nhìn trước nửa nhịp đòn sát thủ"},"Khế Ước Linh Tri Kỷ":{"Giới thiệu":"Linh hồn đồng điệu sâu sắc với rồng và tinh linh trú ngụ trong Thần Binh"},"Quý Công Tử Tài Phú Minh Giới":{"Giới thiệu":"Mạng lưới thương mại trải rộng từ Nhân giới tới thủ đô Lilith"},"Đào Hoa Học Viện Kuoh":{"Giới thiệu":"Nổi bật giữa ngôi trường nữ sinh vừa chuyển hệ, đi tới đâu cũng thu hút ánh nhìn thiếu nữ"},"Lôi Quang Thánh Phạt":{"Giới thiệu":"Thân hòa nguyên tố Lôi điện và Quang minh ở mức thượng thừa"},"Băng Tâm Tuyệt Trần":{"Giới thiệu":"Tâm trí lạnh tĩnh như băng vĩnh cửu, không hoảng loạn trước uy áp Thần Ma"},"Chiến Ý Bùng Cháy":{"Giới thiệu":"Càng bị dồn vào chân tường, ma lực và phản xạ càng sắc bén"},"Bàn Tay Chế Tác Grigori":{"Giới thiệu":"Năng khiếu bẩm sinh về kỹ thuật tinh chỉnh Ma Đạo Khí và Thần Binh nhân tạo"},"Bậc Thầy Ủy Thác Đêm Khuya":{"Giới thiệu":"Thực hiện công việc ác quỷ luôn gặp khách hàng hào phóng và cơ duyên bất ngờ"},"Thần Tốc Kỵ Sĩ":{"Giới thiệu":"Đôi chân và phản xạ thần kinh nhanh như chớp giật của quân cờ Knight"},"Pháo Đài Chiến Xa":{"Giới thiệu":"Khung xương và cơ bắp rắn chắc như quân cờ Rook thượng hạng"},"Hiền Giả Ma Pháp Trận":{"Giới thiệu":"Khả năng điều tiết ma lực tinh tế chuẩn xác của quân cờ Bishop"},"Huyết Tộc Dạ Hành Giả":{"Giới thiệu":"Ban đêm là sân nhà tuyệt đối, giác quan và tốc độ hồi phục tăng mạnh dưới ánh trăng"},"Duyên Thâm Sử Ma":{"Giới thiệu":"Được các loài huyễn thú và Ấu Long trong rừng Sử Ma đặc biệt yêu mến"},"Danh Gia Phong Thái":{"Giới thiệu":"Khí độ lịch lãm chuẩn mực khiến giới quý tộc Minh Giới lẫn giáo sĩ đều nể trọng"},"Trực Giác Nguy Hiểm":{"Giới thiệu":"Linh cảm nhạy bén trước sát khí và bẫy phục kích"},"Thể Lực Dồi Dào":{"Giới thiệu":"Sức bền vượt trội so với người đồng cấp"},"Thuật Sĩ Kết Giới":{"Giới thiệu":"Khéo léo dựng màn chắn cách âm và ẩn giấu dao động ma lực"},"Thân Hòa Thánh Thảo":{"Giới thiệu":"Cơ thể hấp thu trọn vẹn dược lực của Nước mắt Phượng Hoàng và linh dược"},"Đầu Bếp Hạng Nhất CLB":{"Giới thiệu":"Tay nghề nấu ăn tuyệt hảo chinh phục dạ dày từ Koneko, Ophis tới Rias"},"Nhãn Lực Quan Sát":{"Giới thiệu":"Dễ dàng phát hiện sơ hở nhỏ trong động tác ra đòn của kẻ địch"},"Kháng Độc Mạnh Mẽ":{"Giới thiệu":"Huyết khí thanh sạch đẩy lùi độc tố và lời nguyền cấp thấp"},"Khéo Miệng Đàm Phán":{"Giới thiệu":"Biết cách xoay chuyển bầu không khí căng thẳng bằng lời nói đúng lúc"},"Tĩnh Tâm Minh Tưởng":{"Giới thiệu":"Dễ tiến vào trạng thái định tâm sâu khi tu luyện Ma lực"},"Bước Chân Vô Thanh":{"Giới thiệu":"Di chuyển êm ái như mèo trong bóng tối"},"Đàn Anh Đáng Tin Cậy":{"Giới thiệu":"Luôn tạo cảm giác an tâm cho các đàn em khóa dưới"},"Vận May Nhặt Bảo":{"Giới thiệu":"Đi dạo phố cổ hay chợ đêm Minh Giới cũng dễ bắt gặp vật phẩm giá trị"},"Học Sinh Gương Mẫu Kuoh":{"Giới thiệu":"Thành tích học tập ổn định, được giáo viên và Hội học sinh quý mến"},"Tay Lái Xe Đạp Siêu Đẳng":{"Giới thiệu":"Đạp xe xuyên đêm phát tờ rơi nhanh chẳng kém vòng tròn dịch chuyển cấp thấp"},"Khí Chất Thân Thiện":{"Giới thiệu":"Nụ cười cởi mở dễ xóa bỏ sự đề phòng trong lần đầu gặp mặt"},"Giấc Ngủ Sâu Hồi Sức":{"Giới thiệu":"Chỉ cần chợp mắt ngắn cũng lấy lại tinh thần tỉnh táo"},"Trí Nhớ Lịch Sử Thần Thoại":{"Giới thiệu":"Nắm vững kiến thức điển tích các hệ thần thoại Đông Tây"},"Tiết Kiệm Chi Tiêu":{"Giới thiệu":"Quản lý túi tiền khéo léo như Rossweisse tại cửa hàng giảm giá"},"Sơ Cấp Cảm Ứng Ma Lực":{"Giới thiệu":"Cảm nhận được dao động ma thuật bất thường quanh bán kính trăm mét"},"Bình Tĩnh Trước Đám Đông":{"Giới thiệu":"Không run sợ khi phát biểu hay đứng giữa sân đấu lớn"},"Sức Khỏe Dẻo Dai":{"Giới thiệu":"Ít ốm vặt, chịu đựng tốt thời tiết khắc nghiệt"},"Tay Nghề Sơ Cứu":{"Giới thiệu":"Biết băng bó cầm máu gọn gàng khi chưa có Bishop đi cùng"},"Thính Giác Nhạy Bén":{"Giới thiệu":"Nghe rõ tiếng bước chân nhỏ phía sau cánh cửa"},"Thạo Đường Phố Kuoh":{"Giới thiệu":"Thuộc lòng mọi con hẻm, công viên và tòa nhà bỏ hoang quanh thị trấn"},"Yêu Thích Đồ Ngọt":{"Giới thiệu":"Luôn mang theo kẹo bánh ngon trong túi áo"},"Chữ Viết Đoan Trang":{"Giới thiệu":"Viết khế ước và báo cáo CLB sạch đẹp rõ ràng"},"Dậy Sớm Rèn Thể":{"Giới thiệu":"Thói quen chạy bộ mỗi sáng sớm dưới hàng hoa anh đào"},"Thân Thiện Với Mèo Chó":{"Giới thiệu":"Động vật nhỏ và miêu yêu dễ có cảm tình khi tiếp xúc"},"Lời Nguyền Bá Long (Juggernaut Drive)":{"Giới thiệu":"Oán niệm của các đời vật chủ cũ gào thét trong Thần Binh, chực chờ nhấn chìm lý trí và thiêu rụi sinh mệnh"},"Độc Long Samael Truy Thực":{"Giới thiệu":"Trúng một tia kịch độc ác ý diệt rồng của Độc Long Thần Samael ăn mòn linh hồn"},"Mục Tiêu Săn Đuổi Của Khaos Brigade":{"Giới thiệu":"Tên và Thần Binh của ngươi nằm đầu danh sách thu hồi bằng mọi giá của Phái Anh Hùng và Qlippoth"},"Quân Cờ Rạn Nứt":{"Giới thiệu":"Quân Cờ Ác Quỷ chuyển sinh không tương thích hoàn toàn với linh hồn, gây nghẽn mạch Ma lực"},"Phản Phệ Thánh Lực":{"Giới thiệu":"Cơ thể cực kỳ nhạy cảm với ánh sáng thánh, Thánh thủy và Thánh kiếm"},"Ma Lực Rò Rỉ":{"Giới thiệu":"Mạch ma lực bẩm sinh không khép kín khiến hơi thở siêu nhiên luôn tản ra ngoài"},"Tình Kiếp Phệ Tâm":{"Giới thiệu":"Duyên nợ tình cảm rối rắm dễ dẫn tới hiểu lầm và giông bão ghen tuông dữ dội"},"Thần Binh Ngủ Say":{"Giới thiệu":"Thần Binh trong người bị phong ấn sâu, ban đầu rất khó gọi ra trọn vẹn uy lực"},"Kẻ Thù Của Giáo Hội Cực Đoan":{"Giới thiệu":"Bị nhánh Thánh kiếm sĩ bảo thủ xem là dị đoạt cần thanh trừng"},"Huyết Mạch Bài Xích":{"Giới thiệu":"Hai dòng máu dị tộc trong người xung khắc nhau vào mỗi đêm trăng tròn"},"Thiên Sát Cô Tinh":{"Giới thiệu":"Mệnh cách cô độc khắc chế thân hữu, người đi cùng dễ gặp tai ương ngoài ý muốn"},"Bệnh Cốt Suy Vi":{"Giới thiệu":"Thể trạng suy nhược do di chứng thí nghiệm hoặc tai nạn thuở nhỏ"}};

const CN_BUILTIN_LUCK_NAMES = new Set([]);


/* Cửa sổ cốt truyện DxD (script Trợ Lý Quán Rượu)
 * build['py chèn trước đoạn này']: Dùng chung/Quy tắc.js, ACT_INDEX (chỉ mục màn), Khai cuộc/Cửa sổ.js.
 * Quy tắc xem Thiết kế quyết định.md §16.2, ADR 0004:
 *   Cửa sổ = màn điểm neo + N màn tiếp theo trong thứ tự thời gian thực (N mặc định 4, chỉnh được 0–4); ngoài ra mở chỉ mục "Chương Cốt Truyện" của phần hiện tại và phần sau (Shin DxD chỉ mở chính mình).
 *   Điểm neo: Thời không.Màn hiện tại của biến tầng mới nhất → theo Thời không.Ngày giới ngoại → <story> của hồi đáp AI mới nhất → đều không nhận ra thì không đụng sách thế giới.
 *   Chỉ sửa hai loại mục trong sách thế giới chính của thẻ nhân vật: mục màn có tên giống hệt tiêu đề màn, bốn chỉ mục chương cốt truyện; không có khác biệt thì không ghi.
 * Thời điểm: đồng bộ một lần trước khi AI bắt đầu viết (chờ tối đa 8 giây, bỏ qua quiet/dryRun; tạo lại và swipe bỏ qua tầng đang bị thay thế);
 *            kết thúc tạo, thêm xóa sửa tầng, đổi trò chuyện, sau khi MVU ghi xong biến thì chống dội tính lại; bỏ qua sự kiện tin nhắn khi đang tạo. Mọi đọc ghi xếp thành một hàng đợi.
 * Nút script "Cửa sổ cốt truyện" mở bảng điều khiển; thiết lập lưu vào biến script.
 */
(function () {
  'use strict';
  const NAME = 'Cửa sổ cốt truyện DxD';
  const GLOBAL = '__DL_WINDOW__';
  const BUTTON = 'Cửa sổ cốt truyện';
  const KEY_AUTO = 'Tự động cửa sổ cốt truyện', KEY_N = 'Số màn sau cửa sổ cốt truyện', KEY_HINT = 'Nhắc khi cửa sổ di chuyển';
  const START_WAIT = 8000, START_GRACE = 3000;
  const SKIP_TAIL = new Set(['regenerate', 'swipe']);
  const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* Lùi về cửa sổ hiện tại khi khác miền */ } return window; })();
  const D = W.document;

  // ───────── Giao diện máy chủ ─────────
  const api = (name) => {
    if (typeof window[name] === 'function') return window[name].bind(window);
    try { const f = W.TavernHelper && W.TavernHelper[name]; if (typeof f === 'function') return f.bind(W.TavernHelper); } catch (_) { /* Không đọc được */ }
    return null;
  };
  const need = (name) => { const f = api(name); if (!f) throw new Error(`Không tìm thấy ${name} trong Trợ Lý Quán Rượu: vui lòng xác nhận Trợ Lý Quán Rượu đã bật và cập nhật lên 4.8 trở lên.`); return f; };
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
  const chat = () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; };
  const EVENTS = {
    GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped',
    MESSAGE_RECEIVED: 'message_received', MESSAGE_SWIPED: 'message_swiped', MESSAGE_EDITED: 'message_edited',
    MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted', MESSAGE_SENT: 'message_sent', CHAT_CHANGED: 'chat_id_changed',
  };
  const stops = [];
  function listen(name, fn) {
    const eventOn = api('eventOn');
    if (!eventOn || !name) return;
    try {
      const r = eventOn(name, fn);
      stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
    } catch (_) { /* Tên sự kiện này không có trong phiên bản hiện tại */ }
  }
  const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);
  function notify(text, level = 'info') {
    (level === 'warning' ? console.warn : console.info)(`[${NAME}]`, text);
    try { W.toastr && W.toastr[level] && W.toastr[level](text, '', { timeOut: level === 'warning' ? 8000 : 3500 }); } catch (_) { /* Không có toastr */ }
  }
  function settings() {
    let v = {};
    try { v = need('getVariables')({ type: 'script' }) || {}; } catch (_) { v = {}; }
    const off = (x) => x === false || x === 0 || /^(false|0|off|no|tắt|không)$/iu.test(String(x == null ? '' : x).trim());
    const n = Math.round(Number(v[KEY_N]));
    return {
      auto: !off(v[KEY_AUTO]),
      n: v[KEY_N] !== '' && v[KEY_N] != null && Number.isFinite(n) ? Math.min(WINDOW_MAX, Math.max(0, n)) : WINDOW_MAX,
      hint: v[KEY_HINT] != null && !off(v[KEY_HINT]),
    };
  }
  async function saveSettings(patch) { await need('insertOrAssignVariables')(patch, { type: 'script' }); }
  const primaryBook = () => { try { const f = api('getCharWorldbookNames'); const r = f && f('current'); return (r && r.primary) || null; } catch (_) { return null; } };
  function statAt(id) {
    try { const v = need('getVariables')({ type: 'message', message_id: id }); const s = v && v.stat_data; return s && typeof s === 'object' && (s['Thời không'] || s['时空']) ? s : null; } catch (_) { return null; }
  }
  // Biến tầng mới nhất và hồi đáp AI mới nhất; skipTail: không tính tầng cuối đang được tạo lại hoặc swipe
  function latest(skipTail) {
    const c = chat();
    let end = c.length - 1;
    if (skipTail && end > 0 && c[end] && !c[end].is_user) end -= 1;
    let stat = null, story = '';
    for (let i = end; i >= 0; i -= 1) { stat = statAt(i); if (stat) break; }
    for (let i = end; i >= 0; i -= 1) if (c[i] && !c[i].is_user && !c[i].is_system) { story = String(c[i].mes || ''); break; }
    return { stat, story };
  }

  // ───────── Đồng bộ ─────────
  const status = { book: null, plan: null, wp: null, open: null, note: '', busy: false, people: null, core: null, gf: null, sect: null, world: null, hasSect: false };
  const OPENING_KEYS = ['Mở đầu DxD', '斗罗开局'];
  function openingRecord() {
    try {
      const v = need('getVariables')({ type: 'chat' });
      if (!v || typeof v !== 'object') return null;
      for (const k of OPENING_KEYS) {
        if (v[k] && typeof v[k] === 'object') return v[k];
      }
      return null;
    } catch (_) { return null; }
  }
  function extraBooks(book) {
    const out = [];
    const seen = new Set(book ? [book] : []);
    try {
      const fn = api('getCharWorldbookNames');
      const r = fn && fn('current');
      for (const b of (r && Array.isArray(r.additional) ? r.additional : [])) {
        if (b && !seen.has(b)) { seen.add(b); out.push(b); }
      }
    } catch (_) {}
    return out;
  }
  let chain = Promise.resolve();
  let destroyed = false;
  const run = (task) => {
    const next = chain.then(() => (destroyed ? undefined : task())).catch((e) => {
      console.warn(`[${NAME}]`, e);
      status.note = `Đã xảy ra lỗi: ${(e && e.message) || e}`;
      return undefined;
    });
    chain = next;
    return next;
  };
  function exprFormat() {
    try {
      const v = need('getVariables')({ type: 'global' });
      const x = v && (v['Biểu cảm DxD'] || v['斗罗表情']);
      return x && typeof x === 'object' ? (x['Định dạng'] ?? x['格式']) : undefined;
    } catch (_) { return undefined; }
  }
  function exprHas(part) {
    try { const lib = W.DLAvatars; return !!(lib && typeof lib.exprHas === 'function' && lib.exprHas(part || '')); } catch (_) { return false; }
  }
  const isActName = (() => { const s = new Set(); for (const b of ACT_INDEX.Phần) for (const a of b['Tiền sử'].concat(b['Chính truyện'])) s.add(a[0]); return (n) => s.has(n); })();
  async function inspect(skipTail) {
    status.book = primaryBook();
    const { stat, story } = latest(skipTail);
    status.plan = planWindow(ACT_INDEX, stat, story, settings().n);
    const part = personPart(stat, status.plan);
    if (!status.book) { status.wp = null; status.open = []; status.people = null; status.core = null; status.gf = null; status.sect = null; status.world = null; status.expr = null; status.hasSect = false; return null; }
    const entries = await need('getWorldbook')(status.book);
    status.wp = status.plan ? windowPlan(ACT_INDEX, entries, status.plan) : null;
    status.people = part ? { "Phần": part, ...personPlan(entries, part) } : null;
    const place = (stat && stat['Thời không'] && (stat['Thời không']['Địa điểm'] || stat['Thời không']['地点'])) || '';
    const sectObj = stat && (stat['Quyến thuộc'] || stat['宗门']);
    status.hasSect = !!(sectObj && typeof sectObj === 'object' && String(sectObj['Tên gọi'] || sectObj['名称'] || '').trim());
    status.sect = stat ? sectPlan(entries, stat) : null;
    status.world = part ? { "Phần": part, "Địa điểm": place, ...worldPlan(entries, part, place) } : null;
    const rec = openingRecord();
    const core = chatCore(rec, stat);
    const cp = corePlan(entries, core);
    status.core = { "Cốt lõi": core, ...cp };
    const gf = chatGf(rec, stat);
    const gp = gfPlan(entries, gf);
    status.gf = { "Bàn tay vàng": gf, ...gp };
    const wantExpr = exprWanted(exprFormat(), exprHas(part));
    status.expr = exprPlan(entries, wantExpr);
    for (const eb of extraBooks(status.book)) {
      try {
        const elist = await need('getWorldbook')(eb);
        if (Array.isArray(elist) && elist.length) {
          status.core['Đang bật'] += corePlan(elist, core)['Đang bật'];
          status.gf['Đang bật'] += gfPlan(elist, gf)['Đang bật'];
          if (status.sect) status.sect['Đang bật'] += sectPlan(elist, stat)['Đang bật'];
          if (status.expr) status.expr['Đang bật'] += exprPlan(elist, wantExpr)['Đang bật'];
        }
      } catch (_) {}
    }
    status.open = entries.filter((e) => e.enabled && (isActName(e.name) || Object.values(INDEX_ENTRY).includes(e.name))).map((e) => e.name);
    return entries;
  }
  let lastAnchor = null;
  async function sync({ skipTail = false, force = false } = {}) {
    const s = settings();
    const entries = await inspect(skipTail);
    if (!entries) return { reason: 'book' };
    // Mục nhân vật, Thế giới quan, Quyến thuộc, Cốt lõi tự sự và Bàn tay vàng luôn đi theo chat hiện tại, không nhìn công tắc "tự động"
    const people = (status.people ? status.people['Thay đổi'] : [])
      .concat(status.world ? status.world['Thay đổi'] : [])
      .concat(status.core ? status.core['Thay đổi'] : [])
      .concat(status.gf ? status.gf['Thay đổi'] : [])
      .concat(status.sect ? status.sect['Thay đổi'] : [])
      .concat(status.expr ? status.expr['Thay đổi'] : []);
    const windowOn = (s.auto || force) && status.plan;
    const changes = people.concat(windowOn ? status.wp['Thay đổi'] : []);
    let extraChanged = 0;
    const wantCore = status.core ? status.core['Cốt lõi'] : chatCore(openingRecord(), null);
    const wantGf = status.gf ? status.gf['Bàn tay vàng'] : chatGf(openingRecord(), null);
    const wantExpr = exprWanted(exprFormat(), exprHas(status.people && status.people['Phần']));
    const sectStub = status.hasSect ? { "Quyến thuộc": { "Tên gọi": 'x' } } : {};
    for (const eb of extraBooks(status.book)) {
      let eList = null;
      try { eList = await need('getWorldbook')(eb); } catch (_) { eList = null; }
      if (!Array.isArray(eList) || !eList.length) continue;
      const eDiff = [
        ...corePlan(eList, wantCore)['Thay đổi'],
        ...gfPlan(eList, wantGf)['Thay đổi'],
        ...sectPlan(eList, sectStub)['Thay đổi'],
        ...exprPlan(eList, wantExpr)['Thay đổi'],
        ...(status.world ? worldPlan(eList, status.world['Phần'], status.world['Địa điểm'])['Thay đổi'] : []),
      ];
      if (!eDiff.length) continue;
      await need('updateWorldbookWith')(eb, (list) => applyEntryChanges(list, eDiff), { render: 'debounced' });
      extraChanged += eDiff.length;
    }
    if (!changes.length && !extraChanged) return !s.auto && !force ? { reason: 'off' } : !status.plan ? { reason: 'unknown' } : { changed: 0 };
    if (changes.length) {
      const updated = applyEntryChanges(entries, changes);
      await need('updateWorldbookWith')(status.book, (list) => applyEntryChanges(list, changes), { render: 'debounced' });
      status.open = updated.filter((e) => e.enabled && (isActName(e.name) || Object.values(INDEX_ENTRY).includes(e.name))).map((e) => e.name);
    }
    if (status.people) status.people = { ...status.people, "Thay đổi": [] };
    if (status.world) status.world = { ...status.world, "Thay đổi": [] };
    if (status.core) status.core = { ...status.core, "Thay đổi": [] };
    if (status.gf) status.gf = { ...status.gf, "Thay đổi": [] };
    if (status.sect) status.sect = { ...status.sect, "Thay đổi": [] };
    if (status.expr) status.expr = { ...status.expr, "Thay đổi": [] };
    const totalChanged = changes.length + extraChanged;
    if (!windowOn) return { changed: totalChanged, peopleOnly: true };
    status.wp = { ...status.wp, "Thay đổi": [] };
    const anchor = status.plan['Điểm neo'].Tên;
    if (s.hint && anchor !== lastAnchor) notify(`Cửa sổ cốt truyện: mở ${status.plan.Màn.length} màn từ "${anchor}"`);
    lastAnchor = anchor;
    return { changed: totalChanged };
  }
  const noteOf = (r) => {
    if (!r) return status.note;
    if (r.reason === 'off') return 'Tự động đã tắt: mục màn không đụng (mục nhân vật, cốt lõi & bàn tay vàng vẫn đi theo chat hiện tại).';
    if (r.peopleOnly) return `Tự động đã tắt: mục màn không đụng; mục nhân vật, cốt lõi & bàn tay vàng đã sửa ${r.changed} công tắc.`;
    if (r.reason === 'book') return 'Thẻ này chưa liên kết sách thế giới, không thể đóng mở mục màn.';
    if (r.reason === 'unknown') return 'Không nhận ra màn hiện tại: trong biến không có màn hiện tại và ngày bên ngoài, hồi đáp mới nhất cũng không viết thẻ màn <story>. Sách thế giới không đụng.';
    return r.changed ? `Đã sửa công tắc của ${r.changed} mục.` : 'Cửa sổ không đổi, sách thế giới không đụng.';
  };

  // ───────── Bảng điều khiển ─────────
  // Trên điện thoại quán rượu thêm transform vào <html> và chiều cao bằng 0, phần tử fixed sẽ lấy nó làm tham chiếu và dính ra ngoài đỉnh màn hình.
  // Vì vậy trải trước một lớp trong suốt ghi rõ cao 100dvh, bảng điều khiển định vị theo absolute trong lớp đó.
  const CSS = `
#dlw-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:9990;pointer-events:none}
#dlw-layer[hidden]{display:none}
#dlw-panel{pointer-events:auto;--bg:#10141c;--bg2:#171c27;--ink:#E6E3DA;--ink2:#A9AEBB;--ink3:#788093;--line:#2C3342;--line2:#465066;--acc:#7FB6E8;--acc-ink:#0b0e14;--warn:#E3A541;
  position:absolute;z-index:1;right:max(12px,env(safe-area-inset-right));bottom:max(84px,calc(env(safe-area-inset-bottom) + 84px));width:min(380px,calc(100vw - 24px));max-height:min(620px,calc(100dvh - 120px));
  display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border:1px solid var(--line2);box-shadow:0 18px 50px rgba(0,0,0,.45);font:14px/1.55 "Open Sans",system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
#dlw-panel[hidden]{display:none}
html[data-dl-theme="shouzha"] #dlw-panel{--bg:#F2EDE1;--bg2:#EBE4D3;--ink:#1E1C19;--ink2:#4C473D;--ink3:#6B6558;--line:#C9BFA8;--line2:#2B2924;--acc:#1F4E79;--acc-ink:#F4EFE3;--warn:#8A4B1F;box-shadow:0 14px 40px rgba(40,30,10,.25)}
html[data-dl-theme="zhongduan"] #dlw-panel{--bg:#14181B;--bg2:#1A2025;--ink:#D5DDE2;--ink2:#9BA9B3;--ink3:#7C8A94;--line:#2F3C46;--line2:#4B5C68;--acc:#55C7DC;--acc-ink:#0C1114;--warn:#E2A63F}
html[data-dl-theme="senlin"] #dlw-panel{--bg:#0F1A15;--bg2:#15231C;--ink:#E6E0CF;--ink2:#AAB09A;--ink3:#8A957F;--line:#2B3D31;--line2:#4E6A4B;--acc:#6FE3C4;--acc-ink:#0A130F;--warn:#D9A441}
#dlw-panel *{box-sizing:border-box}
#dlw-panel header{display:flex;align-items:center;gap:10px;padding:10px 6px 10px 14px;border-bottom:1px solid var(--line)}
#dlw-panel header b{flex:1;font-size:15px;letter-spacing:.2em}
#dlw-panel button{font:inherit;color:inherit;cursor:pointer}
#dlw-panel .x{width:40px;height:40px;background:none;border:0;color:var(--ink2);font-size:20px;line-height:1}
#dlw-panel .x:hover{color:var(--ink)}
#dlw-panel .body{overflow-y:auto;padding:12px 14px 14px;overscroll-behavior:contain}
#dlw-panel .row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}
#dlw-panel .lbl{color:var(--ink2);letter-spacing:.1em;font-size:13px}
#dlw-panel .tg{display:inline-flex;align-items:center;gap:8px;min-height:40px;background:none;border:0;padding:0;color:var(--ink2)}
#dlw-panel .tg i{position:relative;width:36px;height:18px;border:1px solid var(--line2)}
#dlw-panel .tg i::after{content:"";position:absolute;top:3px;left:3px;width:10px;height:10px;background:var(--ink3);transition:left .2s}
#dlw-panel .tg[aria-pressed="true"]{color:var(--ink)}
#dlw-panel .tg[aria-pressed="true"] i{border-color:var(--acc)}
#dlw-panel .tg[aria-pressed="true"] i::after{left:21px;background:var(--acc)}
#dlw-panel .seg{display:inline-flex;border:1px solid var(--line2)}
#dlw-panel .seg button{min-width:38px;min-height:36px;background:none;border:0;border-left:1px solid var(--line2);color:var(--ink2)}
#dlw-panel .seg button:first-child{border-left:0}
#dlw-panel .seg button[aria-pressed="true"]{background:var(--acc);color:var(--acc-ink);font-weight:600}
#dlw-panel h6{margin:14px 0 6px;font-size:12px;font-weight:600;letter-spacing:.24em;color:var(--ink3)}
#dlw-panel ol,#dlw-panel ul{margin:0;padding:0;list-style:none}
#dlw-panel li{position:relative;padding:3px 0 3px 22px;font-size:13.5px;color:var(--ink2)}
#dlw-panel ol{counter-reset:w}
#dlw-panel ol li::before{counter-increment:w;content:counter(w);position:absolute;left:0;width:14px;text-align:right;font:11px/1.9 ui-monospace,Consolas,monospace;color:var(--ink3)}
#dlw-panel ul li::before{content:"";position:absolute;left:6px;top:.85em;width:5px;height:5px;background:var(--ink3);transform:rotate(45deg)}
#dlw-panel li.me{color:var(--acc)}
#dlw-panel li.miss{color:var(--warn)}
#dlw-panel li small{margin-left:6px;color:var(--ink3);font-size:11.5px}
#dlw-panel .src{font-size:12.5px;color:var(--ink3)}
#dlw-panel .note{margin:12px 0 0;padding:8px 10px;border-left:2px solid var(--acc);background:var(--bg2);font-size:13px;color:var(--ink2)}
#dlw-panel .note:empty{display:none}
#dlw-panel .pin-box{margin:8px 0 4px;padding:8px 10px;background:var(--bg2);border:1px solid var(--line);display:grid;gap:7px}
#dlw-panel .pin-box select{width:100%;min-height:34px;padding:4px 8px;background:var(--bg);color:var(--ink);border:1px solid var(--line2);font:inherit;font-size:13px}
#dlw-panel .pin-acts{display:flex;gap:6px;flex-wrap:wrap}
#dlw-panel .pin-btn{flex:1;min-height:34px;padding:4px 10px;border:1px solid var(--acc);background:var(--acc);color:var(--acc-ink);font-weight:600;font-size:12.5px;cursor:pointer}
#dlw-panel .pin-btn.sub{background:none;color:var(--ink2);border-color:var(--line2);font-weight:400}
#dlw-panel .pin-btn[disabled]{opacity:.45;cursor:default}
#dlw-panel footer{padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}
#dlw-panel .go{width:100%;min-height:44px;border:0;background:var(--acc);color:var(--acc-ink);font-weight:600;letter-spacing:.14em;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
#dlw-panel .go[disabled]{filter:grayscale(.8) brightness(.7);cursor:default}
@media (max-width:520px){#dlw-panel{left:12px;right:12px;width:auto;bottom:max(12px,env(safe-area-inset-bottom))}}`;
  let panel = null, layer = null;
  const el = (tag, attrs, ...kids) => {
    const n = D.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(typeof c === 'string' ? D.createTextNode(c) : c);
    return n;
  };
  let pickPian = '', pickAct = '', pickSyncDate = false;
  function latestFloorInfo() {
    const c = chat();
    for (let i = c.length - 1; i >= 0; i -= 1) {
      let v = null;
      const M = window.Mvu || W.Mvu;
      try { v = M && typeof M.getMvuData === 'function' ? M.getMvuData({ type: 'message', message_id: i }) : need('getVariables')({ type: 'message', message_id: i }); } catch (_) { v = null; }
      if (v && v.stat_data && typeof v.stat_data === 'object' && v.stat_data['Thời không']) return { floor: i, data: JSON.parse(JSON.stringify(v)) };
    }
    return null;
  }
  function syncGuideInPlace(s) {
    if (!s || !s['Thời không']) return s;
    const t = s['Thời không'];
    const g = (s['Chỉ dẫn nguyên tác'] = s['Chỉ dẫn nguyên tác'] && typeof s['Chỉ dẫn nguyên tác'] === 'object' ? s['Chỉ dẫn nguyên tác'] : { "Màn": null, "Nguồn gốc": 'Không', "Sự kiện hiện tại": null, "Sự kiện": {} });
    const key = dateKey(t['Ngày giới ngoại']);
    const hint = { "Phần hiện tại": t['Phần hiện tại'], "Màn": g['Màn'], "Tầng thời gian": t['Tầng thời gian'] || t['Thời tầng'], "Khóa màn": g['Khóa màn'] };
    const part = (key != null || g['Khóa màn']) ? contentPart(ACT_INDEX, key, hint) : t['Phần hiện tại'];
    const loc = locateAct(ACT_INDEX, key, { "Màn": g['Màn'], "Sự kiện": g['Sự kiện'], "Khóa màn": g['Khóa màn'] }, hint, {});
    t['Phần hiện tại'] = part || t['Phần hiện tại'] || null;
    t['Thiên hiện tại'] = loc['Thiên'];
    t['Màn hiện tại'] = loc['Màn'];
    t['Màn tiếp theo'] = loc['Màn tiếp theo'];
    const sameAct = g['Màn'] === loc['Tên chỉ dẫn'] && loc['Tên chỉ dẫn'] != null;
    const old = g['Sự kiện'] || {};
    const events = {};
    for (const [id, a, b, title] of loc['Sự kiện']) {
      const o = sameAct || (loc['Nguồn gốc'] === 'Thiên Tiền Sử' && !loc['Màn']) ? old[id] : null;
      const st = o ? o['Trạng thái'] : 'Chưa xảy ra';
      events[id] = { "Ngày tháng": fmtRange(a, b), "Tiêu đề": title, "Trạng thái": st, "Nguyên nhân": o && st !== 'Chưa xảy ra' ? (o['Nguyên nhân'] || '') : '', "Hiệu ứng hồ điệp liên quan": o && st !== 'Chưa xảy ra' ? (o['Hiệu ứng hồ điệp liên quan'] || []) : [] };
    }
    g['Màn'] = loc['Tên chỉ dẫn'];
    g['Nguồn gốc'] = loc['Nguồn gốc'];
    g['Sự kiện'] = events;
    if (loc['Khóa màn']) g['Khóa màn'] = loc['Khóa màn'];
    else delete g['Khóa màn'];
    if (!g['Sự kiện hiện tại'] || !events[g['Sự kiện hiện tại']]) {
      const first = Object.entries(events).find(([, e]) => e['Trạng thái'] === 'Chưa xảy ra');
      g['Sự kiện hiện tại'] = first ? first[0] : null;
    }
    return s;
  }
  async function manualSwitchAct(targetAct, syncDate) {
    if (busy() || (D.documentElement && D.documentElement.hasAttribute('data-dlc-ended'))) {
      status.note = 'AI đang tạo hoặc đã kết cục, tạm chưa thể đổi màn.';
      return;
    }
    const at = latestFloorInfo();
    if (!at) { status.note = 'Tầng mới nhất chưa có biến, không thể đổi màn thủ công.'; return; }
    const s = at.data.stat_data;
    s['Chỉ dẫn nguyên tác'] = s['Chỉ dẫn nguyên tác'] && typeof s['Chỉ dẫn nguyên tác'] === 'object' ? s['Chỉ dẫn nguyên tác'] : { "Màn": null, "Nguồn gốc": 'Không', "Sự kiện hiện tại": null, "Sự kiện": {} };
    if (!targetAct) {
      delete s['Chỉ dẫn nguyên tác']['Khóa màn'];
    } else if (targetAct === 'Giữa các màn' || targetAct === '幕间') {
      s['Chỉ dẫn nguyên tác']['Khóa màn'] = 'Giữa các màn';
      s['Chỉ dẫn nguyên tác']['Sự kiện hiện tại'] = null;
    } else {
      const hit = findAct(ACT_INDEX, targetAct);
      if (!hit) { status.note = `Không tìm thấy mục màn: ${targetAct}`; return; }
      s['Chỉ dẫn nguyên tác']['Khóa màn'] = hit['Tên'];
      s['Chỉ dẫn nguyên tác']['Sự kiện hiện tại'] = null;
      if (syncDate && isNum(hit['Khởi đầu'])) s['Thời không']['Ngày giới ngoại'] = fmtDate(hit['Khởi đầu']);
    }
    let refreshed = false;
    try {
      if (typeof W.__DL_REFRESH_DERIVED__ === 'function') { W.__DL_REFRESH_DERIVED__(s); refreshed = true; }
    } catch (_) { /* 派生留待下轮 */ }
    if (!refreshed) syncGuideInPlace(s);
    const M = window.Mvu || W.Mvu;
    if (M && typeof M.replaceMvuData === 'function') await M.replaceMvuData(at.data, { type: 'message', message_id: at.floor });
    else await need('replaceVariables')(at.data, { type: 'message', message_id: at.floor });
    const r = await sync({ force: true });
    status.note = (!targetAct ? 'Đã khôi phục tự động định vị màn theo Ngày giới ngoại.' : targetAct === 'Giữa các màn' ? 'Đã chuyển thủ công vào giai đoạn chuyển tiếp «Giữa các màn».' : `Đã khóa màn thủ công tới «${targetAct}»${syncDate ? ' (đã đồng bộ Ngày giới ngoại)' : ''}.`) + ' ' + noteOf(r);
  }
  function render() {
    if (!panel || panel.hidden) return;
    const s = settings(), plan = status.plan, wp = status.wp;
    const latestStat = latest(false).stat;
    const curPin = latestStat && latestStat['Chỉ dẫn nguyên tác'] && typeof latestStat['Chỉ dẫn nguyên tác']['Khóa màn'] === 'string' ? latestStat['Chỉ dẫn nguyên tác']['Khóa màn'] : '';
    const curPart = (plan && plan['Phần']) || (latestStat && latestStat['Thời không'] && latestStat['Thời không']['Phần hiện tại']) || '';
    const body = el('div', { class: 'body' });
    body.append(
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: 'Tự động đóng mở' }),
        el('button', { class: 'tg', 'aria-pressed': String(s.auto), onclick: () => act(async () => { await saveSettings({ [KEY_AUTO]: !s.auto }); status.note = !s.auto ? noteOf(await sync()) : 'Tự động đã tắt: từ nay không sửa sách thế giới nữa.'; }) }, el('i'), s.auto ? 'Bật' : 'Tắt')),
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: 'Mở thêm mấy màn sau điểm neo' }),
        el('div', { class: 'seg', role: 'group' }, [0, 1, 2, 3, 4].map((k) => el('button', { 'aria-pressed': String(k === s.n), onclick: () => act(async () => { await saveSettings({ [KEY_N]: k }); status.note = s.auto ? noteOf(await sync()) : (await inspect(), ''); }) }, String(k))))),
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: 'Nhắc khi cửa sổ di chuyển' }),
        el('button', { class: 'tg', 'aria-pressed': String(s.hint), onclick: () => act(() => saveSettings({ [KEY_HINT]: !s.hint })) }, el('i'), s.hint ? 'Bật' : 'Tắt')));
    body.append(el('h6', { text: curPin ? 'Màn điểm neo (đang khóa màn thủ công)' : 'Màn điểm neo' }));
    if (!plan) body.append(el('p', { class: 'src', text: status.busy ? 'Đang đọc……' : 'Không nhận ra màn hiện tại (trong biến không có màn hiện tại và ngày bên ngoài, hồi đáp mới nhất cũng không có thẻ màn <story>).' }));
    else {
      const from = curPin === 'Giữa các màn' ? 'Đang khóa thủ công vào giai đoạn tự do «Giữa các màn»' : curPin ? 'Đang khóa màn thủ công (hoàn tất sự kiện màn này sẽ tự chuyển tiếp)' : { Biến: 'Lấy từ biến Thời không.Màn hiện tại', "Ngày tháng": 'Ước định theo ngày bên ngoài (Màn hiện tại trống: tiền sử hoặc giữa các màn)', story: 'Lấy từ thẻ màn <story> của hồi đáp mới nhất (trong biến không có Thời không)' }[plan.Nguồn];
      body.append(el('div', { text: curPin === 'Giữa các màn' ? 'Giữa các màn (chuyển tiếp tự do)' : plan['Điểm neo'].Tên }), el('div', { class: 'src', text: `${PART_TITLE[plan.Phần] || plan.Phần} · ${from}` }));
      const bkObj = curPart ? (ACT_INDEX['Phần'] || []).find((b) => b['Tên'] === curPart) : null;
      if (bkObj) {
        const allActs = [...(bkObj['Tiền sử'] || []), ...(bkObj['Chính truyện'] || [])];
        const pians = [...new Set(allActs.map((a) => actPian(a[0])).filter(Boolean))];
        const curActName = (latestStat && latestStat['Thời không'] && latestStat['Thời không']['Màn hiện tại']) || plan['Điểm neo']['Tên'] || '';
        if (!pickPian || !pians.includes(pickPian)) pickPian = actPian(curActName) || pians[0] || '';
        const actsInPian = allActs.filter((a) => actPian(a[0]) === pickPian);
        if (!pickAct || (pickAct !== 'Giữa các màn' && !actsInPian.some((a) => a[0] === pickAct))) {
          pickAct = actsInPian.some((a) => a[0] === curActName) ? curActName : (actsInPian[0] ? actsInPian[0][0] : 'Giữa các màn');
        }
        const pianSel = el('select', { 'aria-label': 'Chọn thiên', onchange: (e) => { pickPian = e.target.value; pickAct = ''; render(); } },
          pians.map((pn) => el('option', { value: pn, selected: pn === pickPian ? true : null, text: pn })));
        const actSel = el('select', { 'aria-label': 'Chọn màn đích', onchange: (e) => { pickAct = e.target.value; render(); } },
          ...actsInPian.map((a) => el('option', { value: a[0], selected: a[0] === pickAct ? true : null, text: `${a[0].includes('·') ? a[0].split('·').slice(1).join('·') : a[0]} (${fmtDate(a[1]).replace(/ Kỷ nguyên DxD$/u, '')})` })),
          el('option', { value: 'Giữa các màn', selected: pickAct === 'Giữa các màn' ? true : null, text: '── Giữa các màn (tự do, không gắn sự kiện) ──' }));
        body.append(el('div', { class: 'pin-box' },
          el('span', { class: 'src', text: 'Đổi màn thủ công (trong phần hiện tại, mặc định giữ nguyên Ngày giới ngoại)' }),
          pianSel,
          actSel,
          pickAct !== 'Giữa các màn' ? el('button', { class: 'tg', 'aria-pressed': String(pickSyncDate), onclick: () => { pickSyncDate = !pickSyncDate; render(); } }, el('i'), 'Đồng thời chỉnh Ngày giới ngoại về ngày đầu màn') : null,
          el('div', { class: 'pin-acts' },
            el('button', { class: 'pin-btn', disabled: status.busy ? true : null, onclick: () => act(() => manualSwitchAct(pickAct, pickSyncDate)) }, 'Đổi & khóa màn'),
            curPin ? el('button', { class: 'pin-btn sub', disabled: status.busy ? true : null, onclick: () => act(() => manualSwitchAct('', false)) }, 'Khôi phục tự động') : null)));
      }
      const miss = new Set((wp && wp['Thiếu màn']) || []);
      body.append(el('h6', { text: `Cửa sổ cốt truyện · ${plan.Màn.length} màn` }),
        el('ol', {}, plan.Màn.map((n) => el('li', { class: (n === plan['Điểm neo'].Tên ? 'me ' : '') + (miss.has(n) ? 'miss' : '') }, n, miss.has(n) ? el('small', { text: 'Không có trong sách thế giới' }) : null))),
        el('h6', { text: 'Chỉ mục chương cốt truyện' }), el('ul', {}, plan['Chỉ mục'].map((n) => el('li', { text: n }))));
    }
    if (status.open) {
      const want = new Set(plan ? plan.Màn.concat(plan['Chỉ mục']) : []);
      const extra = status.open.filter((n) => !want.has(n));
      if (extra.length) body.append(el('h6', { text: 'Mục màn đang mở thêm' }), el('ul', {}, extra.map((n) => el('li', { text: n }))));
    }
    body.append(el('h6', { text: 'Mục nhân vật' }),
      el('p', { class: 'src', text: status.people ? `Chỉ mở ${status.people.Phần}: ${status.people['Đang mở']} mục (thiết lập nhân vật và tổng quan nhân vật, không chịu ảnh hưởng bởi công tắc tự động)` : 'Chưa biết phần hiện tại, mục nhân vật không đụng.' }));
    body.append(el('h6', { text: 'Thế giới quan' }),
      el('p', { class: 'src', text: status.world
        ? `Đang bật ${status.world.Phần} & Chung (${status.world['Đang bật']} mục)${status.world['Thường trực'].length ? ` · Đèn xanh dương thường trực: ${status.world['Thường trực'].join(', ')}` : (status.world['Địa điểm'] ? ` · Địa điểm (${status.world['Địa điểm']}) chưa khớp mục khu vực nào` : '')}`
        : 'Chưa biết phần hiện tại, mục thế giới quan không đụng.' }));
    if (status.core && (status.core['Cốt lõi'] || status.core['Đang bật'])) {
      const cInfo = coreInfoOf(status.core['Cốt lõi'], W);
      const cTitle = status.core['Cốt lõi'] ? ((cInfo && (cInfo['Tên đầy đủ'] || cInfo['全名'])) || status.core['Cốt lõi']) : '';
      body.append(el('h6', { text: 'Cốt lõi tự sự' }),
        el('p', { class: 'src', text: status.core['Cốt lõi'] ? `${cTitle}: đang bật ${status.core['Đang bật']} mục (theo lựa chọn khai cuộc của chat này, không nhìn công tắc tự động)` : 'Chat này chưa chọn Cốt lõi tự sự, mọi mục cốt lõi đang tắt.' }));
    }
    if (status.gf && (status.gf['Bàn tay vàng'] || status.gf['Đang bật'])) {
      const gId = status.gf['Bàn tay vàng'];
      body.append(el('h6', { text: 'Bàn tay vàng' }),
        el('p', { class: 'src', text: gId ? `${gId}: đang bật ${status.gf['Đang bật']} mục (theo lựa chọn khai cuộc của chat này, không nhìn công tắc tự động)` : 'Chat này chưa chọn Bàn tay vàng, mọi mục bàn tay vàng đang tắt.' }));
    }
    if (status.sect && (status.sect['Đang bật'] || status.hasSect)) {
      body.append(el('h6', { text: 'Quyến thuộc & Huyết mạch' }),
        el('p', { class: 'src', text: `Tra cứu nhanh Quyến thuộc: ${status.sect['Đang bật'] ? 'đang bật' : 'đang tắt'} (theo chat hiện tại)` }));
    }
    if (status.expr) {
      body.append(el('h6', { text: 'Biểu cảm sai phân' }),
        el('p', { class: 'src', text: `Bổ sung định dạng · Biểu cảm sai phân: ${status.expr['Đang bật'] ? 'đang bật' : 'đang tắt'} (cài đặt trong Thanh trạng thái › Cài đặt)` }));
    }
    if (!status.book) body.append(el('p', { class: 'note', text: 'Thẻ này chưa liên kết sách thế giới, không thể đóng mở mục màn.' }));
    body.append(el('p', { class: 'note', text: status.note || '' }));
    const go = el('button', { class: 'go', disabled: status.busy ? true : null, onclick: () => act(async () => { status.note = noteOf(await sync({ force: true })); }) }, status.busy ? 'Đang tính lại……' : 'Tính lại theo tầng hiện tại');
    panel.replaceChildren(
      el('header', {}, el('b', { text: 'Cửa sổ cốt truyện' }), el('button', { class: 'x', 'aria-label': 'Đóng', title: 'Đóng', onclick: () => togglePanel(false) }, '×')),
      body, el('footer', {}, go));
  }
  async function act(fn) {
    status.busy = true; status.note = ''; render();
    try { await run(fn); } catch (e) { status.note = `Đã xảy ra lỗi: ${(e && e.message) || e}`; }
    status.busy = false; render();
  }
  function togglePanel(force) {
    if (!panel) {
      let st = D.getElementById('dlw-style');
      if (!st) { st = D.createElement('style'); st.id = 'dlw-style'; D.head.append(st); }
      st.textContent = CSS;
      panel = el('section', { id: 'dlw-panel', role: 'dialog', 'aria-label': 'Cửa sổ cốt truyện', hidden: true });
      panel.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') togglePanel(false); });
      layer = el('div', { id: 'dlw-layer', hidden: true }, panel);
      D.body.append(layer);
    }
    const show = force == null ? panel.hidden : force;
    panel.hidden = !show;
    layer.hidden = !show;
    if (show) { status.note = ''; status.busy = true; render(); run(() => inspect(false)).then(() => { status.busy = false; render(); }); }
  }

  // ───────── Khi nào tính ─────────
  let generating = false, startedAt = 0, timer = 0;
  const isGen = () => { const v = D.body && D.body.dataset && D.body.dataset.generating; return v === undefined ? null : v === 'true'; };
  const busy = () => generating && (Date.now() - startedAt < START_GRACE || isGen() !== false);
  const cancel = () => { if (timer) { W.clearTimeout(timer); timer = 0; } };
  function schedule(delay = 120) {
    if (destroyed) return;
    cancel();
    timer = W.setTimeout(() => { timer = 0; if (!busy()) run(() => sync()).then(render); }, delay);
  }
  function onStart(type, _opts, dryRun) {
    if (dryRun || type === 'quiet') return undefined;
    generating = true; startedAt = Date.now(); cancel();
    const task = run(() => sync({ skipTail: SKIP_TAIL.has(type) })).then(render);
    return Promise.race([task, new Promise((r) => W.setTimeout(r, START_WAIT))]);
  }
  const settle = () => { generating = false; schedule(); };function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancel();
    for (const s of stops.splice(0)) { try { s(); } catch (_) { /* Đã hủy đăng ký */ } }
    if (layer) layer.remove();
    const st = D.getElementById('dlw-style');
    if (st) st.remove();
    try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) { /* Trang chính đã đóng */ }
  }
  function start() {
    try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* Thực thể cũ đã mất hiệu lực */ }
    W[GLOBAL] = { destroy, sync: (o) => run(() => sync(o)), status: () => ({ ...status, settings: settings() }), open: () => togglePanel(true), index: () => ACT_INDEX, syncGuide: syncGuideInPlace };
    on('GENERATION_STARTED', onStart);
    on('GENERATION_ENDED', settle);
    on('GENERATION_STOPPED', settle);
    on('CHAT_CHANGED', () => { lastAnchor = null; settle(); });
    for (const k of ['MESSAGE_RECEIVED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED']) on(k, () => { if (!busy()) schedule(); });
    const mvuOn = () => { const m = window.Mvu || W.Mvu; if (m && m.events) listen(m.events.VARIABLE_UPDATE_ENDED, () => { if (!busy()) schedule(); }); };
    if (window.Mvu || W.Mvu) mvuOn();
    else { try { const w = api('waitGlobalInitialized'); if (w) Promise.resolve(w('Mvu')).then(mvuOn, () => {}); } catch (_) { /* Không có MVU thì chỉ dựa vào sự kiện quán rượu */ } }
    try { const ev = api('getButtonEvent'); if (ev) listen(ev(BUTTON), () => togglePanel()); } catch (_) { /* Không có giao diện nút bấm */ }
    const onWsChange = () => { if (!busy()) schedule(); };
    for (const evName of ['dl-workshop-changed', 'dl-ext-registry-changed', 'dl-expr-changed', 'dl-avatars-ready']) {
      try { W.addEventListener(evName, onWsChange); stops.push(() => W.removeEventListener(evName, onWsChange)); } catch (_) {}
    }
    schedule(0);
  }
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error(`[${NAME}] Khởi động thất bại`, e); }
})();
// DXD-VN-REMOTE-END

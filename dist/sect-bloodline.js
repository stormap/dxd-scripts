// DXD-VN-REMOTE sect-bloodline.js 2.6.2
// DxD Quyến Thuộc Huyết Mạch (Quyến Thuộc · Huyết Mạch · Thành Tựu · Truyền Thừa Đổi Đời)
;(function () {
'use strict';

/* Biến số DxD · Quy tắc dùng chung (hàm thuần túy, không chạm vào z, không chạm vào máy chủ)
 * Khi build sẽ ghép nguyên văn vào script ZOD; khi test sẽ nạp bằng vm.
 * Căn cứ trị số: Quyết định thiết kế.md §4, §5, §9; Khảo cứu A, B, C. Sửa quy tắc phải sửa Quyết định thiết kế trước, rồi mới sửa ở đây.
 */

// ───────── Công cụ nhỏ ─────────
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const entriesOf = (o) => (isObj(o) ? Object.entries(o) : []);

const CN_DIGIT = '0123456789';
// Chữ số từ 0–9999 (đủ dùng để hiển thị niên hạn, điểm số)
function cnSmall(n) {
  n = Math.floor(n);
  if (n === 0) return 'không';
  const units = [['nghìn ', 1000], ['trăm ', 100], ['mươi ', 10]];
  let out = '', zero = false;
  for (const [u, base] of units) {
    const d = Math.floor(n / base) % 10;
    if (d) { if (zero) out += 'lẻ '; out += (d === 1 && u === 'mươi ' && !out ? '' : CN_DIGIT[d]) + u; zero = false; }
    else if (out) zero = true;
  }
  const last = n % 10;
  if (last) out += (zero ? 'lẻ ' : '') + CN_DIGIT[last];
  return out;
}
function cnNumber(n) {
  n = Math.round(n);
  if (n < 10000) return cnSmall(n);
  const wan = Math.floor(n / 10000), rest = n % 10000;
  if (wan >= 10000) return cnNumber(Math.floor(wan / 10000)) + ' ức ' + (wan % 10000 ? cnSmall(wan % 10000) + ' vạn ' : '');
  return cnSmall(wan) + ' vạn ' + (rest ? (rest < 1000 ? 'lẻ ' : '') + cnSmall(rest) : '');
}

// "3.2 vạn" "mười vạn năm" "32000" "hai mươi vạn" → số; không nhận ra trả về null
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
  let m = s.match(/^(-?\d+(?:\.\d+)?)\s*(nghìn|ngàn|vạn|triệu|ức)?$/iu);
  if (m) {
    const u = (m[2] || '').toLowerCase();
    const mul = u === 'nghìn' || u === 'ngàn' ? 1e3 : u === 'vạn' ? 1e4 : u === 'triệu' ? 1e6 : u === 'ức' ? 1e8 : 1;
    return Number(m[1]) * mul;
  }
  m = s.match(/^(-?\d+(?:\.\d+)?)\s*vạn\s*(\d+)$/iu);
  if (m) return Number(m[1]) * 1e4 + Number(m[2]);
  return parseCnInt(s);
}

// ───────── Ngày Kỷ nguyên DxD ─────────
// Khóa ngày = năm×10000 + tháng×100 + ngày; "Trước N năm" là năm âm. Chỉ dùng để so sánh trước sau.
// Ngày Kỷ nguyên DxD: cách viết chuẩn là “Ngày 11 tháng 03 năm 2644 Kỷ nguyên DxD” / “Ngày 07 tháng 06 năm 97346 trước Kỷ nguyên DxD”;
// khoảng thời gian: “Ngày 07 tháng 06 năm 97346 trước Kỷ nguyên DxD đến ngày 06 tháng 06 năm 2655”. Vẫn đọc được các kiểu cũ (“Kỷ nguyên DxD 2644 năm 03 tháng 11 ngày”).
function parseViDate(text) {
  const raw = String(text == null ? '' : text).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).trim();
  const mCn = raw.replace(/\s+/g, '').replace(/^斗罗历/u, '').match(/^(前)?(\d{1,9})年(\d{1,2})月(\d{1,2})日$/u);
  if (mCn) return { bc: !!mCn[1], y: +mCn[2], m: +mCn[3], d: +mCn[4] };
  const s = raw.replace(/\s+/g, ' ').toLowerCase();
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
// Đổi qua lại giữa khóa ngày và số thứ tự ngày dương lịch (dùng tính bộ đếm ngược Tử kiếp, thời hạn sau khai cuộc)
function dayNo(k) {
  const [y0, m, d] = splitKey(k);
  const y = y0 - (m <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
}
function keyOfDay(n) {
  const era = Math.floor(n / 146097), doe = n - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return (yoe + era * 400 + (m <= 2 ? 1 : 0)) * 10000 + m * 100 + d;
}
const addDays = (k, n) => keyOfDay(dayNo(k) + n);

const PARTS = Object.freeze(['Tiền Truyện', 'DxD Đầu', 'DxD Sau', 'Shin DxD']);
const PART_START = Object.freeze({ "Tiền Truyện": 20050401, "DxD Đầu": 20090401, "DxD Sau": 20090901, "Shin DxD": 20100401 });
// Phần hiện tại: rơi vào sau điểm khởi đầu của phần nào, trước điểm khởi đầu của phần tiếp theo; trước điểm khởi đầu Tiền Truyện cũng tính là Tiền Truyện (Tiền sử)
function partOf(key) {
  if (!isNum(key)) return null;
  if (key >= PART_START['Shin DxD']) return 'Shin DxD';
  if (key >= PART_START['DxD Sau']) return 'DxD Sau';
  if (key >= PART_START['DxD Đầu']) return 'DxD Đầu';
  return 'Tiền Truyện';
}
const partNo = (p) => PARTS.indexOf(p);
function partEnd(index, part) {
  const b = ((index && index['Phần']) || []).find((x) => x['Tên'] === part);
  return b && b['Chính truyện'] && b['Chính truyện'].length ? Math.max(...b['Chính truyện'].map((a) => a[2])) : null;
}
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

// ───────── Chỉ dẫn nguyên tác: định vị Màn hiện tại theo Ngày giới ngoại ─────────
// Định dạng mục lục (do build['py tạo']): { "Phần": [{ Tên, "Thiên Tiền Sử", "Tiền sử": [[Tên màn, Khởi đầu, Kết thúc, Việc]], "Chính truyện": [[Tên màn, Khởi đầu, Kết thúc, Việc]] }] }
// Việc = [[Mã sự kiện, Khởi đầu, Kết thúc, Tiêu đề]]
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
 * @param index  Mục lục màn
 * @param key    Khóa ngày giới ngoại
 * @param prev   { "Màn": Tên chỉ dẫn lần trước, "Sự kiện": {id: {"Trạng thái"}} }, dùng để thúc đẩy lần lượt các màn bắt đầu cùng một ngày
 */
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

  // Người chơi khóa màn thủ công (v2.4.0 / upstream 3.6.0): ghim màn tiền sử, chính truyện hoặc chuyển tiếp Giữa các màn
  if (manualPin === 'Giữa các màn') {
    let nextAct = acts[0][0];
    let pian = actPian(nextAct);
    if (isNum(key)) {
      const idx = acts.findIndex((a) => a[1] > key);
      if (idx >= 0) {
        nextAct = acts[idx][0];
        pian = actPian(acts[Math.max(0, idx - 1)][0]);
      } else {
        nextAct = nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null;
        pian = actPian(acts[acts.length - 1][0]);
      }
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
        if (pCur + 1 < preList.length) {
          pCur += 1;
        } else {
          const firstMain = acts[0];
          return {
            "Nguồn gốc": 'Màn hiện tại', "Thiên": actPian(firstMain[0]), "Màn": firstMain[0],
            "Màn tiếp theo": acts[1] ? acts[1][0] : (nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null),
            "Tên chỉ dẫn": firstMain[0], "Sự kiện": firstMain[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
            "Khóa màn": firstMain[0],
          };
        }
      }
      const pAct = preList[pCur];
      const pNext = preList[pCur + 1] ? preList[pCur + 1][0] : acts[0][0];
      return {
        "Nguồn gốc": 'Thiên Tiền Sử', "Thiên": actPian(pAct[0]) || book['Thiên Tiền Sử'], "Màn": pAct[0], "Màn tiếp theo": pNext,
        "Tên chỉ dẫn": pAct[0], "Sự kiện": pAct[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
        "Khóa màn": pAct[0],
      };
    }
    let mCur = pinHit.idx;
    if (isSettledAll(acts[mCur])) {
      if (mCur + 1 < acts.length) {
        mCur += 1;
      } else {
        return nextBook && nextBook['Chính truyện'].length && isNum(key)
          ? prehistoryLoc(nextBook, key)
          : { "Nguồn gốc": 'Giữa các màn', "Thiên": actPian(acts[mCur][0]), "Màn": null, "Màn tiếp theo": nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null, "Tên chỉ dẫn": null, "Sự kiện": [], "Khóa màn": null };
      }
    }
    const mAct = acts[mCur];
    return {
      "Nguồn gốc": 'Màn hiện tại', "Thiên": actPian(mAct[0]), "Màn": mAct[0],
      "Màn tiếp theo": acts[mCur + 1] ? acts[mCur + 1][0] : (nextBook && nextBook['Chính truyện'][0] ? nextBook['Chính truyện'][0][0] : null),
      "Tên chỉ dẫn": mAct[0], "Sự kiện": mAct[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
      "Khóa màn": mAct[0],
    };
  }

  if (!isNum(key)) return { ...EMPTY_LOC };
  if (key < acts[0][1]) return prehistoryLoc(book, key);
  let last = 0;
  for (let lo = 0, hi = acts.length - 1; lo <= hi;) {
    const mid = (lo + hi) >> 1;
    if (acts[mid][1] <= key) { last = mid; lo = mid + 1; } else hi = mid - 1;
  }
  // Khoảng thời gian của các màn chồng chéo lên nhau (sự kiện dài kéo dài "thời gian màn này"). Quy tắc thúc đẩy:
  // Xuất phát từ màn của lượt trước (nếu không có thì xuất phát từ màn đầu tiên trong nhóm cùng ngày chứa "màn cuối cùng có ngày bắt đầu ≤ ngày giới ngoại"),
  // màn này đã trôi qua hoàn toàn, hoặc các sự kiện đến hạn của nó đều đã có kết quả, thì mới thúc đẩy sang màn tiếp theo; xa nhất là tới màn cuối cùng có ngày bắt đầu ≤ ngày giới ngoại.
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
      // Giữa hai phần: dùng Thiên Tiền Sử của phần tiếp theo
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

// Bảng thời gian cấp Thiên (dùng để AI định ngày khi Ngày giới ngoại chưa được thiết lập)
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

// ───────── Thang đo sức mạnh & Chiến lực 2.0.0 / 3.1.0 ─────────
const GOD_LEVEL = Object.freeze({ "Thần Sứ": 99, "Thần Linh Hạ Vị": 100, "Thần Linh Trung Vị": 110, "Chủ Thần Hệ Thống": 120, "Siêu Thần Đỉnh Phong": 135, "Long Thần Tối Cao": 150 });
const BEAST_POINTS = [[10, 10], [100, 24], [1e3, 44], [1e4, 70], [5e4, 86], [1e5, 95], [1e6, 109]];
const FIERCE_POINTS = [[2e5, 98], [3e5, 100], [4e5, 101], [5e5, 103], [7e5, 105], [8e5, 108], [9e5, 108], [9.9e5, 109], [1e6, 109]];
const NON_COMBAT_BEAST = /(?:Hoàng Kim Long Quân Fafnir|Hoàng Kim Long Quân Fafnir|Fafnir|phi chiến đấu|không giỏi chiến đấu|không có sức chiến đấu|không có lực công kích)/iu;
function isNonCombatBeast(p) {
  if (!p) return false;
  const text = [p['Họ tên'], p['Chủng tộc'], p['Thân phận'], p['Giải thích']].filter(Boolean).join(' ');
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
function linInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (x - x0) / (x1 - x0) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
// Niên hạn tu vi Sinh vật thần thoại → bậc tham khảo bể Ma lực (dùng cho maxSoulPower)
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
// Ba bậc Cấp Thiên Long (chỉ áp dụng cấp 99 phi thần): Chuẩn Thiên Long / Thiên Long Chân Thân / Bán Bộ Long Thần
const LIMIT_TIER_BONUS = Object.freeze({ "Chuẩn Thiên Long": 0, "Thiên Long Chân Thân": 2, "Bán Bộ Long Thần": 4 });
const LIMIT_TIER_POOL = Object.freeze({ "Chuẩn Thiên Long": 80000, "Thiên Long Chân Thân": 110000, "Bán Bộ Long Thần": 150000 });
function limitTierOf(p, part) {
  if (!p || !isNum(p['Cấp bậc Ma lực']) || p['Cấp bậc Ma lực'] !== 99 || isTrueGod(p)) return null;
  const t = p['Cực hạn giai vị'];
  return Object.prototype.hasOwnProperty.call(LIMIT_TIER_BONUS, t) ? t : null;
}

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

// ───────── Danh hiệu, Ngưỡng tiếp theo, Cảnh giới Tinh thần lực ─────────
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
  
  const peak = part === 'Tiền Truyện' ? 'Thiên Long Đỉnh Phong' : 'Cấp Thiên Long';
  if (L >= 99) { const lt = limitTierOf(p, part); return lt ? peak + ' · ' + lt : peak; }
  if (L >= 95) return part === 'Tiền Truyện' ? 'Cấp Chủ Thần' : 'Siêu Việt Giả';
  // Khi kẹt ở cấp tròn chục, đã lấy được Ấn thức tỉnh tiếp theo thì tính là bước vào bậc tiếp theo (cấp 30 ba hoàn = Trung Cấp Thực Chiến)
  const idx = Math.max(Math.ceil(L / 10) - 1, Math.min(ringCount(p), Math.floor(L / 10)));
  return TITLES[clampN(idx, 0, 9)];
}
const RING_ORD = ['', 'Nhất', 'Nhị', 'Tam', 'Tứ', 'Ngũ', 'Lục', 'Thất', 'Bát', 'Cửu', 'Thập'];
function ringCount(p) {
  let n = 0;
  for (const [, w] of entriesOf(p['Thần Khí'])) {
    if (!w || w['Hình thái'] === 'Huyết mạch') continue;
    n = Math.max(n, (w['Ấn thức tỉnh'] || []).filter((r) => r && !r['Thần cấp']).length);
  }
  return n;
}
function heroBottleneck(p) {
  const L = p['Cấp bậc Ma lực'];
  if (!isNum(L) || isTrueGod(p)) return null;
  if (L >= 90) return 99;
  const rings = ringCount(p);
  const expectedCap = (rings + 1) * 10;
  if (expectedCap >= L) return Math.min(90, expectedCap);
  return L % 10 === 0 ? L : Math.min(90, Math.ceil(L / 10) * 10);
}
function ringHurdle(p, part) {
  const L = p['Cấp bậc Ma lực'];
  const peak = part === 'Tiền Truyện' ? 'Thiên Long Đỉnh Phong' : 'Cấp Thiên Long';
  const seat = p['Thần đồ'] && p['Thần đồ']['Thần vị'];
  if (!isNum(L)) {
    const y = p['Niên hạn tu vi'];
    if (!isNum(y)) return null;
    if (y < 1e5) return { "Cấp độ": null, "Giải thích": `Thiên kiếp mười vạn năm · Còn thiếu ${cnNumber(1e5 - y)} năm` };
    if (y < 1e6) return { "Cấp độ": null, "Giải thích": p['Cổ Long Vương'] ? 'Thiên kiếp tiếp theo · Tiến tới triệu năm' : 'Thiên kiếp mười vạn năm đã tới · Vượt qua sẽ thành Cổ Long Vương' };
    return { "Cấp độ": null, "Giải thích": 'Triệu năm · Cận thần' };
  }
  if (seat) return { "Cấp độ": null, "Giải thích": 'Đã thành thần · Thăng cấp Thần giai theo cốt truyện' };
  if (L >= 99) {
    const lt = limitTierOf(p, part);
    if (lt === 'Chuẩn Thiên Long') return { "Cấp độ": 99, "Giải thích": `Cấp 99 · ${peak} · Thiên Long Chân Thân (lĩnh ngộ sơ hình pháp tắc)` };
    if (lt === 'Thiên Long Chân Thân') return { "Cấp độ": 99, "Giải thích": `Cấp 99 · ${peak} · Bán Bộ Long Thần (đỉnh cao phàm trần)` };
    if (lt === 'Bán Bộ Long Thần') return { "Cấp độ": null, "Giải thích": 'Cấp 99 · Bán Bộ Long Thần đỉnh phong; muốn lên nữa cần kế thừa Thần vị' };
    return { "Cấp độ": null, "Giải thích": `Cấp 99 · ${peak} (Chuẩn Thiên Long → Thiên Long Chân Thân → Bán Bộ Long Thần); muốn lên nữa cần kế thừa Thần vị` };
  }
  if (L >= 90) return { "Cấp độ": 99, "Giải thích": `Cấp 99 · ${peak}; muốn lên nữa cần Thần vị` };
  const rings = ringCount(p);
  let T = Math.max(10, Math.ceil(L / 10) * 10);
  while (rings >= T / 10 && T < 90) T += 10;
  const need = T / 10;
  return { "Cấp độ": T, "Giải thích": `Bình cảnh cấp ${T} · Cần Đệ ${RING_ORD[need] || need} Ấn Thức Tỉnh` };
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
  if (r['Thần cấp']) return 'Thần kim';
  if (r['Cổ Long Vương']) return 'Cam kim';
  const y = r['Niên hạn'];
  if (!isNum(y)) return 'Đặc biệt'; // Huyết mạch Ấn thức tỉnh v.v. không tính theo niên hạn, hiển thị xem Màu đặc biệt
  if (y >= 1e6) return 'Kim';
  if (y >= 1e5) return 'Đỏ';
  if (y >= 1e4) return 'Đen';
  if (y >= 1e3) return 'Tím';
  if (y >= 100) return 'Vàng';
  return 'Trắng';
}
const goldLines = (r, color) => (color === 'Đỏ' && isNum(r['Niên hạn']) ? Math.floor(r['Niên hạn'] / 1e5) : 0);

// ───────── Hảo cảm ─────────
const AFFECTION_STAGES = Object.freeze([
  [-151, 'Không đội trời chung'], [-101, 'Thù thị'], [-51, 'Địch ý'], [-21, 'Đề phòng'], [20, 'Người dưng'],
  [50, 'Thân thiện'], [100, 'Tin tưởng'], [150, 'Thân cận'], [Infinity, 'Sinh tử chi giao'],
]);
function affectionStage(v) {
  if (!isNum(v)) return 'Người dưng';
  if (v <= -151) return 'Không đội trời chung';
  for (const [hi, name] of AFFECTION_STAGES.slice(1)) if (v <= hi) return name;
  return 'Sinh tử chi giao';
}

// ───────── Tầng thời gian ─────────
const LAYERS = Object.freeze(['Lịch sử thực tế', 'Thần Vực', 'Tiểu thế giới', 'Huyễn cảnh', 'Thế giới ảo']);
const DAMAGE_MODE = Object.freeze({ "Lịch sử thực tế": 'Chân thực', "Thần Vực": 'Chân thực', "Tiểu thế giới": 'Chân thực', "Huyễn cảnh": 'Chỉ trừ Tinh thần', "Thế giới ảo": 'Khí huyết hình chiếu' });

// ───────── Bể dung lượng Ma lực / Thần lực thực (ADR 0007) ─────────
const SOUL_POOL_PTS = Object.freeze([
  [0, 20], [10, 100], [20, 240], [30, 500], [40, 1000], [50, 2000], [60, 4000],
  [70, 8000], [80, 15000], [90, 30000], [95, 50000], [99, 80000],
  [100, 150000], [108, 280000], [110, 350000], [120, 800000], [135, 1500000], [150, 2500000], [160, 3500000],
]);
function nicePool(n) {
  const v = Math.max(20, n);
  const step = v < 200 ? 5 : v < 2000 ? 10 : v < 20000 ? 100 : v < 200000 ? 1000 : 5000;
  return Math.round(v / step) * step;
}
function maxSoulPower(p, part) {
  let lv = 0;
  if (p && isNum(p['Cấp bậc Ma lực'])) lv = p['Cấp bậc Ma lực'];
  else if (p && isNum(p['Niên hạn tu vi'])) lv = isNonCombatBeast(p) && p['Niên hạn tu vi'] >= 1e5 ? 100 : beastLevel(p['Niên hạn tu vi'], p['Cổ Long Vương']);
  const seat = p && p['Thần đồ'] && p['Thần đồ']['Thần vị'];
  if (seat && GOD_LEVEL[seat['Thần giai']]) lv = Math.max(lv, GOD_LEVEL[seat['Thần giai']]);
  if (!seat && p && GOD_LEVEL[p['Thần giai']]) lv = Math.max(lv, GOD_LEVEL[p['Thần giai']]);
  const lt = limitTierOf(p, part);
  if (lt && lv === 99) return LIMIT_TIER_POOL[lt];
  return nicePool(linInterp(SOUL_POOL_PTS, Math.max(0, lv)));
}

// ───────── Ví tiền 3 loại tiền minh văn & kiểm tra tiền tệ theo phần (ADR 0007) ─────────
const SOUL_COIN_UNIT = Object.freeze({
  'ma kim': 100, 'kim tệ': 100, 'kim': 100, 'vàng': 100, 'đồng vàng': 100, '金魂币': 100, '金币': 100, '金': 100,
  'ma ngân': 10, 'ngân tệ': 10, 'ngân': 10, 'bạc': 10, 'đồng bạc': 10, '银魂币': 10, '银币': 10, '银': 10,
  'ma đồng': 1, 'đồng tệ': 1, 'đồng': 1, 'ma tệ': 1, 'tổng ma đồng': 1, 'tổng đồng tệ': 1, '铜魂币': 1, '铜币': 1, '铜': 1, '魂币': 1, '铜魂币总计': 1,
});
const PART_CURRENCIES = Object.freeze({
  "Shin DxD": new Set(['Yên Nhật', 'Tín Dụng Minh Giới', 'Điểm Azazel Cup']),
  "DxD Sau": new Set(['Ma Kim']),
});
const MODERN_COIN_ALIAS = Object.freeze({
  'yên nhật': 'Yên Nhật', 'tiền yên nhật': 'Yên Nhật', '联邦币': 'Yên Nhật',
  'tín dụng minh giới': 'Tín Dụng Minh Giới', 'tín dụng minh giới': 'Tín Dụng Minh Giới', '星罗币': 'Tín Dụng Minh Giới',
  'điểm azazel cup': 'Điểm Azazel Cup', 'điểm azazel cup': 'Điểm Azazel Cup', '斗灵币': 'Điểm Azazel Cup',
});
function parseSoulCoinValue(val, defaultCopper = 100) {
  if (isNum(val)) return val * defaultCopper;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[,，]/g, '').replace(/\s+/g, ' ').trim().replace(/^(?:khoảng|gần|hơn|xấp xỉ)\s+/iu, '');
  if (!s) return null;
  const segRe = /(-?\d+(?:\.\d+)?(?:\s*(?:nghìn|ngàn|vạn|triệu|ức))?|(?:một|hai|ba|bốn|tư|năm|sáu|bảy|tám|chín|mười|linh|lẻ|mươi|trăm|nghìn|ngàn|vạn|triệu|ức|\s)+)\s*(?:viên|枚|个|đồng(?=\s+(?:kim|ngân|vàng|bạc)))?\s*(ma kim|ma ngân|ma đồng|kim tệ|ngân tệ|đồng tệ|đồng vàng|đồng bạc|kim|ngân|vàng|bạc|đồng|金魂币|银魂币|铜魂币|金币|银币|铜币|金|银|铜)/giu;
  let sum = 0, matched = '', m;
  while ((m = segRe.exec(s)) !== null) {
    const n = parseAmount(m[1]);
    if (n == null) return null;
    const unitKey = m[2].toLowerCase();
    const u = unitKey.startsWith('kim') || unitKey.includes('vàng') || unitKey.startsWith('金') ? 100 : unitKey.startsWith('ngân') || unitKey.includes('bạc') || unitKey.startsWith('银') ? 10 : 1;
    sum += n * u;
    matched += m[0];
  }
  if (matched && s.replace(segRe, '').trim() === '') return sum;
  const plain = s.replace(/\s*(?:viên|đồng|ma tệ|tệ|枚|个|魂币|币)$/iu, '');
  const n = parseAmount(plain);
  return n == null ? null : n * defaultCopper;
}
function splitCopper(totalCopper) {
  const c = Math.max(0, Math.round(totalCopper || 0));
  return { "Ma Kim": Math.floor(c / 100), "Ma Ngân": Math.floor((c % 100) / 10), "Ma Đồng": c % 10 };
}
function parseModernCoinValue(val) {
  if (isNum(val)) return val;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[,，]/g, '').replace(/\s+/g, ' ').trim()
    .replace(/^(?:khoảng|gần|hơn|xấp xỉ)\s+/iu, '')
    .replace(/\s*(?:yên nhật|tín dụng minh giới|điểm azazel cup|ma tệ|tệ|viên|tờ|đồng|联邦币|星罗币|斗灵币|币|元)$/iu, '');
  return parseAmount(s);
}
function normalizeWallet(raw, part) {
  if (!isObj(raw)) return {};
  const keys = Object.keys(raw);
  if (!keys.length) return {};
  const hasSoulCoin = keys.some((k) => Object.prototype.hasOwnProperty.call(SOUL_COIN_UNIT, String(k).trim().toLowerCase()));
  if (part === 'Tiền Truyện' || part === 'DxD Đầu' || (!part && hasSoulCoin)) {
    let copper = 0, seen = false;
    for (const [k, v] of Object.entries(raw)) {
      const unit = SOUL_COIN_UNIT[String(k).trim().toLowerCase()];
      if (!unit) continue;
      const c = parseSoulCoinValue(v, unit);
      if (c != null) { copper += c; seen = true; }
    }
    return seen ? splitCopper(copper) : { "Ma Kim": 0, "Ma Ngân": 0, "Ma Đồng": 0 };
  }
  if (part && Object.prototype.hasOwnProperty.call(PART_CURRENCIES, part)) {
    const allow = PART_CURRENCIES[part];
    if (!allow.size) return {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      const rawKey = String(k).trim();
      const key = MODERN_COIN_ALIAS[rawKey.toLowerCase()] || rawKey;
      if (!allow.has(key)) continue;
      const n = parseModernCoinValue(v);
      if (n != null) out[key] = (out[key] || 0) + Math.max(0, Math.round(n));
    }
    return out;
  }
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const n = parseModernCoinValue(v);
    if (n != null) out[String(k).trim()] = Math.max(0, Math.round(n));
  }
  return out;
}

// Mục lục màn (dạng rút gọn của Mã nguồn/Mục lục màn/Mục lục màn.json)
const ACT_INDEX = {"Phần":[{"Tên":"Tiền Truyện","Thiên Tiền Sử":"Biên Niên Sử Tam Giới Thiên Tiền Sử","Tiền sử":[["Biên Niên Sử Tam Giới Thiên Tiền Sử · Màn thứ nhất: Đại chiến Ba Thế Lực và sự ngã xuống của Thần",-30000101,-10001231,[[1,-30000101,-23341231,"Ba thế lực Kinh Thánh bùng nổ đại chiến toàn diện"],[2,-23330101,-16681231,"Nhị Thiên Long Ddraig và Albion đại náo chiến trường, hóa thành Longinus"],[3,-16670101,-10001231,"Thần Kinh Thánh và Tứ Đại Ma Vương đồng quy vu tận, thiết lập đình chiến"]]],["Biên Niên Sử Tam Giới Thiên Tiền Sử · Màn thứ hai: Kỷ nguyên số không Minh Giới và cải cách Quân Cờ Ác Quỷ",16000101,19981231,[[1,16000101,16990929,"Sự thức tỉnh của Hoàng tử diệt vong và cuộc gặp gỡ đầu tiên"],[2,16990930,17990630,"Dàn đồng ca héo úa và cơn thịnh nộ của mái tóc đỏ"],[3,17990701,18990331,"Đám mây mù của Vuốt Ác Quỷ và con đường Tu La"],[4,18990401,19981231,"Kế thừa danh hiệu Lucifer và bình minh của trật tự mới"]]],["Biên Niên Sử Tam Giới Thiên Tiền Sử · Màn thứ ba: Bi kịch Kế hoạch Thánh Kiếm và biến cố Ngũ Đại Tông Gia",19990101,20050331,[[1,19990101,20010129,"Bi kịch Himejima Shuri và Akeno gia nhập quyến thuộc Rias"],[2,20010130,20030228,"Thảm án Kế hoạch Thánh Kiếm và lời thề báo thù của Kiba Yuuto"],[3,20030301,20050331,"Biến cố tỷ muội Nekomata: Kuroka bỏ trốn, Koneko mang tên mới"]]]],"Chính truyện":[["Cẩu Thần Sa Ngã Thiên · Màn thứ nhất: Thảm kịch du thuyền và lưỡi kiếm sinh ra trong bóng tối",20060410,20060630,[[1,20060410,20060425,"Cuộc tập kích và sự cứu rỗi sau thảm kịch"],[2,20060426,20060511,"Lưỡi kiếm sinh ra trong bóng tối"],[3,20060512,20060527,"Sự tập hợp của những người sống sót"],[4,20060528,20060612,"Sự lựa chọn tiến sâu vào hang cọp"],[5,20060613,20060630,"Sự thức tỉnh của Cẩu thần sa ngã"]]],["Cẩu Thần Sa Ngã Thiên · Màn thứ hai: Nhẫn Cẩu hiện thân cùng cuộc săn Tứ Hung",20060705,20061025,[[1,20060705,20060801,"Cuộc sống đặc huấn thường ngày của Fallen"],[2,20060802,20060829,"Sự tiếp xúc của Tông gia và chiến tuyến chung"],[3,20060830,20060926,"Trận chiến tranh đoạt Tứ Hung ở ngôi làng trên núi"],[4,20060927,20061025,"Vị thần đêm cực, Dạ Thiên Quang Loạn Nhẫn Cẩu Thần"]]],["Cẩu Thần Sa Ngã Thiên · Màn thứ ba: Tia lửa Himejima và trận huyết chiến Okunoin",20061102,20070320,[[1,20061102,20061128,"Đón năm mới và Ủy viên hội đồng xám"],[2,20061129,20061226,"Cuộc đột kích của Sứ giả Thánh kiếm"],[3,20061227,20070122,"Trận chiến phán xét ở Okunoin"],[4,20070123,20070219,"Đánh thức ngọn lửa vực thẳm"],[5,20070220,20070320,"Tuyên bố hôn ước và khế ước trong bóng tối"]]],["Giao Điểm Định Mệnh Thiên · Màn thứ nhất: Đội Slash Dog thành lập và đêm trước Kuoh",20070401,20081220,[[1,20070401,20081220,"Đội Slash Dog thành lập và đêm trước Kuoh"]]]]},{"Tên":"DxD Đầu","Thiên Tiền Sử":"Học Viện Kuoh Thiên Tiền Sử","Tiền sử":[["Học Viện Kuoh Thiên Tiền Sử · Màn thứ nhất: Hai danh môn Gremory và Sitri trấn giữ Thị trấn Kuoh",20080401,20090407,[[1,20080401,20081002,"Học viện Kuoh mở cửa tuyển nam sinh khóa mới"],[2,20081003,20090407,"Amano Yuuma tỏ tình với Hyoudou Issei trước cổng trường"]]]],"Chính truyện":[["Khởi Nguyên Xích Long Thiên · Màn thứ nhất: Ác quỷ ở dãy nhà cũ và tiếng gầm Xích Long Đế",20090408,20090422,[[1,20090408,20090410,"Cuộc hẹn hò chí mạng và lời hứa tóc đỏ"],[2,20090411,20090414,"Khóa tu hành làm thêm của ác quỷ tân binh"],[3,20090415,20090417,"Thánh nữ lạc lối và tình bạn vượt chủng tộc"],[4,20090418,20090422,"Quyết chiến nhà thờ bỏ hoang: Tiếng gầm đầu tiên của Xích Long Đế"]]],["Khởi Nguyên Xích Long Thiên · Màn thứ hai: Phượng hoàng bất tử của dãy nhà chiến đấu",20090425,20090512,[[1,20090425,20090429,"Vị hôn phu tấn công và vụ cá cược lớn"],[2,20090430,20090505,"Cuộc đọ sức thảm liệt của Rating Game"],[3,20090506,20090512,"Cánh tay hiến tế và Balance Breaker màu đỏ"]]],["Thánh Kiếm Và Hòa Ước Thiên · Màn thứ nhất: Thanh gươm Excalibur dưới ánh trăng sân trường",20090515,20090528,[[1,20090515,20090517,"Cuộc sống thường ngày tan vỡ và bức ảnh định mệnh"],[2,20090518,20090520,"Sứ giả Thánh kiếm tấn công và liên minh mỗi người một ý"],[3,20090521,20090523,"Quyết chiến dưới ánh trăng và sự cộng hưởng của thánh ma"],[4,20090524,20090528,"Kẻ hủy diệt màu trắng và đồng đội mới"]]],["Thánh Kiếm Và Hòa Ước Thiên · Màn thứ hai: Ma cà rồng lớp học ngưng đọng và Hội đàm Tam Phương",20090601,20090616,[[1,20090601,20090605,"Giải trừ cấm kỵ và ngày phụ huynh tham quan"],[2,20090606,20090610,"Cuộc nổi loạn ở Hội nghị thượng đỉnh"],[3,20090611,20090616,"Cuộc đối đầu của túc địch rồng và trận chiến bảo vệ 'vú'"]]],["Đặc Huấn Minh Giới Thiên · Màn thứ nhất: Mèo địa ngục và quyết đấu Gremory đối chiến Sitri",20090701,20090718,[[1,20090701,20090702,"Kỳ nghỉ hè xa cách hiện thực, tiến đến lãnh địa Minh giới"],[2,20090703,20090705,"Thế hệ mới tập hợp, sự cọ xát giữa ước mơ và giai cấp"],[3,20090706,20090708,"Tắm chung suối nước nóng và đặc huấn địa ngục mang sắc thái riêng"],[4,20090709,20090711,"Đột kích trong rừng, nụ hôn/cú chọc thức tỉnh Balance Breaker"],[5,20090712,20090714,"Rating Game của trí lược và nhiệt huyết —— Trận chiến trung tâm mua sắm"],[6,20090715,20090718,"Suy ngẫm sau khi chiến thắng và lời cầu hôn đột ngột"]]],["Đặc Huấn Minh Giới Thiên · Màn thứ hai: Ánh sáng thánh sau nhà thi đấu và Bá Long bạo tẩu",20090720,20090728,[[1,20090720,20090720,"Học sinh chuyển trường và bóng tối của kẻ cầu hôn"],[2,20090721,20090722,"Tấn công khủng bố và kiếp nạn của Thánh nữ"],[3,20090723,20090723,"Chấp niệm sa ngã và ngọn lửa man lực"],[4,20090724,20090725,"Bá vương thức tỉnh và bài ca Nhũ Long"],[5,20090726,20090728,"Khúc vĩ thanh của đại hội thể thao và lời thề"]]],["Đặc Huấn Minh Giới Thiên · Màn thứ ba: Hoàng hôn chư thần Ragnarok sau giờ học",20090730,20090805,[[1,20090730,20090730,"Sự ra đời của Nhũ Long Đế và lời hẹn hò"],[2,20090731,20090731,"Chủ thần Bắc Âu giáng lâm và quá khứ đẫm máu"],[3,20090801,20090801,"Cấu thành và huấn luyện chiến tuyến chung"],[4,20090802,20090802,"Trận chiến Ragnarok"],[5,20090803,20090805,"Nơi chốn mới và nguy cơ tiềm ẩn"]]],["Phong Ba Học Đường Thiên · Màn thứ nhất: Công việc của ác quỷ và những ủy thác kỳ quặc",20090806,20090811,[[1,20090806,20090806,"Khế ước thành công đầu tiên của Ác quỷ (Tình yêu khải giáp)"],[2,20090806,20090807,"Trò hề ở khu rừng sử ma và sự ra đời của Rassei"],[3,20090807,20090808,"Tìm kiếm đạo sư Oppai và câu chuyện cổ tích tái hiện"],[4,20090808,20090809,"Trận đấu tennis ảo ảnh và khải giáp của kỵ sĩ không đầu"],[5,20090809,20090810,"Thực nghiệm của giáo viên địa ngục và trận chiến tiêu diệt phân thân Issei"],[6,20090810,20090811,"Nghi thức truyền thống của gia tộc tóc đỏ vui nhộn (Satan Ranger)"]]],["Phong Ba Học Đường Thiên · Màn thứ hai: Thường ngày ác quỷ trung học: Ảo tưởng và đặc huấn",20090812,20090814,[[1,20090812,20090812,"Công chúa lạc đà tóc đỏ rực lửa"],[2,20090812,20090812,"Chiếc xe đạp bay lên Thiên quốc"],[3,20090812,20090813,"Sự thật về áo giáp trong khu rừng ma quái"],[4,20090813,20090813,"Nôn mửa, tỏi và sự phối hợp chiến thuật"],[5,20090813,20090813,"Vở kịch lớn về thuộc tính của Slime cầu vồng"],[6,20090813,20090814,"Cuộc điều tra ngoại tình bám đuôi Issei"]]],["Phong Ba Học Đường Thiên · Màn thứ ba: Đặc quyền Minh Giới: Tạp chí ảo tưởng và bí mật",20090815,20090817,[[1,20090815,20090815,"Lời hứa buổi sáng và lời cảm ơn của Asia"],[2,20090815,20090815,"Xenovia dư thừa chiến lực và sushi băng chuyền"],[3,20090815,20090816,"Trò chơi cờ bàn Minh giới và đặc quyền của Koneko"],[4,20090816,20090816,"Lớp học nam nhi: Mua sách khiêu dâm và anh hùng cứu mỹ nhân"],[5,20090816,20090816,"Sự dịu dàng của Akeno và quy tắc kỳ diệu của Sơn Miêu Hiên"],[6,20090816,20090817,"Ủy thác đột xuất của Rias và sự bại lộ của Tổng đốc Đọa thiên thần"]]],["Lửa Thử Vàng Kyoto Thiên · Màn thứ nhất: Chuyến dã ngoại Pandemonium nơi cố đô Kyoto",20090818,20090821,[[1,20090818,20090818,"Buổi diễn tập của nắm đấm và lời hứa"],[2,20090818,20090819,"Dị loại ở cố đô và trận chiến đầu tiên"],[3,20090819,20090819,"Phái Anh hùng Khaos Brigade xuất hiện ở cầu Togetsukyo"],[4,20090819,20090820,"Sự thức tỉnh núm vú ở Lâu đài Nijo và Tam Xoa Thăng Biến"],[5,20090820,20090821,"Đường về và dư âm mới"]]],["Lửa Thử Vàng Kyoto Thiên · Màn thứ hai: Trái tim Sư Tử Bael giữa lễ hội trường Kuoh",20090822,20090825,[[1,20090822,20090822,"Buổi biểu diễn anh hùng và kỳ vọng của gia tộc Gremory"],[2,20090822,20090823,"Mẹ của Sairaorg Bael và lời hứa của những người đàn ông"],[3,20090823,20090823,"Đấu xúc xắc khai chiến: Sự giác ngộ của các quyến thuộc"],[4,20090823,20090824,"Chân Hồng thức tỉnh: Xích Long Đế đối đầu Sư tử vương"],[5,20090824,20090825,"Sau khi phân thắng bại: Thăng cấp và lời tỏ tình dưới ánh trăng"]]],["Anh Hùng Phái Tập Kích Thiên · Màn thứ nhất: Kỳ thi thăng cấp Trung cấp và Vô Hạn Long Thần",20090826,20090828,[[1,20090826,20090826,"Khúc dạo đầu của sự thăng cấp và kỳ động dục của Nekomata"],[2,20090826,20090827,"Cuộc tập kích của Phái Anh hùng Khaos Brigade và chất độc của Samael"],[3,20090827,20090827,"Pháo kích của tình yêu và sự thức tỉnh nhũ lực"],[4,20090827,20090828,"Sự kết thúc của Xích Long Đế và những quân cờ bị bỏ lại"]]],["Anh Hùng Phái Tập Kích Thiên · Màn thứ hai: Những anh hùng học phụ đạo và Chân Nữ Hoàng Đỏ",20090829,20090830,[[1,20090829,20090829,"Gremory không có Xích Long Đế"],[2,20090829,20090829,"Phương trình của Ajuka và sự trả thù của Kiba"],[3,20090829,20090829,"Đối đầu ở Minh phủ và Bạch Long Hoàng bạch ngân"],[4,20090829,20090829,"Anh hùng trở về và sự đảo ngược của tên lửa ngực"],[5,20090829,20090830,"Huân chương thăng cấp và cuộc sống thường ngày mới"]]],["Anh Hùng Phái Tập Kích Thiên · Màn thứ ba: Lần đầu tiên chỉ thuộc về cậu giữa bầu trời Minh Giới",20090831,20090831,[[1,20090831,20090831,"Thân thế và cuộc thảo luận về giới tính của Long Thần"],[2,20090831,20090831,"Cuộc hỗn chiến Pandemonium ở trung tâm thương mại"],[3,20090831,20090831,"Lĩnh vực nội y cấm kỵ và khủng hoảng tín ngưỡng"],[4,20090831,20090831,"Phát thanh khiến toàn bộ thành viên chết đứng và nụ cười của Long Thần"]]]]},{"Tên":"DxD Sau","Thiên Tiền Sử":"Hỗn Độn Họa Đoàn Thiên Tiền Sử","Tiền sử":[["Hỗn Độn Họa Đoàn Thiên Tiền Sử · Màn thứ nhất: Sự trỗi dậy của Qlippoth và bóng tối Hoàng Thú 666",20080601,20090831,[[1,20080601,20090831,"Rizevim đánh thức các Tà Long cổ đại và chế tạo Chén Thánh giả"]]]],"Chính truyện":[["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ nhất: Tín hiệu khẩn Issei SOS và sóng gió học đường",20090903,20090914,[[1,20090903,20090904,"Ác quỷ Tokusatsu và thùng giấy bay"],[2,20090905,20090906,"Ác quỷ, Rồng và cảm cúm trang phục y tá"],[3,20090907,20090908,"Sự thức tỉnh trên núi tuyết của Bất tử điểu (?)"],[4,20090909,20090910,"Truyền thuyết rồng biến thái của đại hội thể thao tận thế"],[5,20090911,20090914,"Chuyến kiến tập của hoàng tử và điểm khởi đầu của hậu cung bay"]]],["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ hai: Pháp sư tư vấn hướng nghiệp và hiệp hội Grauzauberer",20090916,20090927,[[1,20090916,20090920,"Cuộc sống thường ngày hỗn loạn và thử thách công sở"],[2,20090921,20090927,"Tà long nhảy múa và lời thề đỏ thắm"]]],["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ ba: Hắc kỵ sĩ nơi ngập nắng và lời tỏ tình đỏ thẫm",20091001,20091013,[[1,20091001,20091002,"Bạo động thử vai thiếu nữ phép thuật"],[2,20091003,20091004,"Sự cứu rỗi của Đỏ và Đỏ thẫm"],[3,20091005,20091006,"Chuyến hành hương Akihabara của cô Thánh"],[4,20091007,20091008,"Đặc huấn địa ngục và bí mật của Đọa thiên sứ"],[5,20091009,20091010,"Khủng hoảng tâm lý của Nhị Thiên Long và chuyến đi của kẻ mạnh"],[6,20091011,20091013,"Kỵ sĩ nơi ngập nắng"]]],["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ tư: Thiên thần chuyển sinh phát cuồng: Bản đa tấu hỗn loạn",20091015,20091021,[[1,20091015,20091015,"ERO bị đánh cắp! Sự kiện đĩa bay tấn công"],[2,20091016,20091016,"Mặt nạ anh trai điên cuồng và nhiệm vụ chụp ảnh đêm khuya"],[3,20091017,20091017,"Nhật ký lang thang của Nhũ Long Đế: Trận chiến quyết định thật giả"],[4,20091018,20091018,"Công việc của thiên thần chuyển sinh và sự phán xét của Nữ hoàng Cơ"],[5,20091019,20091019,"Tắm chung ở Izu! Sự cám dỗ của Nữ hoàng say xỉn"],[6,20091020,20091021,"Tái chiến định mệnh: Ngọn lửa Phượng hoàng trên sân thượng dãy nhà"]]],["Pháp Sư Và Kỵ Sĩ Thiên · Màn thứ năm: Hãy tôn thờ đi! Thiếu nữ Long Thần giáng lâm nhà Hyoudou",20091022,20091028,[[1,20091022,20091022,"Nhân ngư ác quỷ và sự kiện lớn trên bãi biển"],[2,20091022,20091023,"Mối tình ngầm của Hội học sinh và nhật ký làm thay"],[3,20091023,20091024,"Cuộc phiêu lưu lớn của Azazel"],[4,20091024,20091025,"Đền thờ của thiếu nữ Long Thần"],[5,20091025,20091026,"Tu hành ninja và cuộc đại hỗn chiến của yêu quái"],[6,20091026,20091027,"Cuộc đột kích của nữ otaku robot"],[7,20091027,20091028,"Thử thách của Nurarihyon và kỹ năng mới thức tỉnh"]]],["Huyết Tộc Và Bắc Âu Thiên · Màn thứ nhất: Daywalker buổi học ngoại khóa và lâu đài Tepes",20091101,20091112,[[1,20091101,20091102,"Hội nghiên cứu khỏa thân hoang đường và lệnh triệu tập khẩn cấp"],[2,20091103,20091104,"Lẻn vào Romania, diện kiến tân vương Valerie"],[3,20091105,20091106,"Tiến vào lòng đất, tiếng gầm thét của Ma thần Balor"],[4,20091107,20091108,"Ác ý của Qliphoth và sự phản công của Nhị Thiên Long"],[5,20091109,20091112,"Tổ chức D×D thành lập, hướng tới lĩnh vực của Thần"]]],["Huyết Tộc Và Bắc Âu Thiên · Màn thứ hai: Valkyrie thực tập giáo viên và mặt trận Qlippoth",20091115,20091128,[[1,20091115,20091118,"Lời đề nghị làm bạn trai đột ngột"],[2,20091119,20091122,"Phong tỏa ác ý và trận chiến phòng vệ học viện"],[3,20091123,20091128,"Ngục viêm thức tỉnh và sự phản công màu đỏ"]]],["Huyết Tộc Và Bắc Âu Thiên · Màn thứ ba: Thiên thần hài hước đêm Giáng sinh thánh thiện",20091215,20091225,[[1,20091215,20091216,"Vết sẹo cấm kỵ"],[2,20091217,20091219,"Trận đột kích Thiên giới"],[3,20091220,20091221,"Vảy ngược và Cú đấm Xuyên Thấu"],[4,20091222,20091225,"Sự chuyển giao và Lời thề đêm Thánh"]]],["Huyết Tộc Và Bắc Âu Thiên · Màn thứ tư: Thập tự x Khủng hoảng: Khúc dạo đầu của gắn kết",20091226,20091230,[[1,20091226,20091226,"Báu vật của Asia và khế ước quần lót"],[2,20091226,20091227,"Bạn tập của Xích Long Đế và tân tinh của Sitri"],[3,20091227,20091228,"Đạo tu hành linh vật của Sairaorg"],[4,20091228,20091229,"Sự hiệp thương 'vật lý' của Hội học sinh và chấp niệm Gundam của Ma cà rồng"],[5,20091229,20091230,"Chuyến du lịch tốt nghiệp: Xuyên Nhật Bản và sự diệt vong của 'Đoàn Xoáy Nước'"]]],["Quyết Chiến Khải Huyền Thiên · Màn thứ nhất: Thánh kiếm Durandal giữa cuộc tổng tuyển cử Giáo hội",20100105,20100116,[[1,20100105,20100107,"Sự náo động đầu năm mới và thư khiêu chiến"],[2,20100108,20100111,"Sự dịu dàng của anh hùng và phép màu đoàn tụ"],[3,20100112,20100116,"Bài diễn thuyết tranh cử và đoạn phim bị cắt đứt"]]],["Quyết Chiến Khải Huyền Thiên · Màn thứ hai: Belial tư vấn hướng nghiệp và Long Thần Hóa thức tỉnh",20100119,20100202,[[1,20100119,20100120,"Sự phản bội của nhà vô địch và mặt tối của trò chơi"],[2,20100121,20100123,"Thánh vực bị tấn công và cha mẹ bị bắt làm tù binh"],[3,20100124,20100126,"Tấn công mạnh mẽ Agreas"],[4,20100127,20100129,"Long Thần gầm thét và sự kết thúc của Rizevim Livan Lucifer"],[5,20100130,20100202,"Hoàng thú thức tỉnh và khúc dạo đầu của ngày tận thế"]]],["Quyết Chiến Khải Huyền Thiên · Màn thứ ba: Lucifer tự do đến trường và đại chiến Hoàng Thú 666",20100205,20100220,[[1,20100205,20100207,"Ký ức cứu rỗi của Bạch Long sa ngã"],[2,20100208,20100211,"Trận chiến tôn nghiêm của lâu đài Bael"],[3,20100212,20100215,"Màn diễn võ tối thượng của song long"],[4,20100216,20100220,"Hoàng hôn của chư thần: Sự cách ly vĩnh viễn và lời hứa"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ nhất: Gremory của lễ tốt nghiệp và tân Thượng Cấp Sơ Giai",20100224,20100304,[[1,20100224,20100225,"Lễ tốt nghiệp cuối cùng và dự báo thăng cấp"],[2,20100226,20100228,"Sự ra đời của vị vua màu đỏ thẫm"],[3,20100301,20100304,"Lời kêu gọi ngoài bàn cờ"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ hai: Lễ rửa tội tân sinh và bài ca tình yêu của thiên thần",20100305,20100309,[[1,20100305,20100305,"Cuộc 'đặc huấn' kỳ dị tại cơ sở Thiên thần sa ngã"],[2,20100305,20100306,"Thời gian cha con của Akeno và cuộc thanh trừng SM"],[3,20100306,20100307,"Cải tạo trong thùng giấy và Ma cà rồng tên lửa"],[4,20100307,20100307,"Sự điều giáo 'trừ tà' của sơ Griselda"],[5,20100307,20100308,"Rias rơi vào thế giới song song và lời thề của Issei"],[6,20100308,20100309,"Sự cám dỗ tắm chung trong chuyến du lịch suối nước nóng và cơn say của Grayfia"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ ba: Át chủ bài Joker giữa đại hội thể thao học viện",20100310,20100314,[[1,20100310,20100310,"Sự khai trương của văn phòng ác quỷ và sự gia nhập của quyến thuộc mới"],[2,20100310,20100311,"Buổi tụ tập câu cá của Nhị Thiên Long và lời khuyên của Thần minh"],[3,20100311,20100312,"Quyết chiến 'Át chủ bài Thiên giới' —— Trận đấu bóng cuồng nhiệt"],[4,20100312,20100313,"Nhà vô địch trở lại và Strada quay lại chiến trường"],[5,20100313,20100314,"Sự thật về Lilith và khói lửa của Minh giới"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ tư: Hội học sinh và Leviathan: Minh chứng của anh hùng",20100315,20100318,[[1,20100315,20100315,"Bóng tối và ánh sáng của anh hùng"],[2,20100315,20100316,"Lời ca tụng của sư tử và trường thương"],[3,20100316,20100317,"Khúc dạo đầu của sự phục thù: Bí mật của Hội học sinh"],[4,20100317,20100318,"Long Vương và Long Đế: Kết cục của những người đồng kỳ"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ năm: Tử thần của buổi học ngoại khóa và bóng tối Minh Phủ",20100319,20100323,[[1,20100319,20100319,"Tranh chấp ở hồ bơi và cuộc đột kích của phụ huynh"],[2,20100319,20100320,"Quá khứ của Koneko và bóng tối của Tử thần"],[3,20100320,20100321,"Quyết chiến đỉnh cao và cuộc chiến ngầm phía sau"],[4,20100321,20100322,"Ba động pháo thức tỉnh và hôn ước cuối cùng"],[5,20100322,20100323,"Sự giáng lâm của Siêu việt giả nhân tạo và khủng hoảng mới"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ sáu: Cây thế giới Yggdrasil của khóa học mùa hè",20100324,20100327,[[1,20100324,20100324,"Bóng tối ngoài lý lẽ và sóng gió xem mắt"],[2,20100324,20100325,"Nghi thức bí mật của Biển Sữa và đặc huấn của trò chơi"],[3,20100325,20100326,"Quyết chiến Cây Thế Giới mô phỏng"],[4,20100326,20100327,"Vòng loại khép lại và khúc dạo đầu của vực thẳm"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ bảy: Thử thách của siêu anh hùng đặc nhiếp Minh Giới",20100328,20100329,[[1,20100328,20100328,"Cuộc tuyển chọn kỳ quặc của Phenex"],[2,20100328,20100328,"Chuyện tình của Pendragon và Longinus mới"],[3,20100328,20100328,"Sự hòa nhập và hiểu lầm của Tosca"],[4,20100328,20100328,"Ủy thác kỳ diệu của nhóm Tây Du Ký"],[5,20100328,20100328,"Trận chiến bảo vệ lịch sử đen tối của Vali"],[6,20100328,20100328,"Bài kiểm tra nhập đoàn của phái Anh hùng"],[7,20100328,20100329,"Hồi ức lần đầu dạo phố của Long Thần"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ tám: Xin hỏi hôm nay ngài có muốn gọi chút ác quỷ không",20100330,20100330,[[1,20100330,20100330,"Di sản của ác quỷ lạc loài và cuộc chiến giành phòng tắm"],[2,20100330,20100330,"Trải nghiệm nghề nghiệp ác quỷ và nỗi kinh hoàng ở bảo tàng"],[3,20100330,20100330,"Quán cà phê 『C×C』 và cứ điểm của danh môn"],[4,20100330,20100330,"Áo lót thời Chiến Quốc và khúc dạo đầu của Thánh kiếm"],[5,20100330,20100330,"Sự đảo ngược không thời gian của 『Ngự Cứu Linh Thức』"]]],["Tốt Nghiệp Và Vòng Loại Thiên · Màn thứ chín: Tổ tiên đại nhân nhà Gremory là kẻ phá bĩnh",20100331,20100331,[[1,20100331,20100331,"Thủy tổ giá lâm và bữa tiệc trừng phạt"],[2,20100331,20100331,"Thảm họa cưỡi lạc đà"],[3,20100331,20100331,"Nữ tu đua tốc độ và bãi phóng Thiên giới"],[4,20100331,20100331,"Thần linh đằng sau hòm công đức và lương duyên"],[5,20100331,20100331,"Trận hỗn chiến trên võ đài của các cô gái"],[6,20100331,20100331,"Cuộc phản công của Slime cầu vồng"],[7,20100331,20100331,"Theo dõi! Cuộc gặp gỡ bí mật của bạn trai"],[8,20100331,20100331,"Hải Long thức tỉnh, chĩa kiếm vào Babel Belial"]]]]},{"Tên":"Shin DxD","Thiên Tiền Sử":"Giải Đấu Thế Giới Thiên Tiền Sử","Tiền sử":[["Giải Đấu Thế Giới Thiên Tiền Sử · Màn thứ nhất: Hiệp ước Azazel Cup và mưu đồ Liên minh Chúa tể Địa Ngục",20100315,20100404,[[1,20100315,20100324,"Công bố quy chế Azazel Cup xuyên thần hệ và đăng ký đội tuyển"],[2,20100325,20100404,"Hades và Liên minh Địa Ngục bí mật kích hoạt mẫu thể Lilith"]]]],"Chính truyện":[["Đấu Trường Quốc Tế Thiên · Màn thứ nhất: Xích Long Đế học kỳ mới và khúc ca biển xanh Leviathan",20100405,20100425,[[1,20100405,20100408,"Ra ở riêng và cơn bão đính hôn"],[2,20100409,20100412,"Ca nữ tóc tím và cuộc tập kích chưa rõ"],[3,20100413,20100416,"Thân phận của Leviathan và cuộc phục kích bên bờ biển"],[4,20100417,20100420,"Quyết chiến thần điện: Tiếng gầm của Long Thần Hóa"],[5,20100421,20100425,"Khế ước trở thành người nhà và cuộc đối đầu định mệnh"]]],["Đấu Trường Quốc Tế Thiên · Màn thứ hai: Công chúa hủy diệt kỳ thi thực lực — Đại chiến Issei đấu Rias",20100501,20100522,[[1,20100501,20100505,"Giấc mơ và màn ra mắt của người mới"],[2,20100506,20100510,"Ngựa ô của giải đấu quốc tế và sự chuẩn bị"],[3,20100511,20100515,"Nội chiến định mệnh——Trận chiến bảo vệ nhà Hyoudou"],[4,20100516,20100522,"Cuộc đối đầu đỉnh cao và bóng tối sau chiến thắng"]]],["Đấu Trường Quốc Tế Thiên · Màn thứ ba: Tắm nắng chuyến dã ngoại — Quyết đấu Sư Tử Vương Bael",20100601,20100625,[[1,20100601,20100606,"Khúc dạo đầu ở Kyoto và cuộc tập kích đêm khuya"],[2,20100607,20100612,"Trận hỗn chiến trong không gian mô phỏng"],[3,20100613,20100618,"Tuyệt cảnh của Naraku và Long Thần hiện thân"],[4,20100619,20100625,"Trở về và bóng tối mới"]]],["Đấu Trường Quốc Tế Thiên · Màn thứ tư: Vương quốc du học quyết chiến và Tà Thần Cơ Giới",20100701,20100820,[[1,20100701,20100712,"Lời nguyền của thánh đinh và sự cách tuyệt với vú"],[2,20100713,20100725,"Liên quân xuất chinh London và Nhị Thiên Long tái ngộ"],[3,20100726,20100806,"Quyết chiến thần điện và Chân Long Thần Hóa thức tỉnh"],[4,20100807,20100820,"Điềm báo tận thế và móng vuốt quỷ thần"]]],["Hồng Tuyến Tương Lai Thiên · Màn thứ nhất: Ba mươi năm sau và sợi dây đỏ kết nối tương lai",20390410,20390530,[[1,20390410,20390421,"Dị vật màu bạc và sứ giả của tương lai"],[2,20390422,20390504,"Những chiến binh thế hệ thứ hai kế thừa ý chí"],[3,20390505,20390516,"Tuyến phòng thủ Kyoto và bá chủ vượt không thời gian"],[4,20390517,20390530,"Mặt trận thống nhất không nên tồn tại và tiếng gầm cuối cùng"]]]]}]};
function fullDateKey(s) {
  if (typeof s !== 'string') return null;
  const p = parseViDate(s);
  return p && p.m && p.d ? dateKey(s) : null;
}

const SBC = {"Vị giai":[{"Tên gọi":"Tân Sinh Quyến Thuộc","Điểm thực lực":0,"Chi phối cục diện":false,"Phần lệ":{"Tông chủ":5,"Trưởng lão":3,"Đệ tử cốt lõi":2,"Đệ tử":1}},{"Tên gọi":"Tiểu Đội Độc Lập","Điểm thực lực":90,"Chi phối cục diện":false,"Phần lệ":{"Tông chủ":15,"Trưởng lão":10,"Đệ tử cốt lõi":5,"Đệ tử":2}},{"Tên gọi":"Danh Gia Địa Phương","Điểm thực lực":180,"Chi phối cục diện":false,"Phần lệ":{"Tông chủ":40,"Trưởng lão":25,"Đệ tử cốt lõi":12,"Đệ tử":5}},{"Tên gọi":"Quý Tộc Thượng Cấp","Điểm thực lực":320,"Chi phối cục diện":false,"Phần lệ":{"Tông chủ":100,"Trưởng lão":60,"Đệ tử cốt lõi":30,"Đệ tử":10}},{"Tên gọi":"Danh Môn 72 Trụ","Điểm thực lực":480,"Chi phối cục diện":false,"Phần lệ":{"Tông chủ":250,"Trưởng lão":150,"Đệ tử cốt lõi":75,"Đệ tử":25}},{"Tên gọi":"Bá Chủ Nhất Phương","Điểm thực lực":680,"Chi phối cục diện":false,"Phần lệ":{"Tông chủ":600,"Trưởng lão":360,"Đệ tử cốt lõi":180,"Đệ tử":60}},{"Tên gọi":"Đại Thế Lực Thần Hệ","Điểm thực lực":950,"Chi phối cục diện":true,"Phần lệ":{"Tông chủ":1500,"Trưởng lão":900,"Đệ tử cốt lõi":450,"Đệ tử":150}},{"Tên gọi":"Liên Minh Chí Tôn Tam Giới","Điểm thực lực":1350,"Chi phối cục diện":true,"Phần lệ":{"Tông chủ":3600,"Trưởng lão":2200,"Đệ tử cốt lõi":1000,"Đệ tử":300}}],"Khai cuộc cao nhất":{"Tiền Truyện":"Bá Chủ Nhất Phương","DxD Đầu":"Bá Chủ Nhất Phương","DxD Sau":"Đại Thế Lực Thần Hệ","Shin DxD":"Đại Thế Lực Thần Hệ"},"Hưng suy đợt":[{"Tên gọi":"Đỉnh Thịnh Diên Tục","Tướng vị":"Đỉnh thịnh","Giải thích":"Trải qua biến thiên thời cuộc, gia tộc và quyến thuộc ngày càng hưng vượng, trở thành thế lực trụ cột trên bàn cờ Tam Giới.","Chiết toán":{"Nội tình":0.85,"Công khố":0.5,"Thanh thế":80,"Nhân tâm":85}},{"Tên gọi":"Trung Hưng Tái Khởi","Tướng vị":"Trung hưng","Giải thích":"Sau trận đại chiến chịu tổn thất nhưng thế hệ kế thừa quật khởi mạnh mẽ trên đấu trường Azazel Cup.","Chiết toán":{"Nội tình":0.75,"Công khố":0.4,"Thanh thế":68,"Nhân tâm":80}},{"Tên gọi":"Thủ Thành","Tướng vị":"Thủ thành","Giải thích":"Giữ vững lãnh địa truyền thống và bộ Quân Cờ gia truyền, ổn định chờ thời cơ mới.","Chiết toán":{"Nội tình":0.65,"Công khố":0.35,"Thanh thế":55,"Nhân tâm":72}},{"Tên gọi":"Trung Lạc","Tướng vị":"Suy lạc","Giải thích":"Nội bộ hao hụt nhân tài trong khủng hoảng Khaos Brigade, thế lực thu hẹp về lãnh địa cốt lõi.","Chiết toán":{"Nội tình":0.45,"Công khố":0.2,"Thanh thế":35,"Nhân tâm":60}},{"Tên gọi":"Ẩn Thế","Tướng vị":"Thủ thành","Giải thích":"Khép kín kết giới lui về ẩn cư nơi khe hở thứ nguyên, tránh xa chính trị Minh Giới.","Chiết toán":{"Nội tình":0.6,"Công khố":0.3,"Thanh thế":20,"Nhân tâm":75}},{"Tên gọi":"Phúc Diệt Trọng Kiến","Tướng vị":"Sơ khai","Giải thích":"Cứ điểm cũ bị hủy trong thần chiến, hậu duệ mang theo bảo vật cốt lõi gây dựng lại từ đầu.","Chiết toán":{"Nội tình":0.25,"Công khố":0.1,"Thanh thế":15,"Nhân tâm":65}}],"Gieo xúc xắc":{"Trọng số cơ bản":{"Đỉnh Thịnh Diên Tục":10,"Trung Hưng Tái Khởi":18,"Thủ Thành":28,"Trung Lạc":22,"Ẩn Thế":14,"Phúc Diệt Trọng Kiến":8},"Điều chỉnh":[]},"Trị giá tiền":{"Tiền Truyện":{"Ma Kim":1},"DxD Đầu":{"Ma Kim":1},"DxD Sau":{"Ma Kim":1},"Shin DxD":{"Yên Nhật":1000,"Tín Dụng Minh Giới":100}},"Nguồn vị":["Thủy Nguyên","Đích Nguyên","Vương Mạch","Chân Mạch","Chi Mạch","Dư Mạch"],"Di truyền":{"Thần Binh":{"Cùng Thần Binh":[{"Kết quả":"Theo cha","Xác suất":0.47},{"Kết quả":"Theo mẹ","Xác suất":0.47},{"Kết quả":"Biến dị","Xác suất":0.05},{"Kết quả":"Phế","Xác suất":0.01}],"Khác Thần Binh":[{"Kết quả":"Theo cha","Xác suất":0.42},{"Kết quả":"Theo mẹ","Xác suất":0.42},{"Kết quả":"Song sinh","Xác suất":0.05},{"Kết quả":"Biến dị","Xác suất":0.08},{"Kết quả":"Phế","Xác suất":0.02},{"Kết quả":"Không Thần Binh","Xác suất":0.01}],"Một bên Phế hoặc Không":[{"Kết quả":"Theo cha","Xác suất":0.35},{"Kết quả":"Theo mẹ","Xác suất":0.35},{"Kết quả":"Biến dị","Xác suất":0.12},{"Kết quả":"Phế","Xác suất":0.12},{"Kết quả":"Không Thần Binh","Xác suất":0.06}],"Một bên Song sinh":[{"Kết quả":"Theo cha","Xác suất":0.38},{"Kết quả":"Theo mẹ","Xác suất":0.38},{"Kết quả":"Song sinh","Xác suất":0.12},{"Kết quả":"Biến dị","Xác suất":0.1},{"Kết quả":"Phế","Xác suất":0.02}],"Một bên Thần tứ":[{"Kết quả":"Theo cha","Xác suất":0.44},{"Kết quả":"Theo mẹ","Xác suất":0.44},{"Kết quả":"Song sinh","Xác suất":0.06},{"Kết quả":"Biến dị","Xác suất":0.05},{"Kết quả":"Phế","Xác suất":0.01}]},"Huyết mạch":{"Hệ số mỗi nghìn năm":0.9,"Điều chỉnh":[{"Điều kiện":"Quyến thuộc có Thánh Đường Khế Ước Quân Cờ","Hệ số":0.96},{"Điều kiện":"Hưng suy đợt là Đỉnh Thịnh Diên Tục","Hệ số":0.95}]}},"Thần tứ Thần Binh":["Hoàng Hôn Thánh Thương (True Longinus)","Xích Long Đế Thủ Giáp (Boosted Gear)","Bạch Long Hoàng Quang Dực (Divine Dividing)"],"Tiến hóa Thần cấp":[{"Thần Binh":"Vô Hạn Xích Long Thần Giáp (Diabolos Dragon)","Từ":["Xích Long Đế Thủ Giáp (Boosted Gear)"]}],"Vị giai nguyên tác":{"Câu lạc bộ Nghiên cứu Huyền bí (Quyến thuộc Gremory)":"Danh Môn 72 Trụ","Hội Học Sinh Học Viện Kuoh (Quyến thuộc Sitri)":"Danh Môn 72 Trụ","Đại Vương Gia Tộc Bael":"Bá Chủ Nhất Phương","Hầu Tước Gia Tộc Phenex":"Danh Môn 72 Trụ","Tổ Chức Grigori & Đội Slash Dog":"Đại Thế Lực Thần Hệ","Đội Bạch Long Hoàng (Vali Team)":"Bá Chủ Nhất Phương","Phái Anh Hùng (Khaos Brigade)":"Bá Chủ Nhất Phương","Yêu Giới Cố Đô Kyoto":"Bá Chủ Nhất Phương","Ngũ Đại Tông Gia Nhật Bản":"Danh Môn 72 Trụ","Văn Phòng Quyến Thuộc Hyoudou Issei":"Bá Chủ Nhất Phương"},"Danh hiệu":[{"Tên gọi":"Tân Binh Dị Năng","Điểm số":0},{"Tên gọi":"Chiến Binh Khế Ước","Điểm số":50},{"Tên gọi":"Ngôi Sao Mới Kuoh","Điểm số":150},{"Tên gọi":"Tân Tinh Rating Game","Điểm số":300},{"Tên gọi":"Kẻ Phá Vỡ Cấm Thủ","Điểm số":600},{"Tên gọi":"Quán Quân Azazel Cup","Điểm số":1000},{"Tên gọi":"Trụ Cột Liên Minh DxD","Điểm số":1600},{"Tên gọi":"Truyền Thuyết Tam Giới","Điểm số":2400}],"Quy tắc đổi đời":{},"Cơ sở vật chất":{"Phòng Ma Trận Minh Tưởng":{"Hạng mục":"Tu luyện","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Thành viên cấp Ma lực dưới 45 tu luyện tại đây 1 tháng quy đổi thành 1.22 tháng tiến độ, tốc độ hồi phục Ma lực tăng 10%.","Xây dựng":1000,"Thời hạn":15,"Bảo trì":40,"Tích lũy":1},{"Cấp":2,"Hiệu quả":"Thành viên cấp Ma lực dưới 55 tu luyện tại đây 1 tháng quy đổi thành 1.34 tháng tiến độ, tốc độ hồi phục Ma lực tăng 20%.","Xây dựng":2000,"Thời hạn":30,"Bảo trì":80,"Tích lũy":2},{"Cấp":3,"Hiệu quả":"Thành viên cấp Ma lực dưới 65 tu luyện tại đây 1 tháng quy đổi thành 1.46 tháng tiến độ, tốc độ hồi phục Ma lực tăng 30%.","Xây dựng":4000,"Thời hạn":45,"Bảo trì":120,"Tích lũy":3},{"Cấp":4,"Hiệu quả":"Thành viên cấp Ma lực dưới 75 tu luyện tại đây 1 tháng quy đổi thành 1.58 tháng tiến độ, tốc độ hồi phục Ma lực tăng 40%.","Xây dựng":8000,"Thời hạn":60,"Bảo trì":160,"Tích lũy":4},{"Cấp":5,"Hiệu quả":"Thành viên cấp Ma lực dưới 85 tu luyện tại đây 1 tháng quy đổi thành 1.70 tháng tiến độ, tốc độ hồi phục Ma lực tăng 50%.","Xây dựng":16000,"Thời hạn":75,"Bảo trì":200,"Tích lũy":5}]},"Đấu Trường Mô Phỏng Rating Game":{"Hạng mục":"Tu luyện","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Không gian dị nguyên mô phỏng địa hình thực chiến Rating Game, tăng 25% hiệu suất thực chiến và ăn ý hợp kích quyến thuộc.","Xây dựng":2200,"Thời hạn":20,"Bảo trì":80,"Tích lũy":2},{"Cấp":2,"Hiệu quả":"Không gian dị nguyên mô phỏng địa hình thực chiến Rating Game, tăng 35% hiệu suất thực chiến và ăn ý hợp kích quyến thuộc.","Xây dựng":4400,"Thời hạn":40,"Bảo trì":160,"Tích lũy":4},{"Cấp":3,"Hiệu quả":"Không gian dị nguyên mô phỏng địa hình thực chiến Rating Game, tăng 45% hiệu suất thực chiến và ăn ý hợp kích quyến thuộc.","Xây dựng":8800,"Thời hạn":60,"Bảo trì":240,"Tích lũy":6},{"Cấp":4,"Hiệu quả":"Không gian dị nguyên mô phỏng địa hình thực chiến Rating Game, tăng 55% hiệu suất thực chiến và ăn ý hợp kích quyến thuộc.","Xây dựng":17600,"Thời hạn":80,"Bảo trì":320,"Tích lũy":8},{"Cấp":5,"Hiệu quả":"Không gian dị nguyên mô phỏng địa hình thực chiến Rating Game, tăng 65% hiệu suất thực chiến và ăn ý hợp kích quyến thuộc.","Xây dựng":35200,"Thời hạn":100,"Bảo trì":400,"Tích lũy":10}]},"Thánh Đường Khế Ước Quân Cờ":{"Hạng mục":"Huyết mạch","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Cường hóa độ thích ứng Quân Cờ Ác Quỷ và đánh thức tiềm năng huyết thống, tăng 5% tỷ lệ đột biến Mutation Piece.","Xây dựng":3000,"Thời hạn":25,"Bảo trì":100,"Tích lũy":2},{"Cấp":2,"Hiệu quả":"Cường hóa độ thích ứng Quân Cờ Ác Quỷ và đánh thức tiềm năng huyết thống, tăng 10% tỷ lệ đột biến Mutation Piece.","Xây dựng":6000,"Thời hạn":50,"Bảo trì":200,"Tích lũy":4},{"Cấp":3,"Hiệu quả":"Cường hóa độ thích ứng Quân Cờ Ác Quỷ và đánh thức tiềm năng huyết thống, tăng 15% tỷ lệ đột biến Mutation Piece.","Xây dựng":12000,"Thời hạn":75,"Bảo trì":300,"Tích lũy":6},{"Cấp":4,"Hiệu quả":"Cường hóa độ thích ứng Quân Cờ Ác Quỷ và đánh thức tiềm năng huyết thống, tăng 20% tỷ lệ đột biến Mutation Piece.","Xây dựng":24000,"Thời hạn":100,"Bảo trì":400,"Tích lũy":8},{"Cấp":5,"Hiệu quả":"Cường hóa độ thích ứng Quân Cờ Ác Quỷ và đánh thức tiềm năng huyết thống, tăng 25% tỷ lệ đột biến Mutation Piece.","Xây dựng":48000,"Thời hạn":125,"Bảo trì":500,"Tích lũy":10}]},"Phòng Nghiên Cứu Thần Binh Grigori":{"Hạng mục":"Ma đạo","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Hỗ trợ tinh chỉnh Thần Binh, giảm tiêu hao thể lực khi duy trì Cấm Thủ (Balance Breaker) thêm 6% và chế tạo Ma Đạo Khí.","Xây dựng":2800,"Thời hạn":20,"Bảo trì":95,"Tích lũy":2},{"Cấp":2,"Hiệu quả":"Hỗ trợ tinh chỉnh Thần Binh, giảm tiêu hao thể lực khi duy trì Cấm Thủ (Balance Breaker) thêm 12% và chế tạo Ma Đạo Khí.","Xây dựng":5600,"Thời hạn":40,"Bảo trì":190,"Tích lũy":4},{"Cấp":3,"Hiệu quả":"Hỗ trợ tinh chỉnh Thần Binh, giảm tiêu hao thể lực khi duy trì Cấm Thủ (Balance Breaker) thêm 18% và chế tạo Ma Đạo Khí.","Xây dựng":11200,"Thời hạn":60,"Bảo trì":285,"Tích lũy":6},{"Cấp":4,"Hiệu quả":"Hỗ trợ tinh chỉnh Thần Binh, giảm tiêu hao thể lực khi duy trì Cấm Thủ (Balance Breaker) thêm 24% và chế tạo Ma Đạo Khí.","Xây dựng":22400,"Thời hạn":80,"Bảo trì":380,"Tích lũy":8},{"Cấp":5,"Hiệu quả":"Hỗ trợ tinh chỉnh Thần Binh, giảm tiêu hao thể lực khi duy trì Cấm Thủ (Balance Breaker) thêm 30% và chế tạo Ma Đạo Khí.","Xây dựng":44800,"Thời hạn":100,"Bảo trì":475,"Tích lũy":10}]},"Kết Giới Thủ Hộ Lãnh Địa":{"Hạng mục":"Hộ tông","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Đại kết giới ma thuật phòng thủ toàn bộ cứ điểm trước tập kích của Khaos Brigade và Tà Long, tăng +15 điểm an ninh lãnh địa.","Xây dựng":2500,"Thời hạn":20,"Bảo trì":85,"Tích lũy":2},{"Cấp":2,"Hiệu quả":"Đại kết giới ma thuật phòng thủ toàn bộ cứ điểm trước tập kích của Khaos Brigade và Tà Long, tăng +30 điểm an ninh lãnh địa.","Xây dựng":5000,"Thời hạn":40,"Bảo trì":170,"Tích lũy":4},{"Cấp":3,"Hiệu quả":"Đại kết giới ma thuật phòng thủ toàn bộ cứ điểm trước tập kích của Khaos Brigade và Tà Long, tăng +45 điểm an ninh lãnh địa.","Xây dựng":10000,"Thời hạn":60,"Bảo trì":255,"Tích lũy":6},{"Cấp":4,"Hiệu quả":"Đại kết giới ma thuật phòng thủ toàn bộ cứ điểm trước tập kích của Khaos Brigade và Tà Long, tăng +60 điểm an ninh lãnh địa.","Xây dựng":20000,"Thời hạn":80,"Bảo trì":340,"Tích lũy":8},{"Cấp":5,"Hiệu quả":"Đại kết giới ma thuật phòng thủ toàn bộ cứ điểm trước tập kích của Khaos Brigade và Tà Long, tăng +75 điểm an ninh lãnh địa.","Xây dựng":40000,"Thời hạn":100,"Bảo trì":425,"Tích lũy":10}]},"Thư Viện Cổ Điển Ma Pháp":{"Hạng mục":"Tàng kinh","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Lưu trữ cổ thư Solomon, phù văn Bắc Âu và bí tịch Tiên thuật, tăng tốc độ lĩnh ngộ Bí pháp và Tuyệt kỹ tự sáng thêm 12%.","Xây dựng":1800,"Thời hạn":18,"Bảo trì":60,"Tích lũy":1},{"Cấp":2,"Hiệu quả":"Lưu trữ cổ thư Solomon, phù văn Bắc Âu và bí tịch Tiên thuật, tăng tốc độ lĩnh ngộ Bí pháp và Tuyệt kỹ tự sáng thêm 24%.","Xây dựng":3600,"Thời hạn":36,"Bảo trì":120,"Tích lũy":2},{"Cấp":3,"Hiệu quả":"Lưu trữ cổ thư Solomon, phù văn Bắc Âu và bí tịch Tiên thuật, tăng tốc độ lĩnh ngộ Bí pháp và Tuyệt kỹ tự sáng thêm 36%.","Xây dựng":7200,"Thời hạn":54,"Bảo trì":180,"Tích lũy":3},{"Cấp":4,"Hiệu quả":"Lưu trữ cổ thư Solomon, phù văn Bắc Âu và bí tịch Tiên thuật, tăng tốc độ lĩnh ngộ Bí pháp và Tuyệt kỹ tự sáng thêm 48%.","Xây dựng":14400,"Thời hạn":72,"Bảo trì":240,"Tích lũy":4},{"Cấp":5,"Hiệu quả":"Lưu trữ cổ thư Solomon, phù văn Bắc Âu và bí tịch Tiên thuật, tăng tốc độ lĩnh ngộ Bí pháp và Tuyệt kỹ tự sáng thêm 60%.","Xây dựng":28800,"Thời hạn":90,"Bảo trì":300,"Tích lũy":5}]},"Lò Rèn Thánh Ma Kiếm":{"Hạng mục":"Rèn đúc","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Tôi luyện vũ khí ma ngân, thánh thiết và linh kiện Khải Giáp Cấm Thủ, nâng sức bền trang bị toàn đội.","Xây dựng":2000,"Thời hạn":18,"Bảo trì":70,"Tích lũy":1},{"Cấp":2,"Hiệu quả":"Tôi luyện vũ khí ma ngân, thánh thiết và linh kiện Khải Giáp Cấm Thủ, nâng sức bền trang bị toàn đội.","Xây dựng":4000,"Thời hạn":36,"Bảo trì":140,"Tích lũy":2},{"Cấp":3,"Hiệu quả":"Tôi luyện vũ khí ma ngân, thánh thiết và linh kiện Khải Giáp Cấm Thủ, nâng sức bền trang bị toàn đội.","Xây dựng":8000,"Thời hạn":54,"Bảo trì":210,"Tích lũy":3},{"Cấp":4,"Hiệu quả":"Tôi luyện vũ khí ma ngân, thánh thiết và linh kiện Khải Giáp Cấm Thủ, nâng sức bền trang bị toàn đội.","Xây dựng":16000,"Thời hạn":72,"Bảo trì":280,"Tích lũy":4},{"Cấp":5,"Hiệu quả":"Tôi luyện vũ khí ma ngân, thánh thiết và linh kiện Khải Giáp Cấm Thủ, nâng sức bền trang bị toàn đội.","Xây dựng":32000,"Thời hạn":90,"Bảo trì":350,"Tích lũy":5}]},"Suối Nước Nóng Hồi Phục Minh Giới":{"Hạng mục":"Dược viên","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Nguồn suối ma tố ấm áp chữa trị chấn thương sau giao chiến, tăng tốc độ hồi phục Tinh thần và độ gắn kết hảo cảm hậu cung.","Xây dựng":1600,"Thời hạn":15,"Bảo trì":50,"Tích lũy":1},{"Cấp":2,"Hiệu quả":"Nguồn suối ma tố ấm áp chữa trị chấn thương sau giao chiến, tăng tốc độ hồi phục Tinh thần và độ gắn kết hảo cảm hậu cung.","Xây dựng":3200,"Thời hạn":30,"Bảo trì":100,"Tích lũy":2},{"Cấp":3,"Hiệu quả":"Nguồn suối ma tố ấm áp chữa trị chấn thương sau giao chiến, tăng tốc độ hồi phục Tinh thần và độ gắn kết hảo cảm hậu cung.","Xây dựng":6400,"Thời hạn":45,"Bảo trì":150,"Tích lũy":3},{"Cấp":4,"Hiệu quả":"Nguồn suối ma tố ấm áp chữa trị chấn thương sau giao chiến, tăng tốc độ hồi phục Tinh thần và độ gắn kết hảo cảm hậu cung.","Xây dựng":12800,"Thời hạn":60,"Bảo trì":200,"Tích lũy":4},{"Cấp":5,"Hiệu quả":"Nguồn suối ma tố ấm áp chữa trị chấn thương sau giao chiến, tăng tốc độ hồi phục Tinh thần và độ gắn kết hảo cảm hậu cung.","Xây dựng":25600,"Thời hạn":75,"Bảo trì":250,"Tích lũy":5}]},"Rừng Khế Ước Sử Ma":{"Hạng mục":"Thú viên","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Khu bảo tồn huyễn thú và Ấu Long Minh Giới, giúp thành viên dễ dàng kết khế ước Sử Ma và Khế Ước Linh phẩm chất cao.","Xây dựng":1900,"Thời hạn":18,"Bảo trì":65,"Tích lũy":1},{"Cấp":2,"Hiệu quả":"Khu bảo tồn huyễn thú và Ấu Long Minh Giới, giúp thành viên dễ dàng kết khế ước Sử Ma và Khế Ước Linh phẩm chất cao.","Xây dựng":3800,"Thời hạn":36,"Bảo trì":130,"Tích lũy":2},{"Cấp":3,"Hiệu quả":"Khu bảo tồn huyễn thú và Ấu Long Minh Giới, giúp thành viên dễ dàng kết khế ước Sử Ma và Khế Ước Linh phẩm chất cao.","Xây dựng":7600,"Thời hạn":54,"Bảo trì":195,"Tích lũy":3},{"Cấp":4,"Hiệu quả":"Khu bảo tồn huyễn thú và Ấu Long Minh Giới, giúp thành viên dễ dàng kết khế ước Sử Ma và Khế Ước Linh phẩm chất cao.","Xây dựng":15200,"Thời hạn":72,"Bảo trì":260,"Tích lũy":4},{"Cấp":5,"Hiệu quả":"Khu bảo tồn huyễn thú và Ấu Long Minh Giới, giúp thành viên dễ dàng kết khế ước Sử Ma và Khế Ước Linh phẩm chất cao.","Xây dựng":30400,"Thời hạn":90,"Bảo trì":325,"Tích lũy":5}]},"Điện Thờ Tổ Tiên Gia Tộc":{"Hạng mục":"Cư sở","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Nơi lưu giữ ấn tín 72 Trụ hoặc thánh vật truyền đời, củng cố Nhân tâm +4 và Thanh thế quý tộc.","Xây dựng":1500,"Thời hạn":15,"Bảo trì":45,"Tích lũy":1},{"Cấp":2,"Hiệu quả":"Nơi lưu giữ ấn tín 72 Trụ hoặc thánh vật truyền đời, củng cố Nhân tâm +8 và Thanh thế quý tộc.","Xây dựng":3000,"Thời hạn":30,"Bảo trì":90,"Tích lũy":2},{"Cấp":3,"Hiệu quả":"Nơi lưu giữ ấn tín 72 Trụ hoặc thánh vật truyền đời, củng cố Nhân tâm +12 và Thanh thế quý tộc.","Xây dựng":6000,"Thời hạn":45,"Bảo trì":135,"Tích lũy":3},{"Cấp":4,"Hiệu quả":"Nơi lưu giữ ấn tín 72 Trụ hoặc thánh vật truyền đời, củng cố Nhân tâm +16 và Thanh thế quý tộc.","Xây dựng":12000,"Thời hạn":60,"Bảo trì":180,"Tích lũy":4},{"Cấp":5,"Hiệu quả":"Nơi lưu giữ ấn tín 72 Trụ hoặc thánh vật truyền đời, củng cố Nhân tâm +20 và Thanh thế quý tộc.","Xây dựng":24000,"Thời hạn":75,"Bảo trì":225,"Tích lũy":5}]},"Tổ Sào Chân Long Thứ Nguyên":{"Hạng mục":"Tu luyện","Áp dụng":["Long tộc","Quyến thuộc","Gia tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Cấp độ":[{"Cấp":1,"Hiệu quả":"Tụ hội long mạch thứ nguyên giúp Long tộc và vật chủ Longinus tôi luyện long khu, tăng mạnh tốc độ ngưng tụ Long Hạch.","Xây dựng":2600,"Thời hạn":22,"Bảo trì":90,"Tích lũy":2},{"Cấp":2,"Hiệu quả":"Tụ hội long mạch thứ nguyên giúp Long tộc và vật chủ Longinus tôi luyện long khu, tăng mạnh tốc độ ngưng tụ Long Hạch.","Xây dựng":5200,"Thời hạn":44,"Bảo trì":180,"Tích lũy":4},{"Cấp":3,"Hiệu quả":"Tụ hội long mạch thứ nguyên giúp Long tộc và vật chủ Longinus tôi luyện long khu, tăng mạnh tốc độ ngưng tụ Long Hạch.","Xây dựng":10400,"Thời hạn":66,"Bảo trì":270,"Tích lũy":6},{"Cấp":4,"Hiệu quả":"Tụ hội long mạch thứ nguyên giúp Long tộc và vật chủ Longinus tôi luyện long khu, tăng mạnh tốc độ ngưng tụ Long Hạch.","Xây dựng":20800,"Thời hạn":88,"Bảo trì":360,"Tích lũy":8},{"Cấp":5,"Hiệu quả":"Tụ hội long mạch thứ nguyên giúp Long tộc và vật chủ Longinus tôi luyện long khu, tăng mạnh tốc độ ngưng tụ Long Hạch.","Xây dựng":41600,"Thời hạn":110,"Bảo trì":450,"Tích lũy":10}]}},"Sản nghiệp":{"Văn Phòng Ủy Thác Ác Quỷ":{"Hạng mục":"Thương đội","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Rủi ro":"Đụng độ Ác quỷ lạc lối hoặc Pháp sư trừ tà cực đoan gài bẫy trong lúc thực hiện khế ước tại Nhân giới.","Cấp độ":[{"Cấp":1,"Sản lượng tháng":{"Trị giá":280,"Vật tư":[{"Tên gọi":"Tinh Thạch Ma Lực Cấp Trung","Số lượng":1}]},"Xây dựng":1800,"Thời hạn":15,"Bảo trì":35},{"Cấp":2,"Sản lượng tháng":{"Trị giá":560,"Vật tư":[{"Tên gọi":"Tinh Thạch Ma Lực Cấp Trung","Số lượng":2}]},"Xây dựng":3600,"Thời hạn":30,"Bảo trì":70},{"Cấp":3,"Sản lượng tháng":{"Trị giá":1120,"Vật tư":[{"Tên gọi":"Tinh Thạch Ma Lực Cấp Trung","Số lượng":3}]},"Xây dựng":7200,"Thời hạn":45,"Bảo trì":105},{"Cấp":4,"Sản lượng tháng":{"Trị giá":2240,"Vật tư":[{"Tên gọi":"Tinh Thạch Ma Lực Cấp Trung","Số lượng":4}]},"Xây dựng":14400,"Thời hạn":60,"Bảo trì":140},{"Cấp":5,"Sản lượng tháng":{"Trị giá":4480,"Vật tư":[{"Tên gọi":"Tinh Thạch Ma Lực Cấp Trung","Số lượng":5}]},"Xây dựng":28800,"Thời hạn":75,"Bảo trì":175}]},"Phòng Bào Chế Nước Mắt Phượng Hoàng":{"Hạng mục":"Dược điếm","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Rủi ro":"Nguồn nguyên liệu thánh thảo khan hiếm bị nhà Phenex kiểm soát giá hoặc bị kẻ gian rình trộm.","Cấp độ":[{"Cấp":1,"Sản lượng tháng":{"Trị giá":320,"Vật tư":[{"Tên gọi":"Linh Dược Hồi Phục Minh Giới","Số lượng":2}]},"Xây dựng":2400,"Thời hạn":18,"Bảo trì":50},{"Cấp":2,"Sản lượng tháng":{"Trị giá":640,"Vật tư":[{"Tên gọi":"Linh Dược Hồi Phục Minh Giới","Số lượng":2}]},"Xây dựng":4800,"Thời hạn":36,"Bảo trì":100},{"Cấp":3,"Sản lượng tháng":{"Trị giá":1280,"Vật tư":[{"Tên gọi":"Linh Dược Hồi Phục Minh Giới","Số lượng":2}]},"Xây dựng":9600,"Thời hạn":54,"Bảo trì":150},{"Cấp":4,"Sản lượng tháng":{"Trị giá":2560,"Vật tư":[{"Tên gọi":"Nước Mắt Phượng Hoàng Tinh Khiết","Số lượng":1}]},"Xây dựng":19200,"Thời hạn":72,"Bảo trì":200},{"Cấp":5,"Sản lượng tháng":{"Trị giá":5120,"Vật tư":[{"Tên gọi":"Nước Mắt Phượng Hoàng Tinh Khiết","Số lượng":1}]},"Xây dựng":38400,"Thời hạn":90,"Bảo trì":250}]},"Đấu Giá Hành Thủ Đô Lilith":{"Hạng mục":"Đấu giá hành","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Rủi ro":"Tranh chấp ngầm giữa các quý tộc 72 Trụ xoay quanh thánh di vật và trang bị hiếm.","Cấp độ":[{"Cấp":1,"Sản lượng tháng":{"Trị giá":450,"Vật tư":[{"Tên gọi":"Hộp Bảo Vật Quý Tộc Minh Giới","Số lượng":1}]},"Xây dựng":3200,"Thời hạn":22,"Bảo trì":75},{"Cấp":2,"Sản lượng tháng":{"Trị giá":900,"Vật tư":[{"Tên gọi":"Hộp Bảo Vật Quý Tộc Minh Giới","Số lượng":1}]},"Xây dựng":6400,"Thời hạn":44,"Bảo trì":150},{"Cấp":3,"Sản lượng tháng":{"Trị giá":1800,"Vật tư":[{"Tên gọi":"Hộp Bảo Vật Quý Tộc Minh Giới","Số lượng":1}]},"Xây dựng":12800,"Thời hạn":66,"Bảo trì":225},{"Cấp":4,"Sản lượng tháng":{"Trị giá":3600,"Vật tư":[{"Tên gọi":"Hộp Bảo Vật Quý Tộc Minh Giới","Số lượng":1}]},"Xây dựng":25600,"Thời hạn":88,"Bảo trì":300},{"Cấp":5,"Sản lượng tháng":{"Trị giá":7200,"Vật tư":[{"Tên gọi":"Hộp Bảo Vật Quý Tộc Minh Giới","Số lượng":1}]},"Xây dựng":51200,"Thời hạn":110,"Bảo trì":375}]},"Xưởng Chế Tác Ma Đạo Khí Agreas":{"Hạng mục":"Xưởng ma đạo khí","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Rủi ro":"Lõi ma trận quá tải trong quá trình thử nghiệm hoặc rò rỉ bản thiết kế cho Hiệp hội Pháp sư.","Cấp độ":[{"Cấp":1,"Sản lượng tháng":{"Trị giá":380,"Vật tư":[{"Tên gọi":"Linh Đạn Ma Pháp Định Trang","Số lượng":2}]},"Xây dựng":2600,"Thời hạn":20,"Bảo trì":60},{"Cấp":2,"Sản lượng tháng":{"Trị giá":760,"Vật tư":[{"Tên gọi":"Linh Đạn Ma Pháp Định Trang","Số lượng":4}]},"Xây dựng":5200,"Thời hạn":40,"Bảo trì":120},{"Cấp":3,"Sản lượng tháng":{"Trị giá":1520,"Vật tư":[{"Tên gọi":"Linh Đạn Ma Pháp Định Trang","Số lượng":6}]},"Xây dựng":10400,"Thời hạn":60,"Bảo trì":180},{"Cấp":4,"Sản lượng tháng":{"Trị giá":3040,"Vật tư":[{"Tên gọi":"Linh Đạn Ma Pháp Định Trang","Số lượng":8}]},"Xây dựng":20800,"Thời hạn":80,"Bảo trì":240},{"Cấp":5,"Sản lượng tháng":{"Trị giá":6080,"Vật tư":[{"Tên gọi":"Linh Đạn Ma Pháp Định Trang","Số lượng":10}]},"Xây dựng":41600,"Thời hạn":100,"Bảo trì":300}]},"Mỏ Khoáng Thạch Ma Ngân Minh Giới":{"Hạng mục":"Quặng mạch","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Rủi ro":"Ma thú lòng đất Minh Giới quấy nhiễu đường hầm khai thác.","Cấp độ":[{"Cấp":1,"Sản lượng tháng":{"Trị giá":350,"Vật tư":[{"Tên gọi":"Tinh Quặng Ma Ngân","Số lượng":2}]},"Xây dựng":2200,"Thời hạn":18,"Bảo trì":55},{"Cấp":2,"Sản lượng tháng":{"Trị giá":700,"Vật tư":[{"Tên gọi":"Tinh Quặng Ma Ngân","Số lượng":4}]},"Xây dựng":4400,"Thời hạn":36,"Bảo trì":110},{"Cấp":3,"Sản lượng tháng":{"Trị giá":1400,"Vật tư":[{"Tên gọi":"Tinh Quặng Ma Ngân","Số lượng":6}]},"Xây dựng":8800,"Thời hạn":54,"Bảo trì":165},{"Cấp":4,"Sản lượng tháng":{"Trị giá":2800,"Vật tư":[{"Tên gọi":"Tinh Quặng Ma Ngân","Số lượng":8}]},"Xây dựng":17600,"Thời hạn":72,"Bảo trì":220},{"Cấp":5,"Sản lượng tháng":{"Trị giá":5600,"Vật tư":[{"Tên gọi":"Tinh Quặng Ma Ngân","Số lượng":10}]},"Xây dựng":35200,"Thời hạn":90,"Bảo trì":275}]},"Tiệm Cà Phê & Giải Trí Kuoh":{"Hạng mục":"Đan phường","Áp dụng":["Quyến thuộc","Gia tộc","Tổ chức","Câu lạc bộ","Long tộc"],"Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Cấp tối đa":5,"Tiền đề":null,"Rủi ro":"Thu hút quá nhiều khách hàng siêu nhiên cải trang làm náo loạn khu phố Nhân giới.","Cấp độ":[{"Cấp":1,"Sản lượng tháng":{"Trị giá":240,"Vật tư":[{"Tên gọi":"Bánh Ngọt Gia Tăng Tinh Lực","Số lượng":3}]},"Xây dựng":1500,"Thời hạn":12,"Bảo trì":30},{"Cấp":2,"Sản lượng tháng":{"Trị giá":480,"Vật tư":[{"Tên gọi":"Bánh Ngọt Gia Tăng Tinh Lực","Số lượng":6}]},"Xây dựng":3000,"Thời hạn":24,"Bảo trì":60},{"Cấp":3,"Sản lượng tháng":{"Trị giá":960,"Vật tư":[{"Tên gọi":"Bánh Ngọt Gia Tăng Tinh Lực","Số lượng":9}]},"Xây dựng":6000,"Thời hạn":36,"Bảo trì":90},{"Cấp":4,"Sản lượng tháng":{"Trị giá":1920,"Vật tư":[{"Tên gọi":"Bánh Ngọt Gia Tăng Tinh Lực","Số lượng":12}]},"Xây dựng":12000,"Thời hạn":48,"Bảo trì":120},{"Cấp":5,"Sản lượng tháng":{"Trị giá":3840,"Vật tư":[{"Tên gọi":"Bánh Ngọt Gia Tăng Tinh Lực","Số lượng":15}]},"Xây dựng":24000,"Thời hạn":60,"Bảo trì":150}]}},"Huyết hệ":{"Long Thần & Thiên Long Tộc":{"Bổn nguyên":"Vô Hạn Long Thần Ophis & Chân Hồng Great Red","Hạng mục":"Long tộc","Thiên phú":"Long uy tối thượng áp chế bách tộc, thể phách rồng bất hoại cùng dung lượng Ma lực và Long lực khổng lồ.","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":9,"Nhịp độ":"Tôi luyện qua sinh tử chiến, cộng hưởng Longinus hoặc hấp thu tinh huyết Chân Long để mở khóa đến Long Thần Hóa."},"Thần Binh tương tự":["Xích Long Đế Thủ Giáp (Boosted Gear)","Bạch Long Hoàng Quang Dực (Divine Dividing)","Vô Hạn Long Quyền (Ouroboros Infinity)"],"Có thể dung hợp":[["Xích Long Đế Huyết Mạch","Vô Hạn Long Thần Huyết Mạch"],["Xích Long Đế Huyết Mạch","Bạch Long Hoàng Huyết Mạch"]],"Áp dụng":["Nhân loại","Sinh vật thần thoại","Thần kỳ"],"Thành viên":{"Vô Hạn Long Thần Huyết Mạch":{"Nguồn vị":"Thủy Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Nguồn sức mạnh Vô Hạn của Ophis, vượt trên mọi quy tắc ma pháp thông thường."},"Chân Hồng Long Thần Huyết Mạch":{"Nguồn vị":"Thủy Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống Long Thần của các giấc mơ Great Red thống trị Khe Hở Thứ Nguyên."},"Xích Long Đế Huyết Mạch":{"Nguồn vị":"Đích Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Chân huyết Welsh Dragon Ddraig mang quyền năng Nhân Đôi và ngọn lửa xuyên thấu vạn vật."},"Bạch Long Hoàng Huyết Mạch":{"Nguồn vị":"Đích Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Chân huyết Vanishing Dragon Albion mang quyền năng Chia Nửa và phản xạ thứ nguyên."},"Tà Long Vương Huyết Mạch":{"Nguồn vị":"Vương Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống của các Tà Long đỉnh phong như Crom Cruach, Vritra, Aži Dahāka."},"Hoàng Xích Long Thần Đế Ddraig Huyết Mạch":{"Nguồn vị":"Vương Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống đại long vương Fafnir, Tannin, Ngọc Long mang thân thể kim cương."},"Chân Long Thuần Huyết":{"Nguồn vị":"Chân Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Dòng dõi rồng cổ đại thuần khiết có sức mạnh sánh ngang Ma Vương sơ giai."},"Á Long Huyết Mạch":{"Nguồn vị":"Chi Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết mạch các loài Wyvern, Địa Long, Hỏa Long phổ biến tại Minh Giới."}}},"Ma Vương Bael & Gremory":{"Bổn nguyên":"Đại Vương Bael Đời Đầu & Công Tước Gremory","Hạng mục":"Ác quỷ 72 Trụ","Thiên phú":"Chưởng khống Sức Mạnh Hủy Diệt (Power of Destruction) nghiền nát mọi vật chất thành hư vô kèm lượng ma lực thâm hậu bậc nhất Minh Giới.","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":9,"Nhịp độ":"Nén mật độ hạt hủy diệt từ hình cầu cơ bản đến hình thái Hủy Diệt Chân Thân như Sirzechs Lucifer."},"Thần Binh tương tự":["Sức Mạnh Hủy Diệt (Power of Destruction)"],"Có thể dung hợp":[],"Áp dụng":["Nhân loại","Sinh vật thần thoại","Thần kỳ"],"Thành viên":{"Chân Tổ Hủy Diệt Ma Vương Huyết Mạch":{"Nguồn vị":"Thủy Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống biến dị đạt cấp Siêu Việt Giả như Sirzechs Lucifer, thân thể hóa thành bản nguyên Hủy Diệt thuần túy."},"Bael Đích Hệ Huyết Mạch":{"Nguồn vị":"Đích Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Dòng máu trực hệ Đại Vương đứng đầu 72 Trụ mang quyền năng hủy diệt chính thống."},"Gremory Công Tước Huyết Mạch":{"Nguồn vị":"Vương Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Dòng máu danh môn Gremory nổi danh với ma lực dồi dào, thâm tình và khả năng khống chế ma thuật tinh vi."},"Bael Bàng Chi Huyết Mạch":{"Nguồn vị":"Chi Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Nhánh phụ nhà Bael thiên về cường hóa thể chất chiến đấu."}}},"Ma Vương Lucifer & Beelzebub":{"Bổn nguyên":"Cựu Ma Vương Lucifer & Ajuka Beelzebub","Hạng mục":"Ác quỷ 72 Trụ","Thiên phú":"Đỉnh cao trí tuệ ma pháp cùng lượng ma lực khổng lồ áp đảo cả các vị thần nguyên sơ.","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":9,"Nhịp độ":"Thức tỉnh uy áp Sao Mai và khả năng viết lại cấu trúc thuật thức ma đạo."},"Thần Binh tương tự":["Bá Quân Phương Trình Thức (Kankara Formula)"],"Có thể dung hợp":[["Lucifer Ma Hoàng Huyết Mạch","Bạch Long Hoàng Huyết Mạch"]],"Áp dụng":["Nhân loại","Sinh vật thần thoại","Thần kỳ"],"Thành viên":{"Lucifer Ma Hoàng Huyết Mạch":{"Nguồn vị":"Thủy Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Dòng máu trực hệ của Ma Vương đứng đầu Lucifer đời đầu (Vali, Rizevim)."},"Beelzebub Siêu Việt Huyết Mạch":{"Nguồn vị":"Thủy Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống biến dị bậc Siêu Việt Giả của Ajuka, làm chủ phương trình chi phối ma pháp."},"Lucifuge Tể Tướng Huyết Mạch":{"Nguồn vị":"Vương Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Gia tộc cận thần mạnh nhất phục vụ Lucifer (Grayfia, Euclid), sở hữu băng ma pháp cực mạnh."}}},"Bất Tử Điểu Phenex":{"Bổn nguyên":"Hầu Tước Phenex Đời Đầu","Hạng mục":"Ác quỷ 72 Trụ","Thiên phú":"Cơ thể bất tử tái sinh siêu tốc từ ngọn lửa vàng rực, miễn nhiễm hầu hết vết thương vật lý thông thường.","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":9,"Nhịp độ":"Tinh luyện hỏa diễm phượng hoàng để tăng tốc tái sinh và giảm hao tổn tinh thần."},"Thần Binh tương tự":["Bất Tử Hỏa Phượng (Phoenix Immortality)"],"Có thể dung hợp":[],"Áp dụng":["Nhân loại","Sinh vật thần thoại"],"Thành viên":{"Phenex Thuần Huyết Huyết Mạch":{"Nguồn vị":"Vương Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết mạch đích truyền nhà Phenex (Ruval, Riser, Ravel) sở hữu bất tử viêm và Nước mắt Phượng Hoàng."},"Phenex Dư Mạch":{"Nguồn vị":"Dư Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Chi nhánh mang khả năng khống hỏa và hồi phục vết thương nhanh."}}},"Hải Xà Leviathan & Sitri":{"Bổn nguyên":"Ma Vương Leviathan & Công Tước Sitri","Hạng mục":"Ác quỷ 72 Trụ","Thiên phú":"Thao túng đại dương, băng tuyết vĩnh cửu và kết giới thủy hệ quy mô thiên tai.","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":9,"Nhịp độ":"Hòa quyện ma lực cùng dòng chảy băng thủy đến mức đóng băng không gian."},"Thần Binh tương tự":["Băng Tuyết Nữ Vương Giới (Sitri & Leviathan Frost)","Khúc Ca Biển Xanh Tận Cùng (Nereid Kyrie)"],"Có thể dung hợp":[],"Áp dụng":["Nhân loại","Sinh vật thần thoại"],"Thành viên":{"Leviathan Nguyên Sơ Huyết Mạch":{"Nguồn vị":"Đích Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống Ma Vương Leviathan cổ đại có khả năng cộng hưởng trực tiếp với Long tộc biển sâu (Ingvild)."},"Sitri Băng Hoàng Huyết Mạch":{"Nguồn vị":"Vương Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống danh môn Sitri (Serafall, Sona) tinh thông thủy-băng ma pháp và chiến lược."}}},"Quý Tộc Đặc Dị 72 Trụ (Belial & Agares)":{"Bổn nguyên":"Đại Vương Belial & Công Tước Agares","Hạng mục":"Ác quỷ 72 Trụ","Thiên phú":"Sở hữu quyền năng quy tắc dị biệt: Vô hiệu hóa năng lực (Belial) hoặc Thao túng thời gian (Agares).","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":9,"Nhịp độ":"Mở rộng phạm vi và giảm thời gian phân tích quy tắc đối phương."},"Thần Binh tương tự":["Vô Giá Trị Hóa (Worthless · Belial)","Thời Không Chi Phối (Agares Chronos)"],"Có thể dung hợp":[],"Áp dụng":["Nhân loại","Sinh vật thần thoại"],"Thành viên":{"Belial Đại Vương Huyết Mạch":{"Nguồn vị":"Đích Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết kế Vô Giá Trị Hóa của Hoàng đế Rating Game Diehauser Belial."},"Agares Thời Gian Huyết Mạch":{"Nguồn vị":"Vương Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết kế kiểm soát thời gian của nhà Công tước Seekvaira Agares."}}},"Thiên Giới & Đọa Thiên Sứ":{"Bổn nguyên":"Thần Kinh Thánh & Các Seraph Khởi Nguyên","Hạng mục":"Thánh Tộc","Thiên phú":"Ngưng tụ Thánh quang, thương ánh sáng và đôi cánh thiên sứ mang sức sát thương chí mạng lên ác ma cùng tà vật.","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":12,"Nhịp độ":"Mỗi lần đột phá mở rộng số cánh ánh sáng/cánh đen từ 2 cánh lên tối đa 12 cánh Seraph."},"Thần Binh tương tự":["Lôi Quang Đọa Thiên (Holy Lightning)"],"Có thể dung hợp":[],"Áp dụng":["Nhân loại","Sinh vật thần thoại","Thần kỳ"],"Thành viên":{"Thập Nhị Dực Seraph Huyết Mạch":{"Nguồn vị":"Đích Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Cấp bậc Đại Thiên Thần 12 cánh vàng kim như Michael, Gabriel, Uriel, Raphael."},"Khởi Nguyên Đọa Thiên Sứ Huyết Mạch":{"Nguồn vị":"Đích Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Cán bộ Grigori đời đầu 10–12 cánh đen như Azazel, Shemhazai, Baraqiel."},"Lôi Quang Thánh Ma Lai Huyết":{"Nguồn vị":"Chân Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống lai hiếm hoi dung hợp Thánh Lôi Đọa thiên sứ và Ma lực như Himejima Akeno."},"Chuyển Sinh Thiên Sứ Thánh Ấn":{"Nguồn vị":"Chi Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Brave Saint được ban thánh ân từ hệ thống bốn chất bài Tây của Thiên Giới (Dulio, Irina)."}}},"Yêu Tộc Phương Đông & Ngũ Đại Tông Gia":{"Bổn nguyên":"Cửu Vĩ Thiên Hồ · Nekomata · Tứ Thần Linh Thú","Hạng mục":"Yêu Tộc & Thần Quyến","Thiên phú":"Thân hòa linh mạch tự nhiên, thi triển Tiên thuật (Senjutsu), Yêu thuật và kết giới Âm Dương Đạo.","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":9,"Nhịp độ":"Khai mở số đuôi linh lực hoặc độ đồng bộ với Tứ Thần Thánh Thú."},"Thần Binh tương tự":["Bạch Miêu Tiên Thuật (Nekomata Senjutsu)","Cửu Vĩ Thiên Hồ Hoàng Hỏa (Kyoto Foxfire)","Chu Tước Thánh Viêm (Himejima Suzaku)"],"Có thể dung hợp":[],"Áp dụng":["Nhân loại","Sinh vật thần thoại"],"Thành viên":{"Cửu Vĩ Thiên Hồ Vương Mạch":{"Nguồn vị":"Đích Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết mạch hoàng tộc yêu quái Kyoto của Yasaka và Kunou, kết nối long mạch cố đô."},"Thượng Vị Nekomata Huyết Mạch":{"Nguồn vị":"Chân Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Chủng miêu yêu quý hiếm tinh thông Tiên thuật và Không gian thuật của Kuroka và Koneko."},"Hoàng Long & Tứ Thần Tông Gia Mạch":{"Nguồn vị":"Vương Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Dòng máu kế thừa linh thú Hoàng Long, Chu Tước, Thanh Long, Bạch Hổ, Huyền Vũ của Ngũ Đại Tông Gia."}}},"Chư Thần Thần Thoại & Huyết Tộc":{"Bổn nguyên":"Aesir Bắc Âu · Olympus Hy Lạp · Ấn Độ Thần Hệ · Chân Tổ Vampire","Hạng mục":"Thần Hệ Ngoại Giới","Thiên phú":"Sở hữu thần quyền nguyên bản hoặc bất tử huyết mạch bóng đêm độc lập với hệ thống Kinh Thánh.","Thức tỉnh":{"Cách viết":"Tầng","Số tầng":9,"Nhịp độ":"Đánh thức thần tính hoặc quyền năng Chân Tổ trong huyết quản."},"Thần Binh tương tự":["Cổ Ngữ Phù Văn Bắc Âu (Norse Rune Magic)","Huyết Tộc Chân Tổ Chi Quyền (Tepes & Carmilla)"],"Có thể dung hợp":[],"Áp dụng":["Nhân loại","Sinh vật thần thoại","Thần kỳ"],"Thành viên":{"Chủ Thần Thần Thoại Huyết Mạch":{"Nguồn vị":"Thủy Nguyên","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Dòng máu trực hệ các vị Chủ thần Odin, Zeus, Hades, Shiva."},"Nữ Võ Thần Valkyrie Huyết Mạch":{"Nguồn vị":"Chân Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Chiến nữ Bắc Âu mang thiên phú dệt ma pháp phù văn tầm xa như Rossweisse."},"Ma Cà Rồng Hoàng Tộc Huyết Mạch":{"Nguồn vị":"Chân Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Huyết thống hoàng gia Tepes & Carmilla & Vladi (Valerie, Gasper, Elmenhilde)."},"Anh Hùng Linh Cách Nhân Loại":{"Nguồn vị":"Chân Mạch","Phần":["Tiền Truyện","DxD Đầu","DxD Sau","Shin DxD"],"Thức tỉnh":null,"Giải thích":"Hậu duệ anh hùng huyền thoại như Pendragon, Siegfried, Tào Tháo, Jeanne d'Arc."}}}},"Huyết mạch nguyên tác":{"Hyoudou Issei":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Xích Long Đế Huyết Mạch","Huyết hệ":"Long Thần & Thiên Long Tộc","Nguồn vị":"Đích Nguyên","Nồng độ":65,"Tầng thức tỉnh":3,"Từ":"Ngày 20 tháng 04 năm 2009 Kỷ nguyên DxD"}]},{"Phần":"DxD Sau","Huyết mạch":[{"Tên gọi":"Xích Long Đế Huyết Mạch","Huyết hệ":"Long Thần & Thiên Long Tộc","Nguồn vị":"Đích Nguyên","Nồng độ":95,"Tầng thức tỉnh":7,"Từ":"Ngày 25 tháng 01 năm 2010 Kỷ nguyên DxD"},{"Tên gọi":"Vô Hạn Long Thần Huyết Mạch","Huyết hệ":"Long Thần & Thiên Long Tộc","Nguồn vị":"Thủy Nguyên","Nồng độ":60,"Tầng thức tỉnh":5,"Từ":"Ngày 25 tháng 01 năm 2010 Kỷ nguyên DxD"}]},{"Phần":"Shin DxD","Huyết mạch":[{"Tên gọi":"Xích Long Đế Huyết Mạch","Huyết hệ":"Long Thần & Thiên Long Tộc","Nguồn vị":"Đích Nguyên","Nồng độ":100,"Tầng thức tỉnh":9,"Từ":"Ngày 01 tháng 04 năm 2010 Kỷ nguyên DxD"},{"Tên gọi":"Vô Hạn Long Thần Huyết Mạch","Huyết hệ":"Long Thần & Thiên Long Tộc","Nguồn vị":"Thủy Nguyên","Nồng độ":75,"Tầng thức tỉnh":7,"Từ":"Ngày 01 tháng 04 năm 2010 Kỷ nguyên DxD"}]}],"Rias Gremory":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Bael Đích Hệ Huyết Mạch","Huyết hệ":"Ma Vương Bael & Gremory","Nguồn vị":"Đích Nguyên","Nồng độ":90,"Tầng thức tỉnh":5,"Từ":"Ngày 01 tháng 04 năm 2009 Kỷ nguyên DxD"},{"Tên gọi":"Gremory Công Tước Huyết Mạch","Huyết hệ":"Ma Vương Bael & Gremory","Nguồn vị":"Vương Mạch","Nồng độ":95,"Tầng thức tỉnh":6,"Từ":"Ngày 01 tháng 04 năm 2009 Kỷ nguyên DxD"}]}],"Sirzechs Gremory":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Chân Tổ Hủy Diệt Ma Vương Huyết Mạch","Huyết hệ":"Ma Vương Bael & Gremory","Nguồn vị":"Thủy Nguyên","Nồng độ":100,"Tầng thức tỉnh":9,"Từ":"Ngày 01 tháng 04 năm 2005 Kỷ nguyên DxD"}]}],"Himejima Akeno":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Lôi Quang Thánh Ma Lai Huyết","Huyết hệ":"Thiên Giới & Đọa Thiên Sứ","Nguồn vị":"Chân Mạch","Nồng độ":88,"Tầng thức tỉnh":5,"Từ":"Ngày 01 tháng 04 năm 2009 Kỷ nguyên DxD"}]}],"Toujou Koneko":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Thượng Vị Nekomata Huyết Mạch","Huyết hệ":"Yêu Tộc Phương Đông & Ngũ Đại Tông Gia","Nguồn vị":"Chân Mạch","Nồng độ":85,"Tầng thức tỉnh":4,"Từ":"Ngày 01 tháng 04 năm 2009 Kỷ nguyên DxD"}]}],"Kuroka":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Thượng Vị Nekomata Huyết Mạch","Huyết hệ":"Yêu Tộc Phương Đông & Ngũ Đại Tông Gia","Nguồn vị":"Chân Mạch","Nồng độ":95,"Tầng thức tỉnh":7,"Từ":"Ngày 01 tháng 04 năm 2009 Kỷ nguyên DxD"}]}],"Vali Lucifer":[{"Phần":"Tiền Truyện","Huyết mạch":[{"Tên gọi":"Lucifer Ma Hoàng Huyết Mạch","Huyết hệ":"Ma Vương Lucifer & Beelzebub","Nguồn vị":"Thủy Nguyên","Nồng độ":92,"Tầng thức tỉnh":6,"Từ":"Ngày 01 tháng 04 năm 2006 Kỷ nguyên DxD"},{"Tên gọi":"Bạch Long Hoàng Huyết Mạch","Huyết hệ":"Long Thần & Thiên Long Tộc","Nguồn vị":"Đích Nguyên","Nồng độ":85,"Tầng thức tỉnh":5,"Từ":"Ngày 01 tháng 04 năm 2006 Kỷ nguyên DxD"}]}],"Sona Sitri":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Sitri Băng Hoàng Huyết Mạch","Huyết hệ":"Hải Xà Leviathan & Sitri","Nguồn vị":"Vương Mạch","Nồng độ":88,"Tầng thức tỉnh":5,"Từ":"Ngày 01 tháng 04 năm 2009 Kỷ nguyên DxD"}]}],"Serafall Leviathan":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Sitri Băng Hoàng Huyết Mạch","Huyết hệ":"Hải Xà Leviathan & Sitri","Nguồn vị":"Vương Mạch","Nồng độ":100,"Tầng thức tỉnh":9,"Từ":"Ngày 01 tháng 04 năm 2005 Kỷ nguyên DxD"}]}],"Ingvild Leviathan":[{"Phần":"Shin DxD","Huyết mạch":[{"Tên gọi":"Leviathan Nguyên Sơ Huyết Mạch","Huyết hệ":"Hải Xà Leviathan & Sitri","Nguồn vị":"Đích Nguyên","Nồng độ":94,"Tầng thức tỉnh":7,"Từ":"Ngày 05 tháng 04 năm 2010 Kỷ nguyên DxD"}]}],"Ravel Phenex":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Phenex Thuần Huyết Huyết Mạch","Huyết hệ":"Bất Tử Điểu Phenex","Nguồn vị":"Vương Mạch","Nồng độ":88,"Tầng thức tỉnh":5,"Từ":"Ngày 25 tháng 04 năm 2009 Kỷ nguyên DxD"}]}],"Riser Phenex":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Phenex Thuần Huyết Huyết Mạch","Huyết hệ":"Bất Tử Điểu Phenex","Nguồn vị":"Vương Mạch","Nồng độ":92,"Tầng thức tỉnh":6,"Từ":"Ngày 25 tháng 04 năm 2009 Kỷ nguyên DxD"}]}],"Gasper Vladi":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Ma Cà Rồng Hoàng Tộc Huyết Mạch","Huyết hệ":"Chư Thần Thần Thoại & Huyết Tộc","Nguồn vị":"Chân Mạch","Nồng độ":78,"Tầng thức tỉnh":4,"Từ":"Ngày 01 tháng 06 năm 2009 Kỷ nguyên DxD"}]}],"Rossweisse":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Nữ Võ Thần Valkyrie Huyết Mạch","Huyết hệ":"Chư Thần Thần Thoại & Huyết Tộc","Nguồn vị":"Chân Mạch","Nồng độ":86,"Tầng thức tỉnh":6,"Từ":"Ngày 30 tháng 07 năm 2009 Kỷ nguyên DxD"}]}],"Yasaka":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Cửu Vĩ Thiên Hồ Vương Mạch","Huyết hệ":"Yêu Tộc Phương Đông & Ngũ Đại Tông Gia","Nguồn vị":"Đích Nguyên","Nồng độ":96,"Tầng thức tỉnh":8,"Từ":"Ngày 18 tháng 08 năm 2009 Kỷ nguyên DxD"}]}],"Ophis":[{"Phần":"DxD Đầu","Huyết mạch":[{"Tên gọi":"Vô Hạn Long Thần Huyết Mạch","Huyết hệ":"Long Thần & Thiên Long Tộc","Nguồn vị":"Thủy Nguyên","Nồng độ":100,"Tầng thức tỉnh":9,"Từ":"Ngày 01 tháng 04 năm 2005 Kỷ nguyên DxD"}]}]}};
/* Quyến thuộc & Huyết mạch · Quy tắc dùng chung (Hàm thuần túy, không chạm z, không chạm host) */
const SECT_LIMIT = Object.freeze({
  "Cơ sở vật chất": 24, "Sản nghiệp": 16, "Công trình": 6, "Môn nhân": 40, "Tổ phổ": 30, "Biên niên": 30,
  "Quyến thuộc lệnh": 10, "Chờ xử lý": 6, "Chờ xa": 2, "Giữ quyết toán": 4,
  "Thần Khí truyền thừa": 6, "Bí pháp": 12, "Trấn tông chi bảo": 8, "Tổ huấn": 8,
  "Vật tư": 30, "Huyết mạch": 5, "Đổi đời": 10, "Tháng quyết toán": 1200, "Nhắc nhở": 12,
});
const SECT_FORMS = Object.freeze(['Quyến thuộc', 'Gia tộc', 'Tổ chức', 'Câu lạc bộ', 'Long tộc']);
const SECT_RANKS = Object.freeze(['Tông chủ', 'Trưởng lão', 'Đệ tử cốt lõi', 'Đệ tử']);
const SECT_ORIGINS = Object.freeze(['Tay trắng lập nghiệp', 'Kế thừa gia tộc', 'Quyến thuộc nguyên tác', 'Lập quyến thuộc trong chính văn']);
const SECT_PHASES = Object.freeze(['Sơ khai', 'Hưng khởi', 'Đỉnh thịnh', 'Thủ thành', 'Suy lạc', 'Trung hưng', 'Phúc diệt']);
const PHASE_STEP = Object.freeze({
  'Sơ khai': ['Hưng khởi'],
  'Hưng khởi': ['Đỉnh thịnh', 'Suy lạc'],
  'Đỉnh thịnh': ['Thủ thành', 'Suy lạc'],
  'Thủ thành': ['Đỉnh thịnh', 'Suy lạc'],
  'Suy lạc': ['Trung hưng', 'Thủ thành'],
  'Trung hưng': ['Đỉnh thịnh', 'Thủ thành', 'Suy lạc'],
  'Phúc diệt': ['Sơ khai'],
});
const FAC_KINDS = Object.freeze(['Tu luyện', 'Dược viên', 'Rèn đúc', 'Ma đạo', 'Tàng kinh', 'Hộ tông', 'Thú viên', 'Cư sở', 'Huyết mạch', 'Tế tự', 'Khác']);
const IND_KINDS = Object.freeze(['Dược điếm', 'Đan phường', 'Xưởng rèn', 'Đấu giá hành', 'Quặng mạch', 'Thương đội', 'Xưởng ma đạo khí', 'Xưởng khải giáp Cấm Thủ', 'Xưởng thần trang cơ giáp', 'Điền trang', 'Tửu lâu', 'Hàng vận', 'Khác']);
const ORDER_KINDS = Object.freeze(['Xây dựng', 'Nâng cấp', 'Tu sửa', 'Mở sản nghiệp', 'Phái đi', 'Thu đồ', 'Bế quan', 'Ngoại giao', 'Động dụng nội tình', 'Khác']);
const TREASURE_KINDS = Object.freeze(['Thần binh', 'Ma đạo khí', 'Khải giáp Cấm Thủ', 'Quân Cờ Ác Quỷ', 'Thánh thảo', 'Điển tịch', 'Khác']);
const STANCES = Object.freeze(['Đồng minh', 'Hữu hảo', 'Trung lập', 'Địch thị', 'Tử địch']);
const BLOOD_SOURCES = Object.freeze(['Thủy Nguyên', 'Đích Nguyên', 'Vương Mạch', 'Chân Mạch', 'Chi Mạch', 'Dư Mạch']);
const BLOOD_TIERS = Object.freeze(['Thái Sơ', 'Chí Tôn', 'Đế Hoàng', 'Chân Linh', 'Linh Huyết', 'Phàm Huyết']);
const BLOOD_ORIGINS = Object.freeze(['Tiên thiên', 'Phản tổ', 'Biến dị', 'Dung hợp', 'Thần tứ', 'Cơ duyên', 'Thiết lập khai cuộc']);
const NEXT_PART_VN = Object.freeze({ 'Tiền Truyện': 'DxD Đầu', 'DxD Đầu': 'DxD Sau', 'DxD Sau': 'Shin DxD', 'Shin DxD': null });

const HEIR_SOUL_PTS = Object.freeze({ 'Phế': 0, 'Phổ thông': 5, 'Ưu tú': 10, 'Đỉnh cấp': 20, 'Thần cấp': 60, 'Siêu Thần cấp': 120 });
const BLOOD_TIER_PTS = Object.freeze({ 'Phàm Huyết': 5, 'Linh Huyết': 10, 'Chân Linh': 20, 'Đế Hoàng': 40, 'Chí Tôn': 60, 'Thái Sơ': 120 });
const GOD_SOUL_EXCEPT = Object.freeze({"Xích Long Thần Đế Huyết Mạch":"Siêu Thần cấp","Bạch Long Hoàng Cực Quang Huyết Mạch":"Siêu Thần cấp","Vô Hạn Long Thần Ophis Huyết Mạch":"Siêu Thần cấp","Chân Hồng Long Thần Đế Great Red Huyết Mạch":"Siêu Thần cấp","Huyết Mạch Long Thần":"Siêu Thần cấp","Boosted Gear":"Siêu Thần cấp","Divine Dividing":"Siêu Thần cấp","True Longinus":"Siêu Thần cấp"});
const QUALITY_ORDER = Object.freeze(['Phế', 'Phổ thông', 'Ưu tú', 'Đỉnh cấp', 'Thần cấp', 'Siêu Thần cấp']);
const REPAIR_RATE = 0.4;
const HEIR_ACCRUE = Object.freeze({ 'Thần Khí': 2, 'Bí pháp': 1, 'Bảo': 1, 'Thần binh': 3 });
const DIVINE_SEAT = /thần giới|dị giới|thượng giới|thần vực|thần quốc|thần điện|thần sơn|thần cung|神界|异界|上界|神域|神国|神殿|神山|神宫/iu;

const SBC_NOTES = [];
function sbcNote(s) { if (s && !SBC_NOTES.includes(s) && SBC_NOTES.length < 40) SBC_NOTES.push(s); }

const sbcClone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const sbcFull = (s) => (typeof fullDateKey === 'function' ? fullDateKey(s) : dateKey(s));
function takeN(rec, n) {
  if (!isObj(rec)) return {};
  const ks = Object.keys(rec);
  if (ks.length <= n) return rec;
  const out = {};
  for (const k of ks.slice(0, n)) out[k] = rec[k];
  return out;
}

// ───────── Tra cứu bảng dữ liệu SBC ─────────
const sbcFac = (n) => (n && SBC['Cơ sở vật chất'] && SBC['Cơ sở vật chất'][n]) || null;
const sbcInd = (n) => (n && SBC['Sản nghiệp'] && SBC['Sản nghiệp'][n]) || null;
const sbcTpl = (n) => sbcFac(n) || sbcInd(n);
function tplLevel(t, lv) {
  if (!t || !Array.isArray(t['Cấp độ']) || !t['Cấp độ'].length) return null;
  const n = clampN(Math.round(isNum(lv) ? lv : 1), 1, t['Cấp độ'].length);
  return t['Cấp độ'].find((x) => x['Cấp'] === n) || t['Cấp độ'][n - 1];
}
const rankRows = () => SBC['Vị giai'] || [];
const rankNo = (name) => rankRows().findIndex((r) => r['Tên gọi'] === name);
function rankOfScore(score) {
  const rows = rankRows();
  let row = rows[0] || { 'Tên gọi': 'Thảo Mãng Vi Mạt', 'Điểm thực lực': 0 };
  for (const r of rows) if (score >= (r['Điểm thực lực'] || 0)) row = r;
  return row;
}
const rankRow = (name) => rankRows().find((r) => r['Tên gọi'] === name) || null;

// ───────── Tiền bạc Quyến thuộc ─────────
const MORTAL_PARTS = new Set(['Tiền Truyện', 'DxD Đầu', 'DxD Sau', 'Shin DxD']);
function mortalPartByDate(today) {
  if (!isNum(today)) return 'Tiền Truyện';
  const idx = typeof ACT_INDEX !== 'undefined' ? ACT_INDEX : null;
  const d2End = (idx && typeof partEnd === 'function' && partEnd(idx, 'DxD Đầu')) || 126440710;
  if (today > d2End) return 'Shin DxD';
  const d1End = (idx && typeof partEnd === 'function' && partEnd(idx, 'Tiền Truyện')) || 26650620;
  if (today > d1End) return 'DxD Đầu';
  return 'Tiền Truyện';
}
function sectCoinPart(s, today, partHint) {
  const sect = s && isObj(s['Quyến thuộc']) ? s['Quyến thuộc'] : s;
  if (sect && typeof sect['Trú địa'] === 'string' && DIVINE_SEAT.test(sect['Trú địa'])) return 'Thần Vực';
  const curPart = partHint || (s && isObj(s['Thời không']) && s['Thời không']['Phần hiện tại']) || null;
  if (curPart && MORTAL_PARTS.has(curPart)) return curPart;
  return mortalPartByDate(today);
}
const sectContentPart = (cp) => (cp === 'Thần Vực' ? 'DxD Sau' : cp);
function coinBook(cp) {
  if (cp === 'Thần Vực') return { 'Tệ': 'Tệ trị quyến thuộc', 'Tỷ lệ': 1 };
  const t = (SBC['Trị giá tiền'] && SBC['Trị giá tiền'][cp]) || { 'Ma Kim': 1 };
  const [cur, rate] = Object.entries(t)[0];
  return { 'Tệ': cur, 'Tỷ lệ': rate };
}
const SOUL_PARTS = new Set(['Tiền Truyện', 'DxD Đầu', 'DxD Sau']);
function vaultValue(money, cp) {
  if (!isObj(money)) return 0;
  if (SOUL_PARTS.has(cp)) {
    let c = 0;
    for (const [k, v] of Object.entries(money)) {
      const u = SOUL_COIN_UNIT[String(k).trim().toLowerCase()];
      if (u && isNum(v)) c += v * u;
    }
    return c / 100;
  }
  if (cp === 'Thần Vực') return isNum(money['Tệ trị quyến thuộc']) ? money['Tệ trị quyến thuộc'] : isNum(money['宗门币值']) ? money['宗门币值'] : 0;
  const t = (SBC['Trị giá tiền'] && SBC['Trị giá tiền'][cp]) || {};
  let s = 0;
  for (const [k, v] of Object.entries(money)) {
    if (!isNum(v)) continue;
    const rate = t[k] || (k === 'Điểm Azazel Cup' ? 1000 : 0);
    if (rate) s += v / rate;
  }
  return s;
}
function normVault(money, cp) {
  if (cp === 'Thần Vực') {
    const raw = isObj(money) ? (money['Tệ trị quyến thuộc'] !== undefined ? money['Tệ trị quyến thuộc'] : money['宗门币值']) : null;
    const n = parseAmount(raw);
    return { 'Tệ trị quyến thuộc': Math.max(0, Math.round(isNum(n) ? n : 0)) };
  }
  const out = normalizeWallet(isObj(money) ? money : {}, cp);
  if (!SOUL_PARTS.has(cp)) {
    const cur = coinBook(cp)['Tệ'];
    if (!(cur in out)) out[cur] = 0;
  }
  return out;
}
function vaultAdd(money, cp, value) {
  const m = normVault(money, cp);
  if (SOUL_PARTS.has(cp)) {
    const c = (m['Ma Kim'] || 0) * 100 + (m['Ma Ngân'] || 0) * 10 + (m['Ma Đồng'] || 0) + Math.round(value * 100);
    return c < 0 ? null : splitCopper(c);
  }
  const book = coinBook(cp), cur = book['Tệ'], rate = book['Tỷ lệ'];
  const total = vaultValue(m, cp) + value;
  if (total < -1e-9) return null;
  const own = (m[cur] || 0) + Math.round(value * rate);
  if (own >= 0) return { ...m, [cur]: own };
  return { [cur]: Math.max(0, Math.round(total * rate)) };
}
function syncCrossPartVault(P, S, cpFrom, cpTo, log) {
  if (!P || !S || !cpFrom || !cpTo || cpFrom === cpTo) return false;
  if (SOUL_PARTS.has(cpFrom) && SOUL_PARTS.has(cpTo)) return false;
  const oldMoney = isObj(P['Công khố'] && P['Công khố']['Tiền']) ? P['Công khố']['Tiền'] : null;
  const oldVal = vaultValue(oldMoney, cpFrom);
  if (!(oldVal > 0)) return false;
  const curMoney = isObj(S['Công khố'] && S['Công khố']['Tiền']) ? S['Công khố']['Tiền'] : {};
  const curVal = vaultValue(curMoney, cpTo);
  if (curVal > 0) return false;
  S['Công khố'] = isObj(S['Công khố']) ? S['Công khố'] : { 'Tiền': {}, 'Vật tư': {} };
  S['Công khố']['Tiền'] = vaultAdd({}, cpTo, oldVal) || normVault({}, cpTo);
  if (Array.isArray(log)) log.push(`Công khố quyến thuộc quy đổi bảo toàn giá trị (${cpFrom} → ${cpTo}): ${Math.round(oldVal * 100) / 100} Tệ trị quyến thuộc`);
  return true;
}
function walletAddValue(wallet, part, value) {
  if (!isNum(value) || value <= 0) return wallet;
  if (part === 'Tiền Truyện' || part === 'DxD Đầu') {
    const m = normalizeWallet(isObj(wallet) ? wallet : {}, part);
    return splitCopper((m['Ma Kim'] || 0) * 100 + (m['Ma Ngân'] || 0) * 10 + (m['Ma Đồng'] || 0) + Math.round(value * 100));
  }
  if (part === 'Shin DxD') {
    const book = coinBook(part), cur = book['Tệ'], rate = book['Tỷ lệ'];
    const m = normalizeWallet(isObj(wallet) ? wallet : {}, part);
    return { ...m, [cur]: (m[cur] || 0) + Math.round(value * rate) };
  }
  return wallet;
}

// ───────── Huyết mạch ─────────
function bloodLine(name) {
  if (!name) return null;
  const raw = String(name).trim();
  const cands = [raw];
  if (!/huyết mạch$/iu.test(raw)) {
    cands.push(raw + ' Huyết Mạch', raw + ' huyết mạch');
  }
  for (const [sn, sys] of Object.entries(SBC['Huyết hệ'] || {})) {
    const members = sys['Thành viên'] || {};
    for (const c of cands) {
      if (members[c]) return { 'Tên hệ': sn, 'Hệ': sys, 'Thành viên': members[c], 'Tên chuẩn': c };
    }
  }
  return null;
}
const bloodSys = (name) => (name && SBC['Huyết hệ'] && SBC['Huyết hệ'][name]) || null;
const srcNo = (s) => { const i = BLOOD_SOURCES.indexOf(s); return i < 0 ? 5 : i; };
const tierNo = (t) => { const i = BLOOD_TIERS.indexOf(t); return i < 0 ? 5 : i; };
function bloodTier(src, purity) {
  return BLOOD_TIERS[Math.min(5, srcNo(src) + (isNum(purity) && purity >= 30 ? 0 : 1))];
}
function wakeCap(name, b) {
  const m = bloodLine(name);
  const sys = (m && m['Hệ']) || bloodSys(b && b['Huyết hệ']);
  const w = (m && m['Thành viên']['Thức tỉnh']) || (sys && sys['Thức tỉnh']);
  return w && isNum(w['Số tầng']) ? w['Số tầng'] : 9;
}
// Đồng nguyên thống hợp: khi trong cùng huyết hệ đã dung hợp ra Thủy Nguyên (như Long Thần), tự động hợp nhất song mạch tiền thân (Xích Long Thần Đế Ddraig + Vô Hạn Long Thần Ophis) tránh tính trùng
const UNIFIED_SUB_BLOODS = Object.freeze({
  'Long Thần Huyết Mạch': ['Xích Long Thần Đế Ddraig Huyết Mạch', 'Vô Hạn Long Thần Ophis Huyết Mạch', 'Xích Long Thần Đế Ddraig huyết mạch', 'Vô Hạn Long Thần Ophis huyết mạch', 'Xích Long Thần Đế Ddraig', 'Vô Hạn Long Thần Ophis'],
  'Long Thần huyết mạch': ['Xích Long Thần Đế Ddraig Huyết Mạch', 'Vô Hạn Long Thần Ophis Huyết Mạch', 'Xích Long Thần Đế Ddraig huyết mạch', 'Vô Hạn Long Thần Ophis huyết mạch', 'Xích Long Thần Đế Ddraig', 'Vô Hạn Long Thần Ophis'],
  'Long Thần': ['Xích Long Thần Đế Ddraig Huyết Mạch', 'Vô Hạn Long Thần Ophis Huyết Mạch', 'Xích Long Thần Đế Ddraig huyết mạch', 'Vô Hạn Long Thần Ophis huyết mạch', 'Xích Long Thần Đế Ddraig', 'Vô Hạn Long Thần Ophis'],
});
function finishBloods(map, who) {
  if (!isObj(map)) return {};
  const keys = Object.keys(map);
  const drop = new Set();
  for (const k of keys) {
    const subs = UNIFIED_SUB_BLOODS[k];
    if (!subs || !isObj(map[k])) continue;
    for (const sub of subs) {
      if (sub in map && sub !== k) {
        drop.add(sub);
        sbcNote(`${who || 'Nhân vật'} đã mang Thủy Nguyên "${k}", tự động thống hợp "${sub}" (không tính đúp)`);
      }
    }
  }
  const out = {};
  for (const [n, b] of Object.entries(map)) {
    if (!isObj(b) || drop.has(n)) continue;
    if (Object.keys(out).length >= SECT_LIMIT['Huyết mạch']) {
      sbcNote(`${who || 'Nhân vật'} có hơn ${SECT_LIMIT['Huyết mạch']} Huyết mạch: đã bỏ “${n}”`);
      continue;
    }
    const m = bloodLine(n);
    if (!b['Huyết hệ'] && m) b['Huyết hệ'] = m['Tên hệ'];
    b['Giới hạn thức tỉnh'] = wakeCap(n, b);
    b['Tầng thức tỉnh'] = clampN(isNum(b['Tầng thức tỉnh']) ? b['Tầng thức tỉnh'] : 0, 0, b['Giới hạn thức tỉnh']);
    b['Phẩm cấp'] = bloodTier(b['Nguồn vị'], b['Nồng độ']);
    if (!b['Thiên phú']) {
      const sys = bloodSys(b['Huyết hệ']);
      if (sys && sys['Thiên phú']) b['Thiên phú'] = [...String(sys['Thiên phú'])].slice(0, 200).join('');
    }
    out[n] = b;
  }
  return out;
}
function strongestBlood(map) {
  let best = null;
  for (const [n, b] of entriesOf(map)) {
    if (!isObj(b)) continue;
    const t = tierNo(b['Phẩm cấp'] || bloodTier(b['Nguồn vị'], b['Nồng độ'])), s = srcNo(b['Nguồn vị']), c = isNum(b['Nồng độ']) ? b['Nồng độ'] : 0;
    if (!best || t < best.t || (t === best.t && (s < best.s || (s === best.s && c > best.c)))) best = { n, b, t, s, c };
  }
  return best ? [best.n, best.b] : null;
}
const bloodEntry = (b, extra) => ({
  'Huyết hệ': b['Huyết hệ'] || '',
  'Nguồn vị': BLOOD_SOURCES.includes(b['Nguồn vị']) ? b['Nguồn vị'] : 'Dư Mạch',
  'Nồng độ': isNum(b['Nồng độ']) ? b['Nồng độ'] : 0,
  'Tầng thức tỉnh': isNum(b['Tầng thức tỉnh']) ? b['Tầng thức tỉnh'] : 0,
  'Giới hạn thức tỉnh': null,
  'Phẩm cấp': null,
  'Nguồn gốc': BLOOD_ORIGINS.includes(b['Nguồn gốc']) ? b['Nguồn gốc'] : 'Tiên thiên',
  'Biến từ': Array.isArray(b['Biến từ']) && b['Biến từ'].length ? b['Biến từ'] : null,
  'Thiên phú': b['Thiên phú'] || '',
  'Ngày nhận': b['Ngày nhận'] || null,
  ...(extra || {}),
});
function isCoexistingPair(sysName, nameA, nameB) {
  if (!sysName || nameA === nameB) return false;
  const sys = bloodSys(sysName);
  const pairs = (sys && Array.isArray(sys['Có thể dung hợp'])) ? sys['Có thể dung hợp'] : [];
  return pairs.some((pair) => Array.isArray(pair) && pair.includes(nameA) && pair.includes(nameB));
}
function canonBloods(fullName, part, today) {
  const rows = (SBC['Huyết mạch nguyên tác'] || {})[fullName];
  if (!rows) return null;
  const items = [];
  for (const r of rows) if (r['Phần'] === part) for (const b of (r['Huyết mạch'] || [])) items.push(b);
  if (!items.length) return null;
  const k = (b) => { const x = dateKey(b['Từ']); return x == null ? -Infinity : x; };
  items.sort((a, b) => k(a) - k(b));
  let use = isNum(today) ? items.filter((b) => k(b) <= today) : items;
  if (!use.length) {
    const firstDay = k(items[0]);
    use = items.filter((b) => k(b) === firstDay);
  }
  const active = [];
  for (const b of use) {
    const sys = b['Huyết hệ'] || b['Tên gọi'];
    for (let i = active.length - 1; i >= 0; i -= 1) {
      const prev = active[i];
      const prevSys = prev['Huyết hệ'] || prev['Tên gọi'];
      if (prev['Tên gọi'] === b['Tên gọi']) { active.splice(i, 1); continue; }
      if (prevSys === sys && !isCoexistingPair(sys, prev['Tên gọi'], b['Tên gọi'])) active.splice(i, 1);
    }
    active.push(b);
  }
  const out = {};
  for (const b of active.slice(-SECT_LIMIT['Huyết mạch'])) out[b['Tên gọi']] = bloodEntry({ ...b, 'Ngày nhận': b['Từ'] || null });
  return out;
}
function speciesBloods(species) {
  if (!species) return null;
  const s = String(species).replace(/\s*Huyết [Mm]ạch$/u, '').trim();
  if (s.length < 2) return null;
  for (const [sn, sys] of Object.entries(SBC['Huyết hệ'] || {})) {
    if (sys['Hạng mục'] === 'Thần minh') continue;
    const ms = Object.entries(sys['Thành viên'] || {});
    const core = (n) => n.replace(/\s*Huyết [Mm]ạch$/u, '').trim();
    let hit = ms.find(([n]) => core(n).toLowerCase() === s.toLowerCase())
      || ms.find(([n]) => core(n).length >= 3 && s.toLowerCase().includes(core(n).toLowerCase()));
    if (!hit && (sn.toLowerCase() === s.toLowerCase() || String(sys['Bổn nguyên'] || '').toLowerCase() === s.toLowerCase() || (sn.length >= 2 && s.toLowerCase().includes(sn.toLowerCase())))) {
      hit = ms.find(([, m]) => m['Nguồn vị'] === 'Chân Mạch') || null;
    }
    if (hit) return { [hit[0]]: bloodEntry({ 'Huyết hệ': sn, 'Nguồn vị': hit[1]['Nguồn vị'], 'Nồng độ': 80 }) };
  }
  return null;
}

// ── Áp chế huyết mạch ──
function bloodSide(p) {
  const sys = new Map();
  for (const [n, b] of entriesOf(p && p['Huyết mạch'])) {
    if (!isObj(b)) continue;
    const key = b['Huyết hệ'] || ((bloodLine(n) || {})['Tên hệ']) || n;
    const t = tierNo(b['Phẩm cấp'] || bloodTier(b['Nguồn vị'], b['Nồng độ'])), s = srcNo(b['Nguồn vị']);
    const cur = sys.get(key);
    if (!cur || t < cur.t || (t === cur.t && s < cur.s)) sys.set(key, { 'Tên': n, t, s, 'Tương tự': false });
  }
  for (const [wn, w] of entriesOf(p && p['Thần Khí'])) {
    if (!w || w['Hình thái'] !== 'Thần Khí Sinh Linh') continue;
    for (const [sn, x] of Object.entries(SBC['Huyết hệ'] || {})) {
      if ((x['Thần Khí tương tự'] || []).includes(wn) && !sys.has(sn)) sys.set(sn, { 'Tên': wn, t: 5, s: 6, 'Tương tự': true });
    }
  }
  return sys;
}
function bloodRelation(a, b) {
  const A = bloodSide(a), B = bloodSide(b);
  let best = null;
  for (const [sn, x] of A) {
    const y = B.get(sn);
    if (!y) continue;
    const d = y.t - x.t;
    let c;
    if (d) c = { 'Mạnh': d > 0 ? 'a' : 'b', 'Huyết hệ': sn, 'Chênh lệch': Math.abs(d), 'Uy áp': false, 'Tương tự': d > 0 ? y['Tương tự'] : x['Tương tự'] };
    else if (x.s !== y.s) c = { 'Mạnh': x.s < y.s ? 'a' : 'b', 'Huyết hệ': sn, 'Chênh lệch': 0, 'Uy áp': false, 'Tương tự': false };
    else c = { 'Mạnh': null, 'Huyết hệ': sn, 'Chênh lệch': 0, 'Uy áp': false, 'Tương tự': false };
    if (!best || c['Chênh lệch'] > best['Chênh lệch'] || (best['Mạnh'] == null && c['Mạnh'] != null)) best = c;
  }
  if (best && best['Mạnh'] && best['Chênh lệch']) return best;
  const top = (M) => { let r = null; for (const [sn, x] of M) if (!x['Tương tự'] && (!r || x.t < r.t)) r = { ...x, 'Hệ': sn }; return r; };
  const ta = top(A), tb = top(B);
  if (ta && tb && ta['Hệ'] !== tb['Hệ'] && Math.abs(ta.t - tb.t) >= 2) {
    const [hi, lo] = ta.t < tb.t ? [ta, tb] : [tb, ta];
    return { 'Mạnh': ta.t < tb.t ? 'a' : 'b', 'Huyết hệ': `${hi['Hệ']} › ${lo['Hệ']}`, 'Chênh lệch': Math.abs(ta.t - tb.t), 'Uy áp': true, 'Tương tự': false };
  }
  return best;
}
const realmNo = (r) => (r ? SPIRIT_REALMS.indexOf(r) : -1);
function attrList(p, onlyPeak) {
  const out = [];
  for (const [, w] of entriesOf(p && p['Thần Khí'])) {
    for (const a of (w && w['Thuộc tính']) || []) if (a && a['Tên gọi'] && (!onlyPeak || a['Cực chí'])) out.push(a['Tên gọi']);
  }
  return out;
}
function pressureLimit(rel, strong, weak) {
  if (!rel || rel['Uy áp'] || !rel['Chênh lệch']) return { 'Hạn chế': 0, 'Triệt tiêu': [] };
  const off = [];
  if (weak['Thần vị']) off.push('Thần vị');
  if (weak['Cực chí'].some((x) => strong['Thuộc tính'].includes(x))) off.push('Cực chí cùng thuộc tính');
  if (realmNo(weak['Cảnh giới']) >= 0 && realmNo(weak['Cảnh giới']) > realmNo(strong['Cảnh giới'])) off.push('Cảnh giới tinh thần cao hơn');
  const d = rel['Chênh lệch'] - off.length;
  if (d <= 0) return { 'Hạn chế': 0, 'Triệt tiêu': off };
  const gap = (weak['Bậc số'] || 0) - (strong['Bậc số'] || 0);
  if (gap >= 20 || weak['Đại tầng bậc'] > strong['Đại tầng bậc']) return { 'Hạn chế': 0, 'Triệt tiêu': [...off, 'Tu vi chênh lệch quá lớn, chỉ còn uy hiếp'] };
  let lim = Math.min(30, 10 * d);
  if (gap >= 10) lim = Math.floor(lim / 2);
  if (rel['Tương tự']) lim = Math.floor(lim / 2);
  return { 'Hạn chế': lim, 'Triệt tiêu': off };
}
function pressSide(p, refLv, part, seat) {
  const god = !!seat;
  return {
    'Bậc số': isNum(refLv) ? refLv : 0,
    'Thần vị': god,
    'Đại tầng bậc': lifeTierOf(p || { 'Thần đồ': god ? { 'Thần vị': { 'Thần giai': 'Thần Linh Hạ Vị' } } : {} }, part),
    'Cảnh giới': (p && p['Tinh thần lực'] && p['Tinh thần lực']['Cảnh giới']) || null,
    'Thuộc tính': attrList(p, false),
    'Cực chí': attrList(p, true),
  };
}
function applySuppressionToPower(pw, pct, part) {
  if (!pw || !pct) return;
  const k = Math.max(0.5, 1 - pct / 100);
  pw['Thực chiến'] = Math.max(1, Math.round(pw['Thực chiến'] * k));
  pw['Văn bản thực chiến'] = fmtPower(pw['Thực chiến']);
  pw['Bậc quy đổi'] = realmLvOfPower(pw['Thực chiến']);
  pw['Cảnh giới quy đổi'] = realmTextOfPower(pw['Thực chiến'], part);
  if (pw['Vùng nhân']) pw['Vùng nhân']['Trạng thái'] = Math.round((pw['Thực chiến'] / Math.max(1, pw['Thường thái'])) * 100) / 100;
}
function applyBloodRelations(r, part, info) {
  const hero = r['Nhân vật chính'];
  for (const [, p] of entriesOf(r['Nhân vật'])) {
    const rel = bloodRelation(p, hero);
    p['Quan hệ huyết mạch'] = rel
      ? { 'Phương hướng': rel['Mạnh'] === 'a' ? 'Thượng vị' : rel['Mạnh'] === 'b' ? 'Hạ vị' : 'Đồng vị', 'Huyết hệ': rel['Huyết hệ'], 'Chênh lệch': rel['Chênh lệch'] }
      : null;
  }
  const b = r['Chiến đấu'];
  let changed = false, heroLim = 0, heroSrc = '';
  const heroRefLv = realmLvOfPower(hero['Chiến lực'] ? hero['Chiến lực']['Thường thái'] : 10);
  for (const [n, o] of entriesOf(b && b['Đối thủ'])) {
    o['Áp chế huyết mạch'] = null;
    if (!b['Đang giao chiến']) continue;
    const linked = o['Hồ sơ'] && r['Nhân vật'] && r['Nhân vật'][o['Hồ sơ']];
    const foe = { 'Huyết mạch': Object.keys(o['Huyết mạch'] || {}).length ? o['Huyết mạch'] : (linked && linked['Huyết mạch']) || {}, 'Thần Khí': (linked && linked['Thần Khí']) || {}, 'Tinh thần lực': linked && linked['Tinh thần lực'] };
    const rel = bloodRelation(hero, foe);
    if (!rel || !rel['Mạnh']) continue;
    const meta = (info && info[n]) || { 'Bậc thường thái': o['Chiến lực'] ? realmLvOfPower(o['Chiến lực']['Thường thái']) : 10, 'Thần vị': !!o['Thần vị'] };
    const hs = pressSide(hero, heroRefLv, part, isTrueGod(hero));
    const fs = pressSide(foe, meta['Bậc thường thái'], part, meta['Thần vị']);
    const mine = rel['Mạnh'] === 'a';
    const res = pressureLimit(rel, mine ? hs : fs, mine ? fs : hs);
    const lim = res['Hạn chế'], off = res['Triệt tiêu'];
    o['Áp chế huyết mạch'] = {
      'Phương hướng': mine ? 'Ta áp chế đối phương' : 'Đối phương áp chế ta',
      'Huyết hệ': rel['Huyết hệ'], 'Chênh lệch': rel['Chênh lệch'], 'Hạn chế': lim, 'Uy áp': rel['Uy áp'], 'Triệt tiêu': off,
    };
    if (mine && lim && o['Chiến lực']) {
      applySuppressionToPower(o['Chiến lực'], lim, part);
      changed = true;
    }
    if (!mine && lim > heroLim) {
      heroLim = lim;
      heroSrc = `Huyết mạch ${rel['Huyết hệ']} của ${n} (hơn ${rel['Chênh lệch']} bậc, Chiến lực thực chiến -${lim}%)${rel['Tương tự'] ? ', Thần Khí tương tự chỉ áp chế Thần Khí & Thức kỹ' : ''}`;
    }
  }
  if (heroLim) {
    for (const k of Object.keys(hero['Trạng thái hiệu lực'])) if (k !== 'Áp chế huyết mạch' && /Áp chế huyết mạch/iu.test(k) && !hero['Trạng thái hiệu lực'][k]['Tự động']) delete hero['Trạng thái hiệu lực'][k];
    hero['Trạng thái hiệu lực']['Áp chế huyết mạch'] = { 'Loại hình': 'Hạn chế', 'Mức độ': 'Bị hạn chế nhẹ', 'Trị số': heroLim, 'Còn lại': 'Trong lúc giao chiến', 'Nguồn gốc': heroSrc, 'Tự động': true };
    applySuppressionToPower(hero['Chiến lực'], heroLim, part);
    changed = true;
  }
  return changed;
}

// ───────── Thần Khí Thần cấp (§5) ─────────
function guardGodSoul(p, who) {
  for (const [n, w] of entriesOf(p && p['Thần Khí'])) {
    if (!w || (w['Phẩm chất'] !== 'Thần cấp' && w['Phẩm chất'] !== 'Siêu Thần cấp')) continue;
    const way = (w['Nhận được'] && (w['Nhận được']['Phương thức'] || w['Nhận được']['Cách thức'])) || '';
    if (/^Thiết lập khai cuộc|^开局设定/iu.test(way)) continue;
    const cap = GOD_SOUL_EXCEPT[n] || (/^(?:Kim|Ngân) Vân Lam Ngân (?:Thảo|Hoàng)|^(?:Boosted Gear|Boosted Gear Scale Mail) [Vv]ân (?:[Vv]àng|[Bb]ạc)|^(?:Thất Thải |Cửu Thải )?Long Thần(?: [Hh]uyết [Mm]ạch)?$/iu.test(n) ? 'Siêu Thần cấp' : null);
    if (cap) {
      if (QUALITY_ORDER.indexOf(w['Phẩm chất']) > QUALITY_ORDER.indexOf(cap)) {
        w['Phẩm chất'] = cap;
        sbcNote(`${who}·${n} tối đa ${cap}, đã điều chỉnh về ${cap}.`);
      }
      continue;
    }
    if (w['Hình thái'] === 'Longinus Thánh Tích') continue;
    if ((SBC['Tiến hóa Thần cấp'] || []).some((x) => x['Thần Khí'] === n)) continue;
    if (w['Tiến hóa'] && w['Tiến hóa']['Từ']) {
      sbcNote(`${who}·${n} ghi ${w['Phẩm chất']}, có tiến hóa nhưng không thuộc danh sách nguyên tác: chính văn cần viết rõ cơ duyên tiến hóa.`);
      continue;
    }
    w['Phẩm chất'] = 'Đỉnh cấp';
    sbcNote(`${who}·${n} không phải Longinus Thánh Tích, chưa tiến hóa và không phải thiết lập khai cuộc, tối đa Đỉnh cấp, đã điều chỉnh về Đỉnh cấp.`);
  }
}
// ───────── Dẫn xuất Quyến thuộc ─────────
const postKey = (post, explicitRank) => {
  if (explicitRank && SECT_RANKS.includes(explicitRank)) return explicitRank;
  const s = String(post || '').trim();
  if (/tông chủ|tộc trưởng|thủ lĩnh|tộc vương|viện trưởng|chưởng môn|gia chủ|minh chủ|giáo hoàng|giáo chủ|môn chủ|trang chủ|cốc chủ|các chủ|điện chủ|phong chủ|đảo chủ|thành chủ|bang chủ|đường chủ|trại chủ|quán chủ|phủ chủ|cung chủ|lâu chủ|tháp chủ|đại tế tư|kiếm thủ|khôi thủ|宗主|族长|首领|族王|王$|皇$|帝$|院长|掌门|家主|家督|盟主|教皇|教主|门主|庄主|谷主|阁主|殿主|峰主|岛主|城主|帮主|堂主|寨主|馆主|府主|宫主|楼主|塔主|大祭司|剑首|魁首|龙头|总瓢把子/iu.test(s)
      && !/thiếu|phó|少|副/iu.test(s)) return 'Tông chủ';
  if (/trưởng lão|hộ pháp|lão tổ|cung phụng|thái thượng|phó|khách khanh|chấp sự|tế tư|thủ tọa|viện thủ|tiên sinh|đạo sư|túc lão|长老|护法|老祖|供奉|太上|副|客卿|执事|祭司|首座|院首|先生|导师|宿老/iu.test(s)
      && !/thiếu|少/iu.test(s)) return 'Trưởng lão';
  if (/thiếu|cốt lõi|đích hệ|truyền nhân|thánh tử|thánh nữ|thần tử|thần nữ|thế tử|thiếu chủ|trữ quân|đại tiểu thư|đại công tử|thân truyền|chân truyền|thủ đồ|đại sư huynh|đại sư tỷ|少|核心|嫡|传人|圣子|圣女|神子|神女|世子|少主|储君|大小姐|大公子|亲传|真传|首徒|大师兄|大师姐/iu.test(s)) return 'Đệ tử cốt lõi';
  return 'Đệ tử';
};
function heirAccrue(s) {
  const H = s['Truyền thừa gia tộc'] || {};
  let n = Object.keys(H['Thần Khí'] || {}).length * HEIR_ACCRUE['Thần Khí'] + Object.keys(H['Bí pháp'] || {}).length * HEIR_ACCRUE['Bí pháp'];
  for (const t of Object.values(H['Trấn tông chi bảo'] || {})) n += t && t['Hạng mục'] === 'Thần binh' ? HEIR_ACCRUE['Thần binh'] : HEIR_ACCRUE['Bảo'];
  return n;
}
function sectFlow(s, stipend) {
  let thu = 0, chi = 0, tich = heirAccrue(s);
  for (const f of Object.values(s['Cơ sở vật chất'] || {})) {
    if (f && f['Trạng thái'] === 'Bình thường') { chi += f['Bảo trì'] || 0; tich += f['Tích lũy'] || 0; }
  }
  for (const x of Object.values(s['Sản nghiệp'] || {})) {
    if (!x) continue;
    const t = sbcInd(x['Mẫu']);
    let v = (x['Sản lượng tháng'] && x['Sản lượng tháng']['Trị giá']) || 0;
    if (!t) v = x['Trạng thái'] === 'Kinh doanh' ? v : x['Trạng thái'] === 'Tiêu điều' ? Math.floor(v / 2) : 0;
    thu += v;
    if (t && x['Trạng thái'] !== 'Bị chiếm' && x['Trạng thái'] !== 'Ngừng hoạt động') chi += (tplLevel(t, x['Cấp']) || {})['Bảo trì'] || 0;
  }
  chi += stipend || 0;
  return { 'Thu': thu, 'Chi': chi, 'Ròng': thu - chi, 'Tích lũy': tich, 'Phần lệ': stipend || 0 };
}
function sectPower(s, hero, flow, cp) {
  const lv = [];
  if (hero && hero['Chiến lực'] && isNum(hero['Chiến lực']['Thường thái'])) lv.push(Math.round(realmLvOfPower(hero['Chiến lực']['Thường thái'])));
  for (const m of Object.values(s['Môn nhân'] || {})) {
    if (m && m['Trạng thái'] !== 'Ngã xuống' && m['Trạng thái'] !== 'Vẫn lạc' && m['Trạng thái'] !== 'Phản tông' && isNum(m['Chiến lực'])) {
      lv.push(Math.round(realmLvOfPower(m['Chiến lực'])));
    }
  }
  lv.sort((a, b) => b - a);
  let voLuc = lv.slice(0, 3).reduce((a, x) => a + x + Math.max(0, x - 100) * 2, 0);
  let facs = 0;
  for (const f of Object.values(s['Cơ sở vật chất'] || {})) {
    if (f && f['Trạng thái'] === 'Bình thường') { facs += f['Cấp']; if (f['Hạng mục'] === 'Hộ tông') voLuc += f['Cấp'] * 5; }
  }
  const taiLuc = clampN(Math.floor(flow['Ròng'] / 100 + vaultValue(s['Công khố'] && s['Công khố']['Tiền'], cp) / 1000), 0, 300);
  const H = s['Truyền thừa gia tộc'] || {};
  const souls = Object.values(H['Thần Khí'] || {});
  let truyenThua = 0;
  for (const w of souls) truyenThua += HEIR_SOUL_PTS[w && w['Phẩm chất']] || 0;
  for (const g of Object.values(H['Bí pháp'] || {})) truyenThua += ((g && g['Độ hoàn chỉnh']) || 0) / 10;
  for (const t of Object.values(H['Trấn tông chi bảo'] || {})) truyenThua += t && t['Hạng mục'] === 'Thần binh' ? 80 : 15;
  if (s['Hình thức tổ chức'] === 'Long tộc' && !souls.length) {
    const sb = strongestBlood(hero && hero['Huyết mạch']);
    if (sb) truyenThua += BLOOD_TIER_PTS[sb[1]['Phẩm cấp']] || 0;
  }
  truyenThua = Math.round(truyenThua);
  const coSo = facs * 3;
  voLuc = Math.round(voLuc);
  return {
    'Võ lực': voLuc, 'Tài lực': taiLuc, 'Truyền thừa': truyenThua, 'Cơ sở': coSo,
    'Tổng điểm': Math.round(voLuc + taiLuc + truyenThua + coSo + Math.floor((s['Nội tình'] || 0) / 10) + (s['Thanh thế'] || 0)),
  };
}
function memberPower(m, people) {
  const p = m['Hồ sơ'] && people && people[m['Hồ sơ']];
  if (p && p['Chiến lực'] && isNum(p['Chiến lực']['Thực chiến'])) return p['Chiến lực']['Thực chiến'];
  let base = null;
  if (isNum(m['Cấp bậc Ma lực'])) base = basePowerAtLv(m['Cấp bậc Ma lực']);
  else if (isNum(m['Niên hạn tu vi'])) base = beastBasePower(m['Niên hạn tu vi'], false);
  if (base == null) return null;
  let mul = 1;
  if (m['Huyết mạch'] && m['Huyết mạch']['Tên gọi']) {
    const bl = bloodLine(m['Huyết mạch']['Tên gọi']);
    const tier = bl ? bloodTier(bl['Thành viên']['Nguồn vị'], m['Huyết mạch']['Nồng độ'] || 60) : 'Linh Huyết';
    mul += (BLOOD_TIER_GAIN[tier] || 0.08) * 0.7;
  }
  return Math.max(5, Math.round(base * mul));
}
function compressAnnals(list) {
  if (!Array.isArray(list) || list.length <= SECT_LIMIT['Biên niên']) return list;
  const sorted = list.slice().sort((a, b) => (dateKey(a['Ngày tháng']) ?? 0) - (dateKey(b['Ngày tháng']) ?? 0));
  while (sorted.length > SECT_LIMIT['Biên niên']) {
    const old = sorted.splice(0, 10);
    const a = old[0]['Ngày tháng'], z = old[old.length - 1]['Ngày tháng'];
    const y = (d) => { const k = dateKey(d); return k == null ? d : `Năm ${Math.floor(k / 10000)}`; };
    sorted.unshift({ 'Ngày tháng': a, 'Sự việc': [...`${y(a)}–${y(z)}: ${old.map((x) => x['Sự việc']).join('; ')}`].slice(0, 160).join('') });
  }
  return sorted;
}
function compressAncestors(rec) {
  if (!isObj(rec) || Object.keys(rec).length <= SECT_LIMIT['Tổ phổ']) return rec;
  const ents = Object.entries(rec);
  const plain = ents.filter(([, a]) => !a['Từng là nhân vật chính']);
  plain.sort(([, a], [, b]) => (a['Đời thứ'] || 0) - (b['Đời thứ'] || 0));
  const over = ents.length - SECT_LIMIT['Tổ phổ'] + 1;
  const merge = plain.slice(0, Math.max(2, over));
  const gen = Math.max(...merge.map(([, a]) => a['Đời thứ'] || 1));
  const out = {};
  const key = `Chư tiên tổ từ đời ${gen} trở về trước`;
  out[key] = { 'Đời thứ': gen, 'Sinh tử': '', 'Sinh bình': [...merge.map(([n]) => n).join(', ')].slice(0, 240).join(''), 'Di trạch': '', 'Từng là nhân vật chính': false };
  const drop = new Set(merge.map(([n]) => n));
  for (const [n, a] of ents) if (!drop.has(n)) out[n] = a;
  return out;
}
const escGeneRe = (str) => String(str || '').replace(/[.*+?^${}()|[\]\\]/gu, '\\function finishSect(s, r, part, today) {');
/** Tự phục hồi thế hệ phả hệ Quyến thuộc & liên kết cha mẹ / sư đồ (đồng bộ upstream 3.6.0):
 *  1. Tự điền bổ sung Phả hệ nhân vật chính.Cha / Mẹ / Sư phụ từ ghi chú môn nhân / sinh bình tổ phổ;
 *  2. Dịch chuyển toàn bộ thế hệ ≤0 về ≥1 (đời cao nhất là đời thứ 1);
 *  3. Khi toàn bộ bị dồn chung 1 đời, tách lớp theo quan hệ thân tộc, chênh lệch tuổi & chức vị, đảm bảo con.Đời thứ ≥ cha mẹ.Đời thứ + 1. */
function normalizeSectGenealogy(s, r) {
  if (!isObj(s)) return;
  const hero = (r && isObj(r['Nhân vật chính'])) ? r['Nhân vật chính'] : {};
  const rawHeroName = typeof hero['Họ tên'] === 'string' ? hero['Họ tên'].trim() : '';
  const heroName = rawHeroName && rawHeroName !== '{{user}}' ? rawHeroName : '';
  const heroAge = isNum(hero['Tuổi']) ? hero['Tuổi'] : null;
  const mine = isObj(s['Phả hệ nhân vật chính']) ? s['Phả hệ nhân vật chính'] : (s['Phả hệ nhân vật chính'] = { "Đời thứ": 1, "Cha": null, "Mẹ": null, "Sư phụ": null });
  mine['Đời thứ'] = isNum(mine['Đời thứ']) ? Math.trunc(mine['Đời thứ']) : 1;
  const memEntries = Object.entries(s['Môn nhân'] || {}).filter(([, m]) => isObj(m));
  const ancEntries = Object.entries(s['Tổ phổ'] || {}).filter(([, a]) => isObj(a));
  for (const [, m] of memEntries) m['Đời thứ'] = isNum(m['Đời thứ']) ? Math.trunc(m['Đời thứ']) : 1;
  for (const [, a] of ancEntries) a['Đời thứ'] = isNum(a['Đời thứ']) ? Math.trunc(a['Đời thứ']) : 1;
  if (!memEntries.length && !ancEntries.length) {
    if (mine['Đời thứ'] < 1) mine['Đời thứ'] = 1;
    return;
  }

  const hEsc = heroName ? escGeneRe(heroName) : '';
  const isHeroFa = (txt, sex) => sex !== 'Nữ' && (
    (hEsc && new RegExp(`(?:cha|phụ thân|bố|nghĩa phụ|dưỡng phụ|sinh phụ)[^,.;]{0,12}${hEsc}|${hEsc}[^,.;]{0,8}(?:cha|phụ thân)`, 'iu').test(txt))
    || /(?:^|[,.;\s])(?:sinh phụ|phụ thân|cha ruột|cha nuôi|nghĩa phụ|dưỡng phụ|cha của nhân vật chính|phụ thân nhân vật chính)(?:$|[,.;\s])/iu.test(txt)
  );
  const isHeroMo = (txt, sex) => sex !== 'Nam' && (
    (hEsc && new RegExp(`(?:mẹ|mẫu thân|nghĩa mẫu|dưỡng mẫu|sinh mẫu)[^,.;]{0,12}${hEsc}|${hEsc}[^,.;]{0,8}(?:mẹ|mẫu thân)`, 'iu').test(txt))
    || /(?:^|[,.;\s])(?:sinh mẫu|mẫu thân|mẹ ruột|mẹ nuôi|nghĩa mẫu|dưỡng mẫu|mẹ của nhân vật chính|mẫu thân nhân vật chính)(?:$|[,.;\s])/iu.test(txt)
  );
  const isHeroTe = (txt) => (
    (hEsc && new RegExp(`(?:sư phụ|sư tôn|ân sư|thụ nghiệp ân sư)[^,.;]{0,12}${hEsc}|${hEsc}[^,.;]{0,8}(?:sư phụ|sư tôn|ân sư)`, 'iu').test(txt))
    || /(?:^|[,.;\s])(?:sư phụ của nhân vật chính|ân sư của nhân vật chính|thụ nghiệp ân sư|sư tôn của nhân vật chính)(?:$|[,.;\s])/iu.test(txt)
  );

  for (const [nm, m] of memEntries) {
    if (nm === heroName) continue;
    const note = String(m['Ghi chú'] || '');
    if (!mine['Cha'] && isHeroFa(note, m['Giới tính'])) mine['Cha'] = nm;
    else if (!mine['Mẹ'] && isHeroMo(note, m['Giới tính'])) mine['Mẹ'] = nm;
    if (!mine['Sư phụ'] && nm !== mine['Cha'] && nm !== mine['Mẹ'] && isHeroTe(note)) mine['Sư phụ'] = nm;
  }
  for (const [nm, a] of ancEntries) {
    if (nm === heroName || a['Từng là nhân vật chính']) continue;
    const bio = String(a['Sinh bình'] || '');
    if (!mine['Cha'] && isHeroFa(bio, null)) mine['Cha'] = nm;
    else if (!mine['Mẹ'] && isHeroMo(bio, null)) mine['Mẹ'] = nm;
    if (!mine['Sư phụ'] && nm !== mine['Cha'] && nm !== mine['Mẹ'] && isHeroTe(bio)) mine['Sư phụ'] = nm;
  }

  const allGens = () => [mine['Đời thứ'], ...memEntries.map(([, m]) => m['Đời thứ']), ...ancEntries.map(([, a]) => a['Đời thứ'])];
  const min0 = Math.min(...allGens());
  if (min0 <= 0) {
    const delta = 1 - min0;
    mine['Đời thứ'] += delta;
    for (const [, m] of memEntries) m['Đời thứ'] += delta;
    for (const [, a] of ancEntries) a['Đời thứ'] += delta;
  }

  const distinctGens = new Set(allGens());
  const isFlat = distinctGens.size === 1;
  const heroPost = String(s['Chức vị nhân vật chính'] || '').trim();
  const isYoungHeir = /^(?:Thiếu tông chủ|Thiếu tộc trưởng|Thiếu chủ|Thiếu môn chủ|Thiếu chưởng môn|Thiếu trang chủ|Thiếu các chủ|Thiếu điện chủ)/iu.test(heroPost)
    || (s['Nguồn gốc'] === 'Kế thừa gia tộc' && s['Tông chủ'] !== heroName);

  const inferRelToHero = (nm, obj, isAnc) => {
    if (nm === mine['Cha'] || nm === mine['Mẹ']) return -1;
    if (!isAnc && heroName && (obj['Cha'] === heroName || obj['Mẹ'] === heroName)) return 1;
    if (isAnc && obj['Từng là nhân vật chính']) return null;
    const txt = [obj['Ghi chú'], obj['Sinh bình']].filter(Boolean).join(', ');
    const post = String(obj['Chức vị'] || '');
    if (/cụ tổ|tằng tổ|cao tổ|thái tổ|khai sơn tiên tổ|thủy tổ|sáng lập tiên tổ|tổ sư khai sơn|đệ nhất đại/iu.test(txt)) return -3;
    if (/tổ phụ|tổ mẫu|ông nội|bà nội|ông ngoại|bà ngoại|thúc tổ|bá tổ|cô tổ|thái thượng|lão tổ|túc lão/iu.test(txt)) return -2;
    if (isHeroFa(txt, obj['Giới tính']) || isHeroMo(txt, obj['Giới tính']) || isHeroTe(txt)) return -1;
    if (/bá phụ|thúc phụ|tộc thúc|chú ruột|bác trai|cô mẫu|cậu ruột|dì ruột|sư thúc|sư bá|sư phụ|sư tôn|ân sư|nghĩa phụ|nghĩa mẫu/iu.test(txt)) return -1;
    if (/đường huynh|đường đệ|đường tỷ|đường muội|biểu huynh|biểu đệ|biểu tỷ|biểu muội|sư huynh|sư đệ|sư tỷ|sư muội|thanh mai trúc mã|đồng bối|đồng lứa|bạn đọc|đồng môn/iu.test(txt)) return 0;
    if ((hEsc && new RegExp(`(?:con trai|con gái|đồ đệ|đệ tử|trưởng tử|thứ tử|ấu tử|ái nữ)[^,.;]{0,10}${hEsc}|${hEsc}[^,.;]{0,10}(?:con trai|con gái|đệ tử|đồ đệ)`, 'iu').test(txt))
      || /(?:con trai|con gái|đồ đệ|đệ tử) của nhân vật chính/iu.test(txt)) return 1;
    if (isAnc) {
      return (mine['Cha'] || mine['Mẹ']) ? -2 : -1;
    }
    if (heroAge != null && isNum(obj['Tuổi'])) {
      if (obj['Tuổi'] - heroAge >= 38) return -2;
      if (obj['Tuổi'] - heroAge >= 16) return -1;
      if (heroAge - obj['Tuổi'] >= 16) return 1;
    }
    if (isYoungHeir) {
      if (/thái thượng|túc lão|lão tổ|sư tổ/iu.test(post)) return -2;
      if (/^(?:Tông chủ|Tộc trưởng|Gia chủ|Đại tông chủ|Quyền tông chủ|Chưởng môn|Môn chủ|Trang chủ|Viện trưởng|Thủ lĩnh|Tộc vương|Đại trưởng lão|Trưởng lão|Cung phụng|Khách khanh|Hộ pháp|Đường chủ|Đại chưởng quầy|Thủ tịch đại tượng|Hộ đạo chấp sự|Thủ các trưởng lão|Tư dược túc lão|Tuần sơn trưởng lão|Cơ xảo đường chủ)$/iu.test(post)) return -1;
    }
    return null;
  };

  if (isFlat) {
    const relMap = new Map();
    let hasNonZero = false;
    for (const [nm, a] of ancEntries) {
      const rel = inferRelToHero(nm, a, true);
      if (rel != null) { relMap.set('a:' + nm, rel); if (rel !== 0) hasNonZero = true; }
    }
    for (const [nm, m] of memEntries) {
      const rel = inferRelToHero(nm, m, false);
      if (rel != null) { relMap.set('m:' + nm, rel); if (rel !== 0) hasNonZero = true; }
    }
    if (hasNonZero) {
      const minRel = Math.min(0, ...relMap.values());
      const baseHeroGen = 1 - minRel;
      mine['Đời thứ'] = baseHeroGen;
      for (const [nm, a] of ancEntries) {
        const rel = relMap.has('a:' + nm) ? relMap.get('a:' + nm) : 0;
        a['Đời thứ'] = Math.max(1, baseHeroGen + rel);
      }
      for (const [nm, m] of memEntries) {
        const rel = relMap.has('m:' + nm) ? relMap.get('m:' + nm) : 0;
        m['Đời thứ'] = Math.max(1, baseHeroGen + rel);
      }
    }
  }

  const genOfName = (nm) => {
    if (!nm) return null;
    if (heroName && nm === heroName) return mine['Đời thứ'];
    if (s['Tổ phổ'] && isObj(s['Tổ phổ'][nm])) return s['Tổ phổ'][nm]['Đời thứ'];
    if (s['Môn nhân'] && isObj(s['Môn nhân'][nm])) return s['Môn nhân'][nm]['Đời thứ'];
    return null;
  };
  for (let pass = 0; pass < 4; pass += 1) {
    let moved = false;
    for (const [, m] of memEntries) {
      const pg = Math.max(genOfName(m['Cha']) ?? -9999, genOfName(m['Mẹ']) ?? -9999);
      if (pg > -9999 && m['Đời thứ'] <= pg) { m['Đời thứ'] = pg + 1; moved = true; }
    }
    const heroPg = Math.max(genOfName(mine['Cha']) ?? -9999, genOfName(mine['Mẹ']) ?? -9999);
    if (heroPg > -9999 && mine['Đời thứ'] <= heroPg) { mine['Đời thứ'] = heroPg + 1; moved = true; }
    if (!moved) break;
  }
}
function finishSect(s, r, part, today) {
  if (!isObj(s) || !s['Tên gọi']) return null;
  const effPart = part || (r && r['Thời không'] && r['Thời không']['Phần hiện tại']) || null;
  const cp = sectCoinPart(s, today, effPart), book = coinBook(cp);
  s['Cơ sở vật chất'] = takeN(s['Cơ sở vật chất'], SECT_LIMIT['Cơ sở vật chất']);
  s['Sản nghiệp'] = takeN(s['Sản nghiệp'], SECT_LIMIT['Sản nghiệp']);
  s['Công trình'] = (s['Công trình'] || []).slice(0, SECT_LIMIT['Công trình']);
  s['Môn nhân'] = takeN(s['Môn nhân'], SECT_LIMIT['Môn nhân']);
  s['Tổ phổ'] = compressAncestors(s['Tổ phổ']);
  normalizeSectGenealogy(s, r);
  s['Biên niên'] = compressAnnals(s['Biên niên'] || []);
  s['Quyến thuộc lệnh'] = (s['Quyến thuộc lệnh'] || []).slice(-SECT_LIMIT['Quyến thuộc lệnh']);
  const H = s['Truyền thừa gia tộc'];
  H['Thần Khí'] = takeN(H['Thần Khí'], SECT_LIMIT['Thần Khí truyền thừa']);
  H['Bí pháp'] = takeN(H['Bí pháp'], SECT_LIMIT['Bí pháp']);
  H['Trấn tông chi bảo'] = takeN(H['Trấn tông chi bảo'], SECT_LIMIT['Trấn tông chi bảo']);
  H['Tổ huấn'] = (H['Tổ huấn'] || []).slice(0, SECT_LIMIT['Tổ huấn']).map((x) => [...String(x)].slice(0, 240).join(''));
  s['Công khố']['Vật tư'] = takeN(s['Công khố']['Vật tư'], SECT_LIMIT['Vật tư']);
  s['Lịch sử truyền thừa']['Đổi đời'] = (s['Lịch sử truyền thừa']['Đổi đời'] || []).slice(-SECT_LIMIT['Đổi đời']);
  for (const [n, f] of Object.entries(s['Cơ sở vật chất'])) {
    if (f['Trạng thái'] === 'Tạm ngưng' || f['Trạng thái'] === 'Tạm dừng') f['Trạng thái'] = 'Ngừng dùng';
    if (!f['Mẫu'] && sbcFac(n)) f['Mẫu'] = n;
    const t = sbcFac(f['Mẫu']);
    if (t) {
      f['Cấp'] = clampN(f['Cấp'], 1, t['Cấp tối đa'] || 9);
      const lv = tplLevel(t, f['Cấp']) || {};
      f['Hạng mục'] = t['Hạng mục'];
      f['Hiệu quả'] = [...String(lv['Hiệu quả'] || '')].slice(0, 240).join('');
      f['Bảo trì'] = lv['Bảo trì'] || 0;
      f['Tích lũy'] = lv['Tích lũy'] || 0;
    } else f['Tích lũy'] = f['Cấp'];
  }
  for (const [n, x] of Object.entries(s['Sản nghiệp'])) {
    if (!x['Mẫu'] && sbcInd(n)) x['Mẫu'] = n;
    const t = sbcInd(x['Mẫu']);
    if (!t) continue;
    x['Cấp'] = clampN(x['Cấp'], 1, t['Cấp tối đa'] || 9);
    const lv = tplLevel(t, x['Cấp']) || {};
    const out = sbcClone(lv['Sản lượng tháng'] || { 'Trị giá': 0, 'Vật tư': [] });
    if (x['Trạng thái'] === 'Tiêu điều') out['Trị giá'] = Math.floor((out['Trị giá'] || 0) / 2);
    if (x['Trạng thái'] === 'Bị chiếm' || x['Trạng thái'] === 'Ngừng hoạt động') { out['Trị giá'] = 0; out['Vật tư'] = []; }
    x['Hạng mục'] = t['Hạng mục'];
    x['Sản lượng tháng'] = { 'Trị giá': out['Trị giá'] || 0, 'Vật tư': out['Vật tư'] || [] };
    x['Rủi ro'] = [...String(t['Rủi ro'] || '')].slice(0, 160).join('');
  }
  for (const w of s['Công trình']) {
    const k = dateKey(w['Khởi công']);
    w['Hoàn thành'] = k != null ? fmtDate(addDays(k, w['Thời hạn'])) : null;
    w['Tiến độ'] = k != null && isNum(today) ? Math.round(clampN((dayNo(today) - dayNo(k)) / Math.max(1, w['Thời hạn']), 0, 1) * 100) / 100 : 0;
  }
  for (const m of Object.values(s['Môn nhân'])) {
    if (m['Trạng thái'] === 'Vẫn lạc') m['Trạng thái'] = 'Ngã xuống';
    m['Chiến lực'] = memberPower(m, r && r['Nhân vật']);
    if ('Cấp bậc tương đương' in m) delete m['Cấp bậc tương đương'];
  }
  s['Công khố']['Tiền'] = normVault(s['Công khố']['Tiền'], cp);
  const far = part === 'DxD Sau';
  const flow0 = sectFlow(s, 0);
  s['Thực lực'] = sectPower(s, r && r['Nhân vật chính'], flow0, cp);
  s['Vị giai'] = rankOfScore(s['Thực lực']['Tổng điểm'])['Tên gọi'];
  const row = rankRow(s['Vị giai']);
  const stipend = far ? 0 : ((row && row['Phần lệ']) || {})[postKey(s['Chức vị nhân vật chính'], s['Quyền vị nhân vật chính'])] || 0;
  const flow = sectFlow(s, stipend);
  const unit = (v) => ({ [book['Tệ']]: Math.round(v * book['Tỷ lệ'] * 100) / 100 });
  s['Thu chi'] = { 'Thu tháng': unit(flow['Thu']), 'Chi tháng': unit(flow['Chi']), 'Ròng': unit(flow['Ròng']), 'Lần quyết toán trước': s['Thu chi']['Lần quyết toán trước'] || null, 'Nợ phí': s['Thu chi']['Nợ phí'] || 0 };
  return s;
}

// ───────── Gợi ý di truyền ─────────
function pick(rand, list, key) {
  const total = list.reduce((a, x) => a + (x[key] || 0), 0) || 1;
  let r = rand() * total;
  for (const x of list) { r -= x[key] || 0; if (r <= 0) return x; }
  return list[list.length - 1];
}
function parentOf(name, root) {
  if (!name) return null;
  const s = root['Quyến thuộc'] || {};
  if (root['Nhân vật chính'] && root['Nhân vật chính']['Họ tên'] === name) return { kind: 'p', p: root['Nhân vật chính'] };
  if (root['Nhân vật'] && root['Nhân vật'][name]) return { kind: 'p', p: root['Nhân vật'][name] };
  if (s['Môn nhân'] && s['Môn nhân'][name]) return { kind: 'm', p: s['Môn nhân'][name] };
  return null;
}
function parentSouls(x) {
  if (!x) return { names: [], waste: true, twin: false, god: false };
  if (x.kind === 'm') {
    const n = String(x.p['Thần Khí'] || '').split(/[·・,]/u)[0].trim();
    return { names: n && !/^Không$/iu.test(n) ? [n] : [], waste: !n || /Phế|废/iu.test(x.p['Thần Khí'] || ''), twin: /Song sinh|双生/iu.test(x.p['Thần Khí'] || ''), god: false };
  }
  const list = entriesOf(x.p['Thần Khí']).filter(([, w]) => w && w['Hình thái'] !== 'Huyết mạch');
  return { names: list.map(([n]) => n), waste: !list.length || list.every(([, w]) => w['Phẩm chất'] === 'Phế'), twin: list.length >= 2, god: list.some(([, w]) => w['Hình thái'] === 'Longinus Thánh Tích') };
}
function parentBloods(x) {
  if (!x) return [];
  if (x.kind === 'm') {
    const b = x.p['Huyết mạch'];
    if (!b || !b['Tên gọi']) return [];
    const m = bloodLine(b['Tên gọi']);
    return [{ 'Tên': b['Tên gọi'], 'Hệ': m ? m['Tên hệ'] : b['Tên gọi'], 'Nguồn vị': m ? m['Thành viên']['Nguồn vị'] : 'Chi Mạch', 'Nồng độ': b['Nồng độ'] || 0 }];
  }
  return entriesOf(x.p['Huyết mạch']).map(([n, b]) => ({ 'Tên': n, 'Hệ': b['Huyết hệ'] || n, 'Nguồn vị': b['Nguồn vị'], 'Nồng độ': b['Nồng độ'] || 0 }));
}
const randInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
function heredity(root, member, rand = Math.random) {
  const fa = parentOf(member['Cha'], root), mo = parentOf(member['Mẹ'], root);
  const A = parentSouls(fa), B = parentSouls(mo);
  let state = 'Khác Thần Khí';
  if (A.waste || B.waste) state = 'Một bên Phế hoặc Không';
  else if (A.god || B.god) state = 'Một bên Thần tứ';
  else if (A.twin || B.twin) state = 'Một bên Song sinh';
  else if (A.names[0] && A.names[0] === B.names[0]) state = 'Cùng Thần Khí';
  const tbl = (SBC['Di truyền'] && SBC['Di truyền']['Thần Khí']) || {};
  const res = pick(rand, tbl[state] || [{ 'Kết quả': 'Theo cha', 'Xác suất': 1 }], 'Xác suất')['Kết quả'];
  const fn = A.names[0] || null, mn = B.names[0] || null;
  let soul;
  if (res === 'Theo cha') soul = fn ? `Theo cha: ${fn}` : (A.waste ? 'Phế' : 'Không Thần Khí');
  else if (res === 'Theo mẹ') soul = mn ? `Theo mẹ: ${mn}` : (B.waste ? 'Phế' : 'Không Thần Khí');
  else if (res === 'Song sinh') soul = fn && mn ? `Song sinh: ${fn} + ${mn}` : `Theo ${fn ? 'cha: ' + fn : 'mẹ: ' + (mn || 'Không')}`;
  else if (res === 'Biến dị') soul = `Biến dị: biến dị từ ${fn || mn || 'Thần Khí thân phụ mẫu'}`;
  else soul = res;
  const pa = parentBloods(fa), pb = parentBloods(mo), out = [];
  const down = (src) => { const i = srcNo(src); return i >= 5 ? null : BLOOD_SOURCES[i + 1]; };
  const systems = new Map();
  for (const x of pa) systems.set(x['Hệ'], { a: x, b: null });
  for (const x of pb) { const c = systems.get(x['Hệ']); if (c) c.b = x; else systems.set(x['Hệ'], { a: null, b: x }); }
  const two = systems.size >= 2;
  for (const [, { a, b }] of systems) {
    if (a && b) {
      const hi = srcNo(a['Nguồn vị']) <= srcNo(b['Nguồn vị']) ? a : b;
      out.push({ 'Tên gọi': hi['Tên'], 'Nguồn vị': hi['Nguồn vị'], 'Nồng độ': clampN(Math.round(Math.max(a['Nồng độ'], b['Nồng độ']) * 0.75 + Math.min(a['Nồng độ'], b['Nồng độ']) * 0.35 + randInt(rand, -5, 8)), 0, 100) });
      continue;
    }
    const x = a || b;
    const src = x['Nồng độ'] < 20 ? down(x['Nguồn vị']) : x['Nguồn vị'];
    if (!src) continue;
    out.push({ 'Tên gọi': x['Tên'], 'Nguồn vị': src, 'Nồng độ': clampN(Math.round(x['Nồng độ'] * (two ? 0.55 : 0.65) + randInt(rand, -8, 8)), 0, 100) });
  }
  return { 'Thần Khí': soul, 'Huyết mạch': out.slice(0, SECT_LIMIT['Huyết mạch']), 'Tình huống': state };
}

// ───────── Kiểm soát Quyến thuộc & Huyết mạch cuối lượt ─────────
const monthNo = (k) => { const y = Math.floor(k / 10000), m = Math.floor((k - y * 10000) / 100); return y * 12 + (m - 1); };
const monthStart = (k) => Math.floor(k / 100) * 100 + 1;
const projKey = (w) => `${w['Loại']}|${w['Đối tượng']}`;
function projectTemplate(w) {
  if (w['Mẫu'] && sbcTpl(w['Mẫu'])) return sbcTpl(w['Mẫu']);
  if (sbcTpl(w['Đối tượng'])) { w['Mẫu'] = w['Đối tượng']; return sbcTpl(w['Đối tượng']); }
  return null;
}
function admitProject(S, w, cp) {
  const t = projectTemplate(w);
  const isInd = t ? !!sbcInd(w['Mẫu']) : !!(S['Sản nghiệp'] && S['Sản nghiệp'][w['Đối tượng']]);
  const bag = isInd ? S['Sản nghiệp'] : S['Cơ sở vật chất'];
  const cur = bag[w['Đối tượng']];
  if (w['Loại'] === 'Xây mới' && cur) return `“${w['Đối tượng']}” đã có sẵn, muốn nâng cấp hãy mở công trình Nâng cấp`;
  if (w['Loại'] !== 'Xây mới' && !cur) return `Trong Quyến thuộc chưa có “${w['Đối tượng']}”`;
  w['Cấp mục tiêu'] = w['Loại'] === 'Xây mới' ? 1 : w['Loại'] === 'Nâng cấp' ? cur['Cấp'] + 1 : cur['Cấp'];
  if (w['Loại'] === 'Tu sửa' && cur['Trạng thái'] !== 'Hư hại' && cur['Trạng thái'] !== 'Bị chiếm' && cur['Trạng thái'] !== 'Ngừng hoạt động') {
    return `“${w['Đối tượng']}” chưa hư hại, không cần tu sửa`;
  }
  if (!t) return null;
  const P = sectContentPart(cp);
  if (Array.isArray(t['Phần']) && !t['Phần'].includes(P)) return `“${w['Mẫu']}” không thể xây ở ${P} (chỉ có ở ${t['Phần'].join(', ')})`;
  if (Array.isArray(t['Áp dụng']) && !t['Áp dụng'].includes(S['Hình thức tổ chức'])) return `“${w['Mẫu']}” không áp dụng cho ${S['Hình thức tổ chức']}`;
  if (w['Cấp mục tiêu'] > (t['Cấp tối đa'] || 9)) return `“${w['Đối tượng']}” đã đạt cấp tối đa ${t['Cấp tối đa']}`;
  const pre = t['Tiền đề'];
  if (pre && pre['Cơ sở vật chất']) {
    const f = S['Cơ sở vật chất'][pre['Cơ sở vật chất']];
    if (!f || f['Cấp'] < (pre['Cấp độ'] || pre['Cấp'] || 1) || f['Trạng thái'] !== 'Bình thường') {
      return `Chưa đủ tiền đề: cần ${pre['Cơ sở vật chất']} cấp ${pre['Cấp độ'] || pre['Cấp'] || 1}`;
    }
  }
  if (pre && pre['Vị giai'] && rankNo(S['Vị giai']) < rankNo(pre['Vị giai'])) return `Chưa đủ tiền đề: Vị giai cần đạt “${pre['Vị giai']}”`;
  const lv = tplLevel(t, w['Cấp mục tiêu']) || {};
  const rate = w['Loại'] === 'Tu sửa' ? REPAIR_RATE : 1;
  w['Thời hạn'] = Math.max(1, Math.ceil((lv['Thời hạn'] || 30) * rate));
  w['Chi phí'] = Math.round((lv['Xây dựng'] || 0) * rate);
  if (!w['Tên gọi']) w['Tên gọi'] = [...`${w['Loại']} ${w['Đối tượng']}`].slice(0, 80).join('');
  return null;
}
function completeProject(S, w, doneKey, tips) {
  const t = projectTemplate(w);
  const isInd = t ? !!sbcInd(w['Mẫu']) : !!(S['Sản nghiệp'] && S['Sản nghiệp'][w['Đối tượng']]);
  const bag = isInd ? S['Sản nghiệp'] : S['Cơ sở vật chất'];
  const when = fmtDate(doneKey);
  let what;
  if (w['Loại'] === 'Xây mới') {
    bag[w['Đối tượng']] = isInd
      ? { 'Hạng mục': (t && t['Hạng mục']) || 'Khác', 'Mẫu': w['Mẫu'] || null, 'Cấp': 1, 'Địa điểm': S['Trú địa'] || '', 'Chủ sự': null, 'Sản lượng tháng': { 'Trị giá': 0, 'Vật tư': [] }, 'Rủi ro': '', 'Trạng thái': 'Kinh doanh' }
      : { 'Hạng mục': (t && t['Hạng mục']) || 'Khác', 'Mẫu': w['Mẫu'] || null, 'Cấp': 1, 'Hiệu quả': '', 'Bảo trì': 0, 'Tích lũy': 0, 'Trạng thái': 'Bình thường', 'Hoàn thành': when };
    what = `Hoàn thành xây mới ${w['Đối tượng']}`;
  } else if (bag[w['Đối tượng']]) {
    const x = bag[w['Đối tượng']];
    x['Cấp'] = Math.max(x['Cấp'], w['Cấp mục tiêu']);
    if (w['Loại'] === 'Tu sửa') x['Trạng thái'] = isInd ? 'Kinh doanh' : 'Bình thường';
    what = w['Loại'] === 'Nâng cấp' ? `${w['Đối tượng']} nâng lên cấp ${x['Cấp']}` : `${w['Đối tượng']} đã tu sửa xong`;
  } else what = `Công trình ${w['Tên gọi']} hoàn thành, nhưng “${w['Đối tượng']}” không còn trong danh sách`;
  S['Biên niên'].push({ 'Ngày tháng': when, 'Sự việc': [...what].slice(0, 160).join('') });
  tips.push(`Công trình “${w['Tên gọi']}” đã hoàn công vào ${when} (${what}): lượt này viết khối <tông_vụ> với Loại｜Hoàn công.`);
}
function settleMonths(S, root, today, tips, log) {
  const last = dateKey(S['Thu chi'] && S['Thu chi']['Lần quyết toán trước']);
  if (last == null) { S['Thu chi']['Lần quyết toán trước'] = fmtDate(monthStart(today)); return; }
  let n = monthNo(today) - monthNo(last);
  if (n <= 0) return;
  if (n > SECT_LIMIT['Tháng quyết toán']) { tips.push(`Lượt này nhảy qua ${n} tháng, Quyến thuộc chỉ quyết toán tối đa ${SECT_LIMIT['Tháng quyết toán']} tháng.`); n = SECT_LIMIT['Tháng quyết toán']; }
  const part = root['Thời không'] && root['Thời không']['Phần hiện tại'];
  const cp = sectCoinPart(S, today, part);
  let paid = 0, owedMonths = 0, accrued = 0, stipendTotal = 0;
  const far = part === 'DxD Sau';
  for (let i = 0; i < n; i += 1) {
    finishSect(S, root, part, today);
    const row = rankRow(S['Vị giai']);
    const stipend = far ? 0 : ((row && row['Phần lệ']) || {})[postKey(S['Chức vị nhân vật chính'], S['Quyền vị nhân vật chính'])] || 0;
    let flow = sectFlow(S, stipend);
    let money = vaultAdd(S['Công khố']['Tiền'], cp, flow['Ròng']);
    if (money == null) {
      const fs = Object.entries(S['Cơ sở vật chất']).filter(([, f]) => f['Trạng thái'] === 'Bình thường').sort(([, a], [, b]) => (b['Bảo trì'] || 0) - (a['Bảo trì'] || 0));
      const off = [];
      for (const [fn, f] of fs) {
        f['Trạng thái'] = 'Ngừng dùng';
        off.push(fn);
        flow = sectFlow(S, stipend);
        money = vaultAdd(S['Công khố']['Tiền'], cp, flow['Ròng']);
        if (money != null) break;
      }
      if (money == null) money = vaultAdd(S['Công khố']['Tiền'], cp, flow['Ròng'] - flow['Phần lệ']) || normVault({}, cp);
      S['Thu chi']['Nợ phí'] = Math.min(99, (S['Thu chi']['Nợ phí'] || 0) + 1);
      owedMonths += 1;
      if (off.length) S['Biên niên'].push({ 'Ngày tháng': fmtDate(today), 'Sự việc': [...`Công khố thiếu tiền bảo trì, tạm ngừng: ${off.join(', ')}`].slice(0, 160).join('') });
    } else S['Thu chi']['Nợ phí'] = 0;
    S['Công khố']['Tiền'] = money;
    S['Nội tình'] = clampN((S['Nội tình'] || 0) + flow['Tích lũy'], 0, 99999);
    accrued += flow['Tích lũy'];
    stipendTotal += flow['Phần lệ'];
    paid += 1;
  }
  if (stipendTotal > 0) root['Ví tiền'] = walletAddValue(root['Ví tiền'], part, stipendTotal);
  S['Thu chi']['Lần quyết toán trước'] = fmtDate(monthStart(today));
  log.push(`Quyết toán Quyến thuộc ${paid} tháng: Nội tình +${accrued}${stipendTotal ? `, phần lệ ${stipendTotal} tệ trị chuyển vào Ví tiền` : ''}${owedMonths ? `, ${owedMonths} tháng nợ phí` : ''}`);
  if (owedMonths) tips.push(`Công khố Quyến thuộc có ${owedMonths} tháng không đủ trả bảo trì, đã ngừng dùng cơ sở theo mức phí từ cao xuống thấp: lượt này viết rõ hậu quả (giảm Nhân tâm/Thanh thế theo cốt truyện).`);
}
function guardMembers(P, S, root, today, tips, rand) {
  const when = isNum(today) ? fmtDate(today) : '';
  for (const [n, m] of Object.entries(S['Môn nhân'])) {
    if (m['Trạng thái'] === 'Ngã xuống' || m['Trạng thái'] === 'Vẫn lạc') {
      if (!S['Tổ phổ'][n]) {
        S['Tổ phổ'][n] = {
          'Đời thứ': m['Đời thứ'],
          'Sinh tử': (isNum(today) ? `Mất năm ${Math.floor(today / 10000)}` : '').slice(0, 80),
          'Sinh bình': [...[m['Chức vị'], m['Ghi chú']].filter(Boolean).join(', ')].slice(0, 240).join(''),
          'Di trạch': '', 'Từng là nhân vật chính': false,
        };
      }
      delete S['Môn nhân'][n];
      S['Biên niên'].push({ 'Ngày tháng': when, 'Sự việc': [...`${m['Chức vị'] || 'Môn nhân'} ${n} ngã xuống`].slice(0, 160).join('') });
      tips.push(`Môn nhân ${n} đã ngã xuống và chuyển vào Tổ phổ: lượt này bổ sung Sinh bình, Di trạch trong Quyến thuộc.Tổ phổ.${n}.`);
    } else if (m['Trạng thái'] === 'Phản tông') {
      delete S['Môn nhân'][n];
      S['Biên niên'].push({ 'Ngày tháng': when, 'Sự việc': [...`${n} phản xuất quyến thuộc`].slice(0, 160).join('') });
    }
  }
  const before = (P && P['Môn nhân']) || {};
  for (const [n, m] of Object.entries(S['Môn nhân'])) {
    if (before[n] || !(m['Cha'] || m['Mẹ']) || (isNum(m['Tuổi']) && m['Tuổi'] > 1)) continue;
    const g = heredity(root, m, rand);
    const bl = g['Huyết mạch'].length ? g['Huyết mạch'].map((b) => `${b['Tên gọi']} (${b['Nguồn vị']}, nồng độ ${b['Nồng độ']})`).join(', ') : 'Không';
    tips.push(`Gợi ý di truyền cho môn nhân mới sinh ${n}: Thần Khí ${g['Thần Khí']}; Huyết mạch ${bl}. Ghi vào dòng môn nhân, hoặc ghi chú lý do sửa đổi.`);
  }
}
function guardBloods(prevMap, nextMap, who, skip, log, reason) {
  if (!isObj(nextMap)) return false;
  const pm = isObj(prevMap) ? prevMap : {};
  const hasReason = typeof reason === 'string' && reason.trim().length > 0;
  let changed = false;
  for (const [n, b] of Object.entries(nextMap)) {
    const o = pm[n];
    if (o) {
      const boon = b['Nguồn gốc'] === 'Cơ duyên' || b['Nguồn gốc'] === 'Phản tổ' || b['Nguồn gốc'] === 'Thần tứ' || b['Nguồn gốc'] === 'Biến dị' || b['Nguồn gốc'] === 'Dung hợp';
      const allowMajor = hasReason || boon;
      if (b['Nguồn vị'] !== o['Nguồn vị']) {
        const up = srcNo(o['Nguồn vị']) - srcNo(b['Nguồn vị']);
        if (!allowMajor || up < 0) {
          const badSrc = b['Nguồn vị'];
          b['Nguồn vị'] = o['Nguồn vị'];
          changed = true;
          log.push(`${who}·${n}: Nguồn vị chỉ đổi ở lượt Phản tổ/Biến dị/Dung hợp/Thần tứ hoặc có Lý do huyết mạch, đã hoàn nguyên`);
          sbcNote(`Nguồn vị ${who}·${n} viết "${badSrc}" nhưng thiếu Lý do huyết mạch/điều kiện đột phá, đã hoàn nguyên về "${o['Nguồn vị']}".`);
        } else if (!hasReason && up > 2) {
          const lim = Math.max(0, srcNo(o['Nguồn vị']) - 2);
          b['Nguồn vị'] = BLOOD_SOURCES[lim];
          changed = true;
          log.push(`${who}·${n}: Nguồn vị mỗi lượt tăng tối đa +2 bậc, đã điều chỉnh về ${b['Nguồn vị']}`);
        }
      }
      const ancNow = b['Nguồn gốc'] === 'Phản tổ' && b['Nguồn vị'] !== o['Nguồn vị'] && !hasReason && (b['Nồng độ'] || 0) <= 55;
      if (ancNow) {
        if (b['Nồng độ'] !== 55) { b['Nồng độ'] = 55; changed = true; }
      } else {
        const cap = allowMajor ? 60 : (skip ? 25 : 15);
        const lim = Math.min(100, (o['Nồng độ'] || 0) + cap);
        if ((b['Nồng độ'] || 0) > lim) {
          const wanted = b['Nồng độ'];
          b['Nồng độ'] = lim;
          changed = true;
          log.push(`${who}·${n}: Nồng độ mỗi lượt tăng tối đa +${cap}`);
          sbcNote(`Nồng độ huyết mạch ${who}·${n} từ ${wanted} bị kẹp còn ${lim} (${allowMajor ? 'tối đa +60/lượt' : `lượt thường tối đa +${cap}; đại cơ duyên hãy kèm Lý do huyết mạch`}).`);
        }
      }
      const wakeCapStep = allowMajor ? 3 : (skip ? 2 : 1);
      if ((b['Tầng thức tỉnh'] || 0) < (o['Tầng thức tỉnh'] || 0)) {
        const wantedW = b['Tầng thức tỉnh'];
        b['Tầng thức tỉnh'] = o['Tầng thức tỉnh'];
        changed = true;
        log.push(`${who}·${n}: Tầng thức tỉnh chỉ tăng không giảm, đã hoàn nguyên`);
        sbcNote(`Tầng thức tỉnh ${who}·${n} chỉ tăng không giảm (viết ${wantedW}), đã hoàn nguyên về ${o['Tầng thức tỉnh'] || 0}.`);
      } else if ((b['Tầng thức tỉnh'] || 0) > (o['Tầng thức tỉnh'] || 0) + wakeCapStep) {
        const wantedW = b['Tầng thức tỉnh'];
        b['Tầng thức tỉnh'] = (o['Tầng thức tỉnh'] || 0) + wakeCapStep;
        changed = true;
        log.push(`${who}·${n}: Tầng thức tỉnh mỗi lượt tăng tối đa +${wakeCapStep}`);
        sbcNote(`Tầng thức tỉnh ${who}·${n} từ ${wantedW} bị kẹp còn ${b['Tầng thức tỉnh']} (${allowMajor ? 'tối đa +3/lượt' : `lượt thường tối đa +${wakeCapStep}`}).`);
      }
      continue;
    }
    const from = Array.isArray(b['Biến từ']) ? b['Biến từ'] : [];
    if (b['Nguồn gốc'] === 'Biến dị' && from[0] && pm[from[0]]) {
      const lim = Math.max(0, srcNo(pm[from[0]]['Nguồn vị']) - 2);
      if (srcNo(b['Nguồn vị']) < lim) { b['Nguồn vị'] = BLOOD_SOURCES[lim]; changed = true; log.push(`${who}·${n}: Biến dị tối đa cao hơn huyết mạch gốc 2 nguồn vị`); }
    }
    if (b['Nguồn gốc'] === 'Dung hợp' && from.length === 2) {
      const [x, y] = from;
      const sx = (pm[x] && pm[x]['Huyết hệ']) || ((bloodLine(x) || {})['Tên hệ']), sy = (pm[y] && pm[y]['Huyết hệ']) || ((bloodLine(y) || {})['Tên hệ']);
      const pair = Object.values(SBC['Huyết hệ'] || {}).some((s) => (s['Có thể dung hợp'] || []).some((p) => p.includes(x) && p.includes(y)));
      if (!(sx && sx === sy) && !pair) {
        delete nextMap[n];
        for (const k of [x, y]) if (pm[k] && !nextMap[k]) nextMap[k] = sbcClone(pm[k]);
        changed = true;
        log.push(`${who}·${n}: ${x} và ${y} không cùng hệ cũng không trong danh sách dung hợp, hoàn nguyên`);
        continue;
      }
      const m = bloodLine(n);
      if (m) b['Huyết hệ'] = m['Tên hệ'];
    }
  }
  return changed;
}
function guardSect(prev, next, rand = Math.random, opts = {}) {
  if (!isObj(next)) return null;
  const heir = !!(opts && opts.heir);
  const externalRepair = !!(opts && opts.externalRepair);
  const relax = heir || externalRepair;
  const log = [], tips = [];
  const today = sbcFull(next['Thời không'] && next['Thời không']['Ngày giới ngoại']);
  const before = sbcFull(prev && prev['Thời không'] && prev['Thời không']['Ngày giới ngoại']);
  const skip = isNum(today) && isNum(before) && dayNo(today) - dayNo(before) >= 30;
  const part = next['Thời không'] && next['Thời không']['Phần hiện tại'];
  const prevPart = prev && prev['Thời không'] && prev['Thời không']['Phần hiện tại'];
  const P = prev && isObj(prev['Quyến thuộc']) && prev['Quyến thuộc']['Tên gọi'] ? prev['Quyến thuộc'] : null;
  if (P && !(isObj(next['Quyến thuộc']) && next['Quyến thuộc']['Tên gọi'])) { next['Quyến thuộc'] = sbcClone(P); log.push('Không được xóa Quyến thuộc, đã hoàn nguyên'); }
  const S = isObj(next['Quyến thuộc']) && next['Quyến thuộc']['Tên gọi'] ? next['Quyến thuộc'] : null;
  if (S) {
    const cp = sectCoinPart(S, today, part);
    if (P && !heir) {
      const cpFrom = sectCoinPart(P, before, prevPart);
      if (cpFrom !== cp) syncCrossPartVault(P, S, cpFrom, cp, log);
    }
    if (P && !relax) {
      if (S['Quyền vị nhân vật chính'] != null) {
        if (S['Chức vị nhân vật chính'] !== P['Chức vị nhân vật chính'] && S['Quyền vị nhân vật chính'] === P['Quyền vị nhân vật chính']) {
          S['Quyền vị nhân vật chính'] = postKey(S['Chức vị nhân vật chính']);
        } else if (next['Nhân vật chính'] && next['Nhân vật chính']['Họ tên'] && S['Tông chủ'] === next['Nhân vật chính']['Họ tên'] && P['Tông chủ'] !== S['Tông chủ']) {
          S['Quyền vị nhân vật chính'] = 'Tông chủ';
        }
      }
      for (const k of ['Hình thức tổ chức', 'Nguồn gốc', 'Quyến thuộc nguyên tác', 'Ngày lập tông']) {
        if (P[k] != null && S[k] !== P[k]) { S[k] = P[k]; log.push(`Quyến thuộc.${k} khóa sau khi lập, đã hoàn nguyên`); }
      }
      if (S['Hưng suy'] !== P['Hưng suy'] && S['Hưng suy'] !== 'Phúc diệt' && !(PHASE_STEP[P['Hưng suy']] || []).includes(S['Hưng suy'])) {
        log.push(`Hưng suy mỗi lượt chỉ dịch 1 nấc: ${P['Hưng suy']} -> ${S['Hưng suy']} không hợp lệ, hoàn nguyên`);
        S['Hưng suy'] = P['Hưng suy'];
      }
      if (S['Hưng suy'] === 'Phúc diệt' && P['Hưng suy'] !== 'Phúc diệt') tips.push('Quyến thuộc lượt này bị Phúc diệt: chính văn cần viết rõ tai kiếp diệt môn và ghi vào Biên niên.');
      for (const k of ['Thanh thế', 'Nhân tâm']) {
        const lo = (P[k] || 0) - 10, hi = (P[k] || 0) + 10;
        if (S[k] < lo || S[k] > hi) { S[k] = clampN(S[k], lo, hi); log.push(`Quyến thuộc.${k} mỗi lượt đổi tối đa ±10`); }
      }
      const capD = Math.max(100, Math.floor((P['Nội tình'] || 0) * 0.1));
      if (Math.abs((S['Nội tình'] || 0) - (P['Nội tình'] || 0)) > capD) {
        S['Nội tình'] = clampN(S['Nội tình'], (P['Nội tình'] || 0) - capD, (P['Nội tình'] || 0) + capD);
        log.push(`Quyến thuộc.Nội tình mỗi lượt AI tăng giảm tối đa ${capD}`);
      }
      for (const bag of ['Cơ sở vật chất', 'Sản nghiệp']) for (const [n, x] of Object.entries(S[bag] || {})) {
        const o = P[bag] && P[bag][n];
        if (o && x['Cấp'] > o['Cấp']) { x['Cấp'] = o['Cấp']; log.push(`${bag} “${n}” nâng cấp phải qua Công trình, hoàn nguyên`); }
      }
      const old = new Map((P['Công trình'] || []).map((w) => [projKey(w), w]));
      const keep = [];
      for (const w of S['Công trình']) {
        const o = old.get(projKey(w));
        if (o) {
          w['Thời hạn'] = o['Thời hạn']; w['Chi phí'] = o['Chi phí']; w['Khởi công'] = o['Khởi công'];
          w['Cấp mục tiêu'] = o['Cấp mục tiêu']; w['Mẫu'] = o['Mẫu']; w['Đã thanh toán'] = !!o['Đã thanh toán'];
          if (o['Trạng thái'] === 'Tạm dừng' && isNum(today) && isNum(before) && today > before) {
            const k = dateKey(o['Khởi công']);
            if (k != null) w['Khởi công'] = fmtDate(addDays(k, dayNo(today) - dayNo(before)));
          }
          if (w['Trạng thái'] === 'Đang xây' && !w['Đã thanh toán']) {
            const m = vaultAdd(S['Công khố']['Tiền'], cp, -(w['Chi phí'] || 0));
            if (m == null) { w['Trạng thái'] = 'Tạm dừng'; tips.push(`Công trình “${w['Tên gọi']}” cần ${w['Chi phí']} tệ trị, Công khố không đủ, tạm dừng.`); }
            else { S['Công khố']['Tiền'] = m; w['Đã thanh toán'] = true; }
          }
          keep.push(w);
          continue;
        }
        if (!w['Khởi công'] || dateKey(w['Khởi công']) == null) w['Khởi công'] = isNum(today) ? fmtDate(today) : w['Khởi công'];
        const why = admitProject(S, w, cp);
        if (why) { tips.push(`Công trình “${w['Tên gọi'] || w['Đối tượng']}” bị từ chối: ${why}.`); continue; }
        const m = vaultAdd(S['Công khố']['Tiền'], cp, -(w['Chi phí'] || 0));
        if (m == null) { w['Trạng thái'] = 'Tạm dừng'; w['Đã thanh toán'] = false; tips.push(`Công trình “${w['Tên gọi']}” cần ${w['Chi phí']} tệ trị, Công khố không đủ, tạm dừng.`); }
        else { S['Công khố']['Tiền'] = m; w['Đã thanh toán'] = true; w['Trạng thái'] = w['Trạng thái'] || 'Đang xây'; }
        keep.push(w);
      }
      S['Công trình'] = keep;
      for (const [n] of Object.entries(S['Cơ sở vật chất'] || {})) if (!(P['Cơ sở vật chất'] && P['Cơ sở vật chất'][n]) && !S['Công trình'].some((w) => w['Đối tượng'] === n)) {
        const fresh = (S['Biên niên'] || []).length > (P['Biên niên'] || []).length;
        if (!fresh) tips.push(`Thêm mới cơ sở “${n}”: chỉ khi tiếp quản/thu giữ kiến trúc có sẵn mới thêm thẳng và ghi Biên niên trong lượt; xây mới phải mở Công trình.`);
      }
      guardMembers(P, S, next, today, tips, rand);
    } else if (!P) {
      if (!S['Thu chi']['Lần quyết toán trước'] && isNum(today)) S['Thu chi']['Lần quyết toán trước'] = fmtDate(monthStart(today));
      if (!S['Ngày lập tông'] && isNum(today)) S['Ngày lập tông'] = fmtDate(today);
      for (const w of S['Công trình']) {
        if (!w['Khởi công'] && isNum(today)) w['Khởi công'] = fmtDate(today);
        if (w['Trạng thái'] !== 'Đang xây' || w['Đã thanh toán']) continue;
        const m = vaultAdd(S['Công khố']['Tiền'], cp, -(w['Chi phí'] || 0));
        if (m == null) { w['Trạng thái'] = 'Tạm dừng'; tips.push(`Công trình “${w['Tên gọi']}” cần ${w['Chi phí']} tệ trị, Công khố không đủ, tạm dừng.`); }
        else { S['Công khố']['Tiền'] = m; w['Đã thanh toán'] = true; }
      }
    }
    if (isNum(today)) {
      for (const w of S['Công trình'].slice()) {
        if (w['Trạng thái'] !== 'Đang xây') continue;
        const k = dateKey(w['Khởi công']);
        if (k == null) continue;
        const done = addDays(k, w['Thời hạn']);
        if (today < done) continue;
        S['Công trình'] = S['Công trình'].filter((x) => x !== w);
        completeProject(S, w, done, tips);
      }
      settleMonths(S, next, today, tips, log);
    }
    const far = part === 'DxD Sau';
    const cap = far ? SECT_LIMIT['Chờ xa'] : SECT_LIMIT['Chờ xử lý'];
    const settled = S['Quyến thuộc lệnh'].filter((o) => o['Trạng thái'] !== 'Chờ xử lý');
    const keepSet = new Set([...settled.slice(-SECT_LIMIT['Giữ quyết toán']), ...S['Quyến thuộc lệnh'].filter((o) => o['Trạng thái'] === 'Chờ xử lý').slice(0, cap)]);
    S['Quyến thuộc lệnh'] = S['Quyến thuộc lệnh'].filter((o) => keepSet.has(o));
    finishSect(S, next, part, today);
    const row = rankRow(S['Vị giai']);
    const born = S['Quyến thuộc nguyên tác'] && rankRow((SBC['Vị giai nguyên tác'] || {})[S['Quyến thuộc nguyên tác']]);
    if (row && row['Chi phối cục diện'] && !(born && born['Chi phối cục diện'] && rankNo(born['Tên gọi']) >= rankNo(row['Tên gọi']))) {
      const named = Object.values(next['Hiệu ứng hồ điệp'] || {}).some((b) => [b && b['Tên gọi'], b && b['Hướng đi thực tế']].join('').includes(S['Tên gọi']));
      if (!named) tips.push(`${S['Tên gọi']} đã đạt vị giai “${row['Tên gọi']}” (Chi phối cục diện): lượt này hãy đăng ký một Hiệu ứng hồ điệp mới.`);
    }
  }
  let bloodChanged = false;
  const cleanBloodReason = (v) => (typeof v === 'string' && !/^(?:không có|không|chưa có|trống|null|undefined|none|无|没有|暂无|—|-)?$/iu.test(v.trim()) ? v.trim() : '');
  const heroBloodReason = next['Nhân vật chính'] ? cleanBloodReason(next['Nhân vật chính']['Lý do huyết mạch'] || next['Nhân vật chính']['血脉事由']) : '';
  if (next['Nhân vật chính']) { delete next['Nhân vật chính']['Lý do huyết mạch']; delete next['Nhân vật chính']['血脉事由']; }
  if (next['Nhân vật chính'] && !relax) {
    if (guardBloods(prev && prev['Nhân vật chính'] && prev['Nhân vật chính']['Huyết mạch'], next['Nhân vật chính']['Huyết mạch'], next['Nhân vật chính']['Họ tên'] || 'Nhân vật chính', skip, log, heroBloodReason)) bloodChanged = true;
  }
  for (const [n, p] of entriesOf(next['Nhân vật'])) {
    const npcReason = cleanBloodReason(p && (p['Lý do huyết mạch'] || p['血脉事由']));
    if (p) { delete p['Lý do huyết mạch']; delete p['血脉事由']; }
    if (!externalRepair) {
      const o = prev && prev['Nhân vật'] && prev['Nhân vật'][n];
      if (o && guardBloods(o['Huyết mạch'], p['Huyết mạch'], n, skip, log, npcReason)) bloodChanged = true;
    }
  }
  if (next['Nhân vật chính']) next['Nhân vật chính']['Huyết mạch'] = finishBloods(next['Nhân vật chính']['Huyết mạch'], next['Nhân vật chính']['Họ tên']);
  for (const [n, p] of entriesOf(next['Nhân vật'])) p['Huyết mạch'] = finishBloods(p['Huyết mạch'], n);
  const notes = [...SBC_NOTES, ...tips];
  SBC_NOTES.length = 0;
  next['Nhắc nhở kịch bản'] = [...new Set(notes)].slice(0, SECT_LIMIT['Nhắc nhở']).map((x) => [...String(x)].slice(0, 320).join(''));
  return log.length || tips.length || bloodChanged ? { log, tips, bloodChanged } : null;
}

// ───────── Đổi đời: Gieo hưng suy & chiết toán ─────────
function fateWeights(S, next, extra) {
  const rollCfg = SBC['Gieo xúc xắc'] || {};
  const base = { ...(rollCfg['Trọng số cơ bản'] || {}) };
  const add = {};
  const ctx = {
    'Lão tổ': !!(extra && extra['Lão tổ']), 'Tướng vị': S['Hưng suy'], 'Vị giai': S['Vị giai'], 'Nội tình': S['Nội tình'] || 0,
    'Thần Khí truyền thừa': Object.keys((S['Truyền thừa gia tộc'] && S['Truyền thừa gia tộc']['Thần Khí']) || {}).length,
    'Phần tiếp theo': extra && extra['Phần tiếp theo'],
  };
  for (const m of rollCfg['Điều chỉnh'] || []) {
    const c = m['Điều kiện'] || {};
    let ok = true;
    if ('Lão tổ' in c) ok = ok && ctx['Lão tổ'] === !!c['Lão tổ'];
    if (c['Tướng vị']) ok = ok && c['Tướng vị'].includes(ctx['Tướng vị']);
    if (c['Vị giai tối thiểu']) ok = ok && rankNo(ctx['Vị giai']) >= rankNo(c['Vị giai tối thiểu']);
    if ('Nội tình tối thiểu' in c) ok = ok && ctx['Nội tình'] >= c['Nội tình tối thiểu'];
    if ('Thần Khí truyền thừa tối thiểu' in c) ok = ok && ctx['Thần Khí truyền thừa'] >= c['Thần Khí truyền thừa tối thiểu'];
    if (c['Phần tiếp theo']) ok = ok && ctx['Phần tiếp theo'] === c['Phần tiếp theo'];
    if (ok) for (const [k, v] of Object.entries(m['Cộng'] || {})) add[k] = (add[k] || 0) + v;
  }
  const w = {};
  for (const [k, v] of Object.entries(base)) w[k] = Math.max(0, v + (add[k] || 0));
  if (!Object.values(w).some((x) => x > 0)) return base;
  return w;
}
function rollFate(weights, rand = Math.random) {
  const list = Object.entries(weights).map(([n, w]) => ({ 'Tên': n, 'Quyền': w }));
  return pick(rand, list, 'Quyền')['Tên'];
}
const fateRow = (name) => (SBC['Hưng suy đợt'] || []).find((d) => d['Tên gọi'] === name) || null;
function convertSect(S, fateName, nextPart, fromKey, startKey, fromPart) {
  const d = fateRow(fateName);
  const s = sbcClone(S);
  if (!d) return s;
  const f = d['Chiết toán'] || {};
  const ratio = (k, def) => (isNum(f[k]) ? f[k] : def);
  s['Hưng suy'] = d['Tướng vị'];
  s['Nội tình'] = Math.round((s['Nội tình'] || 0) * ratio('Nội tình', 0.5));
  const cpTo = sectCoinPart(s, startKey, nextPart);
  const value = vaultValue(s['Công khố']['Tiền'], sectCoinPart(S, fromKey, fromPart)) * ratio('Công khố', 0.2);
  s['Công khố'] = { 'Tiền': vaultAdd({}, cpTo, value) || normVault({}, cpTo), 'Vật tư': {} };
  const drop = (txt) => { const m = String(txt || '').match(/giảm\s*(\d)/iu); return m ? Number(m[1]) : 1; };
  const fit = (t) => !t || !Array.isArray(t['Phần']) || t['Phần'].includes(nextPart);
  const ruin = /di tích|hư hại/iu.test(String(f['Cơ sở vật chất'] || ''));
  for (const [n, x] of Object.entries(s['Cơ sở vật chất'])) {
    const t = sbcFac(x['Mẫu']);
    if (!fit(t)) { if (ruin) { x['Cấp'] = 1; x['Trạng thái'] = 'Hư hại'; } else delete s['Cơ sở vật chất'][n]; continue; }
    x['Cấp'] = Math.max(1, x['Cấp'] - drop(f['Cơ sở vật chất']));
    if (/hủy hết|hư hại hoàn toàn/iu.test(String(f['Cơ sở vật chất'] || ''))) x['Trạng thái'] = 'Hư hại';
  }
  for (const [n, x] of Object.entries(s['Sản nghiệp'])) {
    const t = sbcInd(x['Mẫu']);
    if (!fit(t) || /xóa về 0|thất tán toàn bộ|tất cả xóa/iu.test(String(f['Sản nghiệp'] || ''))) { delete s['Sản nghiệp'][n]; continue; }
    x['Cấp'] = Math.max(1, x['Cấp'] - drop(f['Sản nghiệp']));
  }
  s['Công trình'] = [];
  const H = s['Truyền thừa gia tộc'];
  const keepPart = (rec, r) => { const ks = Object.keys(rec); const n = Math.round(ks.length * r); const out = {}; for (const k of ks.slice(0, n)) out[k] = rec[k]; return out; };
  if (ratio('Thần Khí', 1) < 1) H['Thần Khí'] = keepPart(H['Thần Khí'], ratio('Thần Khí', 1));
  for (const w of Object.values(H['Thần Khí'])) w['Người đang giữ'] = [];
  for (const g of Object.values(H['Bí pháp'])) g['Độ hoàn chỉnh'] = Math.round(g['Độ hoàn chỉnh'] * ratio('Bí pháp', 0.8));
  H['Trấn tông chi bảo'] = keepPart(H['Trấn tông chi bảo'], ratio('Trấn tông chi bảo', 0.5));
  for (const t of Object.values(H['Trấn tông chi bảo'])) t['Nắm giữ'] = 'Quyến thuộc';
  s['Môn nhân'] = {};
  s['Quyến thuộc lệnh'] = [];
  s['Biên niên'] = [{ 'Ngày tháng': fmtDate(startKey), 'Sự việc': [...`Sau vạn năm · ${fateName}`].slice(0, 160).join('') }];
  s['Thu chi'] = { 'Thu tháng': {}, 'Chi tháng': {}, 'Ròng': {}, 'Lần quyết toán trước': fmtDate(monthStart(startKey)), 'Nợ phí': 0 };
  return s;
}
function diluteFactor(S, fateName, years, hasElder) {
  const t = (SBC['Di truyền'] && SBC['Di truyền']['Huyết mạch']) || { 'Hệ số mỗi nghìn năm': 0.88, 'Điều chỉnh': [] };
  let k = t['Hệ số mỗi nghìn năm'];
  for (const m of t['Điều chỉnh'] || []) {
    const c = String(m['Điều kiện'] || '');
    const hit = (/cơ sở vật chất hệ huyết mạch/iu.test(c) && Object.values(S['Cơ sở vật chất'] || {}).some((f) => f['Hạng mục'] === 'Huyết mạch' && f['Trạng thái'] === 'Bình thường'))
      || (/Đỉnh Thịnh Diên Tục/u.test(c) && fateName === 'Đỉnh Thịnh Diên Tục')
      || (/Thủ Thành hoặc Trung Hưng Tái Khởi/u.test(c) && (fateName === 'Thủ Thành' || fateName === 'Trung Hưng Tái Khởi'))
      || (/Lão tổ/u.test(c) && hasElder);
    if (hit) k = Math.max(k, m['Hệ số']);
  }
  return Math.pow(k, Math.max(0, years) / 1000);
}


const SBC_ACH = {"Thành tựu":[{"Tên gọi":"Thức Tỉnh Dị Năng","Bậc":"Trắng","Phân loại":"Tu vi","Giải thích":"Cấp Ma lực đạt cấp 10, chính thức bước chân vào thế giới siêu nhiên Tam Giới.","Ẩn":false,"Gợi ý":null,"Cần":null,"Xác định":{"Loại":"Giá trị","Đường dẫn":"Nhân vật chính.Cấp bậc Ma lực","Ít nhất":10},"Văn phong":"Vòng tròn ma thuật đầu tiên bừng sáng dưới chân, cánh cửa thế giới thánh ma đã mở."},{"Tên gọi":"Ác Quỷ Hạ Cấp Tinh Nhuệ","Bậc":"Trắng","Phân loại":"Tu vi","Giải thích":"Cấp Ma lực đạt cấp 20, làm chủ ma lực và kỹ năng cơ bản của quyến thuộc.","Ẩn":false,"Gợi ý":null,"Cần":null,"Xác định":{"Loại":"Giá trị","Đường dẫn":"Nhân vật chính.Cấp bậc Ma lực","Ít nhất":20},"Văn phong":"Đôi cánh sau lưng vỗ mạnh giữa bầu trời đêm Thị trấn Kuoh."},{"Tên gọi":"Chiến Binh Trung Cấp","Bậc":"Vàng","Phân loại":"Tu vi","Giải thích":"Cấp Ma lực đạt cấp 40, vượt qua kỳ thi thăng cấp Trung cấp chính thức của Minh Giới.","Ẩn":false,"Gợi ý":null,"Cần":null,"Xác định":{"Loại":"Giá trị","Đường dẫn":"Nhân vật chính.Cấp bậc Ma lực","Ít nhất":40},"Văn phong":"Uy áp ma lực ổn định sắc bén, đủ tư cách độc đương nhất diện trên chiến trường."},{"Tên gọi":"Kẻ Phá Vỡ Cấm Thủ (Balance Breaker)","Bậc":"Tím","Phân loại":"Tu vi","Giải thích":"Cấp Ma lực đạt cấp 60, chạm tới cảnh giới Thượng cấp và mở khóa hình thái Cấm Thủ.","Ẩn":false,"Gợi ý":null,"Cần":null,"Xác định":{"Loại":"Giá trị","Đường dẫn":"Nhân vật chính.Cấp bậc Ma lực","Ít nhất":60},"Văn phong":"Khải giáp thần khí bao phủ toàn thân, định luật cân bằng của thần linh vỡ vụn trước ý chí của ngươi."},{"Tên gọi":"Danh Chấn Rating Game (Tối Thượng Cấp)","Bậc":"Đỏ","Phân loại":"Tu vi","Giải thích":"Cấp Ma lực đạt cấp 80, sừng sững ở hàng ngũ chiến binh cấp S của Azazel Cup.","Ẩn":false,"Gợi ý":null,"Cần":null,"Xác định":{"Loại":"Giá trị","Đường dẫn":"Nhân vật chính.Cấp bậc Ma lực","Ít nhất":80},"Văn phong":"Mỗi đòn ra tay làm rung chuyển cả không gian đấu trường Agreas."},{"Tên gọi":"Uy Áp Cấp Ma Vương","Bậc":"Kim","Phân loại":"Tu vi","Giải thích":"Cấp Ma lực đạt cấp 91 trở lên, sánh ngang Tứ Đại Ma Vương và Seraph Thập Nhị Dực.","Ẩn":false,"Gợi ý":null,"Cần":null,"Xác định":{"Loại":"Giá trị","Đường dẫn":"Nhân vật chính.Cấp bậc Ma lực","Ít nhất":91},"Văn phong":"Bầu trời tím Minh Giới rền vang trước sự ra đời của một vị Vương giả mới."},{"Tên gọi":"Siêu Việt Giả & Thiên Long Cực Cảnh","Bậc":"Thải","Phân loại":"Tu vi","Giải thích":"Cấp Ma lực đạt đỉnh phong cấp 99, chạm ngưỡng Thiên Long và Long Thần Hóa.","Ẩn":false,"Gợi ý":null,"Cần":null,"Xác định":{"Loại":"Giá trị","Đường dẫn":"Nhân vật chính.Cấp bậc Ma lực","Ít nhất":99},"Văn phong":"Dấu ấn vô hạn rực cháy, cả chư thần các hệ thần thoại đều phải ngước nhìn."},{"Tên gọi":"Bá Chủ Gia Tộc Tam Giới","Bậc":"Kim","Phân loại":"Quyến thuộc","Giải thích":"Nội tình Quyến thuộc / Gia tộc vượt mốc 1000 điểm.","Ẩn":false,"Gợi ý":null,"Cần":null,"Xác định":{"Loại":"Giá trị","Đường dẫn":"Quyến thuộc.Nội tình","Ít nhất":1000},"Văn phong":"Cờ hiệu quyến thuộc của ngươi tung bay kiêu hãnh từ Kuoh tới tận thủ đô Lilith."}]};
/* Thành tựu & Đổi đời · Quy tắc thuần túy (Không chạm host) */
const ACH_POINTS = Object.freeze({ 'Thải': 100, 'Kim': 50, 'Đỏ': 30, 'Đen': 20, 'Tím': 10, 'Vàng': 5, 'Trắng': 2 });

function achVirtualEq(obj) {
  if (!obj || typeof obj !== 'object') return undefined;
  if (obj['Chiến lực'] && typeof obj['Chiến lực'] === 'object' && typeof realmLvOfPower === 'function') {
    return {
      'Trạng thái thường': Math.round(realmLvOfPower(obj['Chiến lực']['Thường thái'])),
      'Hiện tại': Math.round(realmLvOfPower(obj['Chiến lực']['Thực chiến'])),
    };
  }
  if (typeof obj['Chiến lực'] === 'number' && typeof realmLvOfPower === 'function') {
    return Math.round(realmLvOfPower(obj['Chiến lực']));
  }
  return undefined;
}
function achPick(root, pathStr) {
  let cur = [root];
  for (const k of String(pathStr || '').split('.').filter(Boolean)) {
    const next = [];
    for (const v of cur) {
      if (v == null || typeof v !== 'object') continue;
      if (k === '*') next.push(...(Array.isArray(v) ? v : Object.values(v)));
      else if (Object.prototype.hasOwnProperty.call(v, k)) next.push(v[k]);
      else if (k === 'Cấp bậc tương đương' || k === '等效等级') {
        const vir = achVirtualEq(v);
        if (vir !== undefined) next.push(vir);
      }
    }
    cur = next;
  }
  return cur.filter((v) => v !== undefined);
}

const achNum = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : null);
const achStr = (v) => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v));

function achTest(v, c) {
  if (!c || typeof c !== 'object') return true;
  const min = c['Ít nhất'] != null ? c['Ít nhất'] : c['至少'];
  const max = c['Tối đa'] != null ? c['Tối đa'] : c['至多'];
  const eq = c['Bằng'] !== undefined ? c['Bằng'] : c['等于'];
  const neq = c['Khác'] !== undefined ? c['Khác'] : c['不等于'];
  const inc = c['Chứa'] != null ? c['Chứa'] : c['包含'];
  const arr = Array.isArray(c['Thuộc']) ? c['Thuộc'] : Array.isArray(c['属于']) ? c['属于'] : null;
  if (min != null) { const n = achNum(v); if (n == null || n < min) return false; }
  if (max != null) { const n = achNum(v); if (n == null || n > max) return false; }
  if (eq !== undefined && !(v === eq || achStr(v) === achStr(eq))) return false;
  if (neq !== undefined && (v === neq || achStr(v) === achStr(neq))) return false;
  if (inc != null && !achStr(v).includes(String(inc))) return false;
  if (arr && !arr.some((x) => achStr(x) === achStr(v))) return false;
  return true;
}

function achEndings(cur, prev) {
  const out = [];
  const luck = (s) => s && s['Nhân vật chính'] && s['Nhân vật chính']['Khí vận'] && s['Nhân vật chính']['Khí vận']['Kết cục'];
  const core = (s) => s && s['Cốt lõi tự sự'] && s['Cốt lõi tự sự']['Kết cục'];
  const done = (e) => !!(e && typeof e === 'object' && e['Đã kết thúc'] === true);
  const txt = (e) => [e['Nguyên nhân tử vong'], e['Kẻ ra tay'], e['Nguyên nhân'], e['Người ra tay']].filter(Boolean).join(' ');
  if (done(luck(cur)) && !done(luck(prev))) out.push({ 'Nguồn gốc': 'Khí vận', 'Văn bản': txt(luck(cur)) });
  if (done(core(cur)) && !done(core(prev))) out.push({ 'Nguồn gốc': 'Cốt lõi tự sự', 'Văn bản': txt(core(cur)) });
  return out;
}

function achEval(j, cur, prev, settledGuide) {
  if (!j || typeof j !== 'object' || !cur) return false;
  try {
    const type = j['Loại'] || j['类型'];
    const pathStr = j['Đường dẫn'] || j['路径'];
    switch (type) {
      case 'Giá trị': {
        const ns = achPick(cur, pathStr).map(achNum).filter((n) => n != null);
        if (!ns.length) return false;
        const min = j['Ít nhất'] != null ? j['Ít nhất'] : j['至少'];
        const max = j['Tối đa'] != null ? j['Tối đa'] : j['至多'];
        if (min != null && Math.max(...ns) < min) return false;
        if (max != null && Math.min(...ns) > max) return false;
        return min != null || max != null;
      }
      case 'Đếm': {
        const f = (j['Lọc'] && typeof j['Lọc'] === 'object') ? j['Lọc'] : (j['筛选'] && typeof j['筛选'] === 'object') ? j['筛选'] : null;
        const fk = f && (f['Trường'] || f['字段']);
        const n = achPick(cur, pathStr).filter((o) => !f || (fk ? achTest(o && typeof o === 'object' ? (Object.prototype.hasOwnProperty.call(o, fk) ? o[fk] : (fk === 'Cấp bậc tương đương' || fk === '等效等级' ? achVirtualEq(o) : undefined)) : undefined, f) : achTest(o, f))).length;
        const min = j['Ít nhất'] != null ? j['Ít nhất'] : j['至少'];
        const max = j['Tối đa'] != null ? j['Tối đa'] : j['至多'];
        const eq = j['Bằng'] != null ? j['Bằng'] : j['等于'];
        if (min != null && n < min) return false;
        if (max != null && n > max) return false;
        if (eq != null && n !== eq) return false;
        return min != null || max != null || eq != null;
      }
      case 'Văn bản':
        return achPick(cur, pathStr).some((v) => v != null && typeof v !== 'object' && achTest(v, j));
      case 'Thay đổi': {
        if (!prev) return false;
        const a = achPick(prev, pathStr), b = achPick(cur, pathStr);
        const av = a.length ? a[0] : undefined, bv = b.length ? b[0] : undefined;
        if (achStr(av) === achStr(bv)) return false;
        const fromV = j['Từ'] !== undefined ? j['Từ'] : j['自'];
        const toV = j['Đến'] !== undefined ? j['Đến'] : j['到'];
        if (fromV !== undefined && achStr(av) !== achStr(fromV)) return false;
        if (toV !== undefined && achStr(bv) !== achStr(toV)) return false;
        return true;
      }
      case 'Sự kiện nguyên tác': {
        const want = Array.isArray(j['Trạng thái']) ? j['Trạng thái'] : [j['Trạng thái']];
        const hit = (g) => {
          if (!g || g['Màn'] !== j['Màn'] || !g['Sự kiện']) return false;
          const e = g['Sự kiện']['Sự kiện ' + j['Sự kiện']] || g['Sự kiện']['Sự kiện' + j['Sự kiện']] || g['Sự kiện'][String(j['Sự kiện'])];
          return !!(e && want.includes(e['Trạng thái']));
        };
        return hit(cur['Chỉ dẫn nguyên tác']) || hit(settledGuide);
      }
      case 'Xuyên phần': {
        const a = prev && prev['Thời không'] && prev['Thời không']['Phần hiện tại'];
        const b = cur['Thời không'] && cur['Thời không']['Phần hiện tại'];
        const toV = j['Đến'] !== undefined ? j['Đến'] : j['到'];
        return !!(a && b && a !== b && (toV == null || b === toV));
      }
      case 'Đổi đời': {
        const n = achNum(cur['Quyến thuộc'] && cur['Quyến thuộc']['Lịch sử truyền thừa'] && cur['Quyến thuộc']['Lịch sử truyền thừa']['Đời thứ']);
        const min = j['Ít nhất'] != null ? j['Ít nhất'] : j['至少'];
        return n != null && n >= (min == null ? 2 : min);
      }
      case 'Kết cục': {
        const src = j['Nguồn gốc'] || j['来源'];
        const inc = j['Chứa'] != null ? j['Chứa'] : j['包含'];
        return achEndings(cur, prev).some((e) => (!src || src === 'Bất kỳ' || src === '任意' || src === e['Nguồn gốc']) && (inc == null || e['Văn bản'].includes(String(inc))));
      }
      case 'Tất cả': {
        const conds = j['Điều kiện'] || j['条件'];
        return Array.isArray(conds) && conds.length > 0 && conds.every((c) => achEval(c, cur, prev, settledGuide));
      }
      case 'Bất kỳ': {
        const conds = j['Điều kiện'] || j['条件'];
        return Array.isArray(conds) && conds.some((c) => achEval(c, cur, prev, settledGuide));
      }
      case 'Không':
      case 'Phi':
        return !achEval(j['Điều kiện'] || j['条件'], cur, prev, settledGuide);
      default:
        return false;
    }
  } catch (_) {
    return false;
  }
}

function achScan(list, cur, prev, unlocked, baseline, settledGuide) {
  const got = unlocked || {}, base = new Set(baseline || []);
  return (list || []).filter((a) => a && a['Tên gọi'] && !got[a['Tên gọi']] && !base.has(a['Tên gọi']) && achEval(a['Xác định'], cur, prev, settledGuide)).map((a) => a['Tên gọi']);
}
function achBaseline(list, cur) {
  return (list || []).filter((a) => a && a['Tên gọi'] && achEval(a['Xác định'], cur, null)).map((a) => a['Tên gọi']);
}
function achScore(list, book, titles) {
  const tier = new Map((list || []).map((a) => [a['Tên gọi'], a['Bậc']]));
  const pts = Object.keys(book || {}).reduce((s, n) => s + (ACH_POINTS[tier.get(n)] || 0), 0);
  const ts = (titles || []).slice().sort((a, b) => a['Điểm số'] - b['Điểm số']);
  let title = ts.length ? ts[0]['Tên gọi'] : null;
  for (const t of ts) if (pts >= t['Điểm số']) title = t['Tên gọi'];
  return { 'Điểm số': pts, 'Danh hiệu': title };
}

// ───────── Đổi đời (Truyền thừa giữa các thế hệ) ─────────
const HEIR_REASONS = Object.freeze(['Thoái vị', 'Thọ chung', 'Bế tử quan', 'Vân du', 'Khác']);
const heirClone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const heirObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function heirBlocked(stat) {
  if (!stat || !heirObj(stat['Quyến thuộc']) || !stat['Quyến thuộc']['Tên gọi']) return 'Chưa có Quyến thuộc, không thể đổi đời.';
  const p = stat['Nhân vật chính'] || {};
  if ((p['Khí vận'] && p['Khí vận']['Kết cục'] && p['Khí vận']['Kết cục']['Đã kết thúc'])
      || (stat['Cốt lõi tự sự'] && stat['Cốt lõi tự sự']['Kết cục'] && stat['Cốt lõi tự sự']['Kết cục']['Đã kết thúc'])) {
    return 'Ván này đã viết kết cục, không thể đổi đời.';
  }
  if (p['Tài nguyên'] && p['Tài nguyên']['Khí huyết'] === 0) return 'Khí huyết Nhân vật chính đã về 0 (tử vong là kết cục), không thể đổi đời.';
  return '';
}
function heirCandidates(stat) {
  const S = stat && stat['Quyến thuộc'];
  return Object.entries((S && S['Môn nhân']) || {})
    .filter(([, m]) => m && !['Ngã xuống', 'Vẫn lạc', 'Phản tông'].includes(m['Trạng thái']))
    .sort((a, b) => (b[1]['Đời thứ'] || 0) - (a[1]['Đời thứ'] || 0));
}
const heirNextPart = (part) => (Object.prototype.hasOwnProperty.call(NEXT_PART_VN, part) ? NEXT_PART_VN[part] : null);
function heirHasElder(stat) {
  const p = (stat && stat['Nhân vật chính']) || {};
  if (p['Thủ đoạn trường tồn']) return true;
  return Object.values((stat && stat['Quyến thuộc'] && stat['Quyến thuộc']['Môn nhân']) || {})
    .some((m) => m && /Lão tổ|Thái thượng|老祖|太上/iu.test(m['Chức vị'] || '') && ['Còn sống', 'Bế quan', 'Ra ngoài'].includes(m['Trạng thái']));
}
function heirWeights(stat) {
  const part = stat['Thời không'] && stat['Thời không']['Phần hiện tại'];
  return fateWeights(stat['Quyến thuộc'], stat, { 'Lão tổ': heirHasElder(stat), 'Phần tiếp theo': heirNextPart(part) });
}
const HEIR_CORE_FALLBACK = Object.freeze({
  'Tiền Trần Hồi Hưởng': 'Ký ức kiếp đầu và khế ước nhân quả neo vào Nhân vật chính đời đầu; sau khi đổi đời truyền nhân mới không phải bản thân kiếp trước, các cố nhân trọng sinh trường tồn hoặc đã thành thần còn tại thế coi truyền nhân như "huyết duệ cố nhân / truyền nhân y bát" (yêu ai yêu cả đường đi hoặc giận cá chém thớt), Hồi hưởng tự động chia đôi bảo đáy 10, Động minh đặt về 0 và xóa Mảnh ghép tiền trần để dò lại.',
});
function heirRules(stat) {
  const out = [];
  const R = (typeof SBC_ACH !== 'undefined' && SBC_ACH && SBC_ACH['Quy tắc đổi đời']) || {};
  const core = stat['Cốt lõi tự sự'] && stat['Cốt lõi tự sự']['Cốt lõi'];
  const gf = stat['Bàn tay vàng'] && stat['Bàn tay vàng']['Loại hình'];
  for (const [k, label] of [[core, 'Cốt lõi tự sự'], [gf, 'Bàn tay vàng']]) {
    if (!k) continue;
    const rule = R[k] || (label === 'Cốt lõi tự sự' ? HEIR_CORE_FALLBACK[k] : null);
    out.push(rule ? `Quy tắc đổi đời ${label} “${k}”:\n${rule}` : `${label} “${k}” chưa có quy tắc đổi đời riêng: giữ nguyên dữ liệu, lượt đầu tự hiệu chỉnh theo truyền nhân mới.`);
  }
  return out;
}
function heirAncestor(S, p, today, post) {
  const year = isNum(today) ? Math.floor(today / 10000) : null;
  return {
    'Đời thứ': (S['Phả hệ nhân vật chính'] && S['Phả hệ nhân vật chính']['Đời thứ']) || 1,
    'Sinh tử': (year != null ? `${p['Tuổi'] != null && isNum(p['Tuổi']) ? (year - p['Tuổi']) + '–' : ''}Năm ${year}` : '').slice(0, 80),
    'Sinh bình': [...`Nhân vật chính đời ${(S['Lịch sử truyền thừa'] && S['Lịch sử truyền thừa']['Đời thứ']) || 1} của ${S['Tên gọi']}, ${post || 'Môn nhân'}; ${p['Danh hiệu'] || (p['Cấp bậc Ma lực'] != null ? 'Cấp ' + p['Cấp bậc Ma lực'] : '')}`].slice(0, 240).join(''),
    'Di trạch': '', 'Từng là nhân vật chính': true,
  };
}
function heirElderNpc(p) {
  const npc = heirClone(p);
  for (const k of ['Khí vận', 'Thần đồ', 'Nghề phụ trợ']) delete npc[k];
  return Object.assign(npc, { 'Có mặt': false, 'Vị trí': 'Quyến thuộc', 'Hành động': 'Thoái vị tọa trấn', 'Nhãn quan hệ': ['Lão tổ'], 'Độ hảo cảm': 60 });
}
function heirElderMember(S, p) {
  const souls = Object.keys(p['Thần Khí'] || {});
  return {
    'Đời thứ': (S['Phả hệ nhân vật chính'] && S['Phả hệ nhân vật chính']['Đời thứ']) || 1,
    'Xuất thân': 'Huyết thân', 'Giới tính': p['Giới tính'] || 'Nam', 'Tuổi': p['Tuổi'] == null ? null : p['Tuổi'],
    'Cha': (S['Phả hệ nhân vật chính'] && S['Phả hệ nhân vật chính']['Cha']) || null,
    'Mẹ': (S['Phả hệ nhân vật chính'] && S['Phả hệ nhân vật chính']['Mẹ']) || null,
    'Sư phụ': (S['Phả hệ nhân vật chính'] && S['Phả hệ nhân vật chính']['Sư phụ']) || null,
    'Chức vị': 'Lão tổ', 'Thần Khí': [...(souls[0] || '')].slice(0, 96).join(''),
    'Cấp bậc Ma lực': p['Cấp bậc Ma lực'] == null ? null : p['Cấp bậc Ma lực'],
    'Trạng thái': 'Còn sống', 'Hồ sơ': p['Họ tên'], 'Ghi chú': 'Nhân vật chính tiền nhiệm',
  };
}
function heirMergeEstate(S, stat, cp) {
  const part = stat['Thời không'] && stat['Thời không']['Phần hiện tại'];
  const value = vaultValue(stat['Ví tiền'] || {}, part);
  if (value > 0) S['Công khố']['Tiền'] = vaultAdd(S['Công khố']['Tiền'] || {}, cp, value) || S['Công khố']['Tiền'];
  S['Công khố']['Vật tư'] = S['Công khố']['Vật tư'] || {};
  for (const [n, x] of Object.entries(stat['Hành trang'] || {})) {
    if (!x) continue;
    const o = S['Công khố']['Vật tư'][n];
    if (o) o['Số lượng'] = (o['Số lượng'] || 0) + (x['Số lượng'] || 1);
    else S['Công khố']['Vật tư'][n] = { 'Hạng mục': x['Hạng mục'] || 'Tạp vật', 'Số lượng': x['Số lượng'] || 1, 'Giải thích': [...String(x['Giải thích'] || '')].slice(0, 160).join('') };
  }
}
function heirLuck(p, isKin) {
  const out = { 'Từ khóa': {}, 'Kết cục': null };
  if (!isKin) return out;
  const hit = Object.entries((p['Khí vận'] && p['Khí vận']['Từ khóa']) || {}).find(([, e]) => e && e['Hạng mục'] === 'Huyết mạch' && !['Ách', 'Tuyệt'].includes(e['Phẩm cấp']));
  if (hit) out['Từ khóa'][hit[0]] = heirClone(hit[1]);
  return out;
}
function heirSkeleton(S, name, m) {
  const H = (S['Truyền thừa gia tộc'] && S['Truyền thừa gia tộc']['Thần Khí']) || {};
  const soul = m['Thần Khí'] && String(m['Thần Khí']).trim();
  const hero = {
    'Họ tên': name, 'Giới tính': m['Giới tính'] || 'Nam', 'Tuổi': m['Tuổi'] == null ? null : m['Tuổi'],
    'Xuất thân': m['Xuất thân'] === 'Long tộc' ? 'Sinh vật thần thoại' : 'Nhân loại', 'Lai lịch': 'Thổ dân',
    'Thế lực': S['Tên gọi'], 'Thân phận': [...`${S['Tên gọi']} ${m['Chức vị'] || 'Môn nhân'}`].slice(0, 160).join(''),
    'Cấp bậc Ma lực': m['Cấp bậc Ma lực'] == null ? null : m['Cấp bậc Ma lực'],
    'Niên hạn tu vi': m['Niên hạn tu vi'] == null ? null : m['Niên hạn tu vi'],
  };
  if (soul) {
    const h = H[soul];
    hero['Thần Khí'] = {
      [soul]: {
        'Hình thái': h ? h['Hình thái'] : 'Thần Khí Vũ Trang', 'Phẩm chất': h ? h['Phẩm chất'] : 'Phổ thông',
        'Nhãn': [], 'Thuộc tính': [], 'Nhận được': { 'Phương thức': 'Tiên thiên thức tỉnh', 'Ngày tháng': null },
        'Hệ biệt': 'Cường công', 'Thần Khí chân thân': 'Chưa sở hữu', 'Đang sử dụng': true, 'Ấn thức tỉnh': [],
      },
    };
  }
  if (m['Huyết mạch'] && m['Huyết mạch']['Tên gọi']) {
    const line = bloodLine(m['Huyết mạch']['Tên gọi']);
    hero['Huyết mạch'] = {
      [m['Huyết mạch']['Tên gọi']]: {
        'Huyết hệ': line ? line['Tên hệ'] : '', 'Nguồn vị': line ? line['Thành viên']['Nguồn vị'] : 'Chân Mạch',
        'Nồng độ': m['Huyết mạch']['Nồng độ'] || 0, 'Tầng thức tỉnh': m['Huyết mạch']['Tầng'] || 0, 'Nguồn gốc': 'Tiên thiên',
      },
    };
  }
  return hero;
}
function heirSamePart(stat, heirName, reason) {
  const why = heirBlocked(stat);
  if (why) return { error: why };
  const S = heirClone(stat['Quyến thuộc']), p = stat['Nhân vật chính'] || {}, m = S['Môn nhân'] && S['Môn nhân'][heirName];
  if (!m || ['Ngã xuống', 'Vẫn lạc', 'Phản tông'].includes(m['Trạng thái'])) return { error: `Trong danh sách Môn nhân không có “${heirName}” còn tại vị.` };
  const today = sbcFull(stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']);
  const date = isNum(today) ? fmtDate(today) : (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const part = (stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || '';
  const cp = sectCoinPart(S, today, part);
  const oldName = p['Họ tên'] || 'Nhân vật chính cũ', oldPost = S['Chức vị nhân vật chính'] || '';
  const profile = stat['Nhân vật'] && stat['Nhân vật'][heirName];
  const hero = profile ? heirClone(profile) : heirSkeleton(S, heirName, m);
  hero['Họ tên'] = heirName;
  hero['Lai lịch'] = 'Thổ dân';
  const isKin = [m['Cha'], m['Mẹ']].includes(oldName);
  hero['Khí vận'] = heirLuck(p, isKin);
  heirMergeEstate(S, stat, cp);
  delete S['Môn nhân'][heirName];
  const elder = !!p['Thủ đoạn trường tồn'];
  if (elder) S['Môn nhân'][oldName] = heirElderMember(S, p);
  else S['Tổ phổ'][oldName] = heirAncestor(S, p, today, oldPost);
  const wasHead = S['Tông chủ'] === oldName || postKey(oldPost, S['Quyền vị nhân vật chính']) === 'Tông chủ';
  S['Chức vị nhân vật chính'] = wasHead ? oldPost : (m['Chức vị'] || oldPost || '');
  if (S['Quyền vị nhân vật chính'] != null) S['Quyền vị nhân vật chính'] = wasHead ? 'Tông chủ' : postKey(S['Chức vị nhân vật chính']);
  if (wasHead) S['Tông chủ'] = heirName;
  S['Phả hệ nhân vật chính'] = { 'Đời thứ': m['Đời thứ'] || ((S['Phả hệ nhân vật chính'] && S['Phả hệ nhân vật chính']['Đời thứ']) || 1) + 1, 'Cha': m['Cha'] || null, 'Mẹ': m['Mẹ'] || null, 'Sư phụ': m['Sư phụ'] || null };
  const gen = ((S['Lịch sử truyền thừa'] && S['Lịch sử truyền thừa']['Đời thứ']) || 1) + 1;
  S['Lịch sử truyền thừa'] = { 'Đời thứ': gen, 'Đổi đời': [...((S['Lịch sử truyền thừa'] && S['Lịch sử truyền thừa']['Đổi đời']) || []), { 'Ngày tháng': date, 'Phần': part, 'Từ': oldName, 'Đến': heirName, 'Hưng suy đợt': null }] };
  S['Biên niên'] = [...(S['Biên niên'] || []), { 'Ngày tháng': date, 'Sự việc': [...`${oldName} ${reason === 'Thọ chung' ? 'thọ chung' : 'thoái vị'}, ${heirName} kế nhiệm ${S['Tên gọi']}`].slice(0, 160).join('') }];
  const ops = [
    { op: 'replace', path: '/Nhân vật chính', value: hero },
    { op: 'replace', path: '/Quyến thuộc', value: S },
    { op: 'replace', path: '/Ví tiền', value: {} },
    { op: 'replace', path: '/Hành trang', value: {} },
  ];
  if (profile) ops.push({ op: 'remove', path: '/Nhân vật/' + heirName.replace(/~/gu, '~0').replace(/\//gu, '~1') });
  if (elder) ops.push({ op: 'add', path: '/Nhân vật/' + oldName.replace(/~/gu, '~0').replace(/\//gu, '~1'), value: heirElderNpc(p) });
  if (stat['Bàn tay vàng'] && stat['Bàn tay vàng']['Loại hình']) ops.push({ op: 'replace', path: '/Bàn tay vàng/Nhiệm vụ', value: [] });
  const message = heirMessage(stat, { 'Chế độ': 'Cùng phần', 'Lý do': reason, 'Từ': oldName, 'Đến': heirName, 'Đời thứ': gen, 'Chức vị': S['Chức vị nhân vật chính'], 'Hồ sơ': !!profile, 'Lão tổ': elder, 'Hưng suy đợt': null });
  return { ops, message, from: oldName, to: heirName, 'Đời thứ': gen };
}
const partStart = (part) => {
  try {
    const b = ((ACT_INDEX && (ACT_INDEX['Phần'] || ACT_INDEX.部)) || []).find((x) => (x['Tên'] || x['名']) === part);
    const rows = b && (b['Chính truyện'] || b.正篇);
    if (rows && rows.length) return Math.min(...rows.map((a) => a[1]));
  } catch (_) { /* ignore */ }
  return PART_START[part] || null;
};
function heirCrossDraft(stat, fate, reason, rand = Math.random) {
  const why = heirBlocked(stat);
  if (why) return { error: why };
  const part = stat['Thời không'] && stat['Thời không']['Phần hiện tại'], next = heirNextPart(part);
  if (!next) return { error: `${part || 'Phần này'} đã là phần cuối, không thể đổi đời xuyên phần.` };
  const row = fateRow(fate);
  if (!row) return { error: `Không nhận diện được mốc hưng suy “${fate}”.` };
  const p = stat['Nhân vật chính'] || {}, S0 = heirClone(stat['Quyến thuộc']);
  const today = sbcFull(stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']);
  const date = isNum(today) ? fmtDate(today) : (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const oldName = p['Họ tên'] || 'Nhân vật chính cũ';
  heirMergeEstate(S0, stat, sectCoinPart(S0, today, part));
  const elder = !!p['Thủ đoạn trường tồn'];
  if (!elder) S0['Tổ phổ'][oldName] = heirAncestor(S0, p, today, S0['Chức vị nhân vật chính']);
  const startKey = partStart(next);
  const S = convertSect(S0, fate, next, today, startKey, part);
  if (elder) S['Môn nhân'][oldName] = heirElderMember(S0, p);
  const gen = ((S0['Lịch sử truyền thừa'] && S0['Lịch sử truyền thừa']['Đời thứ']) || 1) + 1;
  S['Lịch sử truyền thừa'] = { 'Đời thứ': gen, 'Đổi đời': [...((S0['Lịch sử truyền thừa'] && S0['Lịch sử truyền thừa']['Đổi đời']) || []), { 'Ngày tháng': date, 'Phần': next, 'Từ': oldName, 'Đến': '', 'Hưng suy đợt': fate }] };
  S['Biên niên'] = [{ 'Ngày tháng': date, 'Sự việc': [...`Sau đời ${oldName}, ${S['Tên gọi']} trải vạn năm ${fate}`].slice(0, 160).join('') }];
  const years = isNum(startKey) && isNum(today) ? Math.max(0, Math.floor(startKey / 10000) - Math.floor(today / 10000)) : 10000;
  const k = diluteFactor(S0, fate, years, elder);
  const top = strongestBlood(p['Huyết mạch'] || {});
  const blood = top ? [{ 'Tên gọi': top[0], 'Huyết hệ': top[1]['Huyết hệ'] || '', 'Nguồn vị': top[1]['Nguồn vị'], 'Nồng độ': Math.max(1, Math.round((top[1]['Nồng độ'] || 0) * k)), 'Tầng thức tỉnh': 0, 'Thiên phú': top[1]['Thiên phú'] || '' }] : [];
  const heirSouls = Object.entries((S['Truyền thừa gia tộc'] && S['Truyền thừa gia tộc']['Thần Khí']) || {});
  const soul = heirSouls.length ? heirSouls[Math.floor(rand() * heirSouls.length)] : null;
  return {
    'Quyến thuộc': S, 'Phần': next, 'Hưng suy đợt': fate, 'Tướng vị': row['Tướng vị'], 'Lý do': reason, 'Từ': oldName, 'Đời thứ': gen, 'Lão tổ': elder,
    'Phả hệ': { 'Đời thứ': ((S0['Phả hệ nhân vật chính'] && S0['Phả hệ nhân vật chính']['Đời thứ']) || 1) + 1, 'Cha': null, 'Mẹ': null, 'Sư phụ': null },
    'Gợi ý huyết mạch': blood, 'Hệ số pha loãng': Math.round(k * 1000) / 1000,
    'Gợi ý Thần Khí': soul ? { 'Tên gọi': soul[0], 'Hình thái': soul[1]['Hình thái'], 'Phẩm chất': soul[1]['Phẩm chất'] } : null,
    'Cốt lõi tự sự': stat['Cốt lõi tự sự'] && stat['Cốt lõi tự sự']['Cốt lõi'] ? stat['Cốt lõi tự sự']['Cốt lõi'] : null,
    'Bàn tay vàng': stat['Bàn tay vàng'] && stat['Bàn tay vàng']['Loại hình'] ? stat['Bàn tay vàng']['Loại hình'] : null,
    'Nhân vật chính cũ': elder ? heirElderNpc(p) : null,
  };
}
function heirSeed(draft) {
  const soul = draft['Gợi ý Thần Khí'];
  return {
    draft: {
      'Phần': draft['Phần'], 'Cốt lõi tự sự': draft['Cốt lõi tự sự'] || 'Không có cốt lõi', 'Bàn tay vàng': draft['Bàn tay vàng'] || 'Không có Bàn tay vàng', 'Lai lịch': 'Thổ dân',
      'Quyến thuộc': { 'Cách thức': 'Không', 'Chức vị': (draft['Quyến thuộc'] && draft['Quyến thuộc']['Chức vị nhân vật chính']) || '', 'Quyền vị nhân vật chính': (draft['Quyến thuộc'] && draft['Quyến thuộc']['Quyền vị nhân vật chính']) || null },
      'Huyết mạch': heirClone(draft['Gợi ý huyết mạch'] || []),
      ...(soul ? { 'Thần Khí': [{ 'Tên gọi': soul['Tên gọi'], 'Hình thái': soul['Hình thái'], 'Phẩm chất': soul['Phẩm chất'], 'Gia truyền': true }] } : {}),
      'Đổi đời': { 'Quyến thuộc': heirClone(draft['Quyến thuộc']), 'Phả hệ': heirClone(draft['Phả hệ']), 'Hưng suy đợt': draft['Hưng suy đợt'], 'Đời thứ': draft['Đời thứ'], 'Từ': draft['Từ'] },
    },
    info: { 'Phần': draft['Phần'], 'Hưng suy đợt': draft['Hưng suy đợt'], 'Tướng vị': draft['Tướng vị'], 'Quyến thuộc': draft['Quyến thuộc'] && draft['Quyến thuộc']['Tên gọi'], 'Đời thứ': draft['Đời thứ'], 'Từ': draft['Từ'], 'Hệ số pha loãng': draft['Hệ số pha loãng'] },
  };
}
function heirCrossOps(stat, draft, openPatch, openMessage) {
  const keep = (op) => !['/Cốt lõi tự sự', '/Bàn tay vàng'].includes(op.path);
  const ops = openPatch.filter(keep).map((op) => heirClone(op));
  const heroOp = ops.find((op) => op.path === '/Nhân vật chính');
  const sectOp = ops.find((op) => op.path === '/Quyến thuộc');
  const name = heroOp && heroOp.value && heroOp.value['Họ tên'];
  if (sectOp && sectOp.value && sectOp.value['Lịch sử truyền thừa']) {
    const rec = sectOp.value['Lịch sử truyền thừa']['Đổi đời'] || [];
    if (rec.length) rec[rec.length - 1]['Đến'] = name || '';
    const dOp = ops.find((op) => op.path === '/Thời không/Ngày giới ngoại');
    const dateK = dOp && sbcFull(dOp.value);
    if (isNum(dateK)) {
      const S = sectOp.value;
      const pOp = ops.find((op) => op.path === '/Thời không/Phần hiện tại');
      const targetPart = (pOp && pOp.value) || (typeof contentPart === 'function' && typeof ACT_INDEX !== 'undefined' ? contentPart(ACT_INDEX, dateK, draft['Phần']) : null) || draft['Phần'];
      const cpTo = sectCoinPart(S, dateK, targetPart);
      const v = vaultValue(S['Công khố']['Tiền'], sectCoinPart(S, partStart(draft['Phần']), draft['Phần']));
      S['Công khố']['Tiền'] = vaultAdd({}, cpTo, v) || normVault({}, cpTo);
      S['Thu chi'] = Object.assign({}, S['Thu chi'], { 'Lần quyết toán trước': fmtDate(monthStart(dateK)), 'Nợ phí': 0 });
      if (S['Biên niên'].length) S['Biên niên'][0]['Ngày tháng'] = dOp.value;
    }
  }
  ops.push({ op: 'replace', path: '/Hành trang', value: {} });
  if (draft['Nhân vật chính cũ'] && draft['Nhân vật chính cũ']['Họ tên']) {
    ops.push({ op: 'add', path: '/Nhân vật/' + draft['Nhân vật chính cũ']['Họ tên'].replace(/~/gu, '~0').replace(/\//gu, '~1'), value: heirClone(draft['Nhân vật chính cũ']) });
  }
  if (stat['Bàn tay vàng'] && stat['Bàn tay vàng']['Loại hình']) ops.push({ op: 'replace', path: '/Bàn tay vàng/Nhiệm vụ', value: [] });
  const head = heirMessage(stat, {
    'Chế độ': 'Xuyên phần', 'Lý do': draft['Lý do'], 'Từ': draft['Từ'], 'Đến': name || 'Truyền nhân',
    'Đời thứ': draft['Đời thứ'], 'Chức vị': sectOp && sectOp.value ? sectOp.value['Chức vị nhân vật chính'] : '',
    'Hồ sơ': true, 'Lão tổ': draft['Lão tổ'], 'Hưng suy đợt': draft['Hưng suy đợt'], 'Phần': draft['Phần'],
  });
  const body = String(openMessage || '')
    .replace(/<Hồ sơ mở đầu>/gu, '<Hồ sơ truyền nhân>').replace(/<\/Hồ sơ mở đầu>/gu, '</Hồ sơ truyền nhân>')
    .replace(/<Hồ sơ khai cuộc>/gu, '<Hồ sơ truyền nhân>').replace(/<\/Hồ sơ khai cuộc>/gu, '</Hồ sơ truyền nhân>')
    .replace(/<开局档案>/gu, '<Hồ sơ truyền nhân>').replace(/<\/开局档案>/gu, '</Hồ sơ truyền nhân>');
  return { ops, message: head + '\n' + body };
}
function heirMessage(stat, o) {
  const S = stat['Quyến thuộc'] || {};
  const cross = o['Chế độ'] === 'Xuyên phần';
  const L = ['<Đổi đời>'];
  L.push(`Phương thức｜${cross ? `Đổi đời xuyên phần (${(stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || ''} → ${o['Phần']})` : 'Đổi đời cùng phần'}｜Lý do: ${o['Lý do'] || 'Thoái vị'}`);
  L.push(`Quyến thuộc｜${S['Tên gọi']}｜Đời ${o['Đời thứ'] - 1} → Đời ${o['Đời thứ']}`);
  L.push(`Nhân vật chính cũ｜${o['Từ']}: ${o['Lão tổ'] ? 'Có thủ đoạn trường tồn, thoái vị làm Lão tổ và lưu lại Quyến thuộc dưới dạng NPC (chức vị môn nhân “Lão tổ”)' : 'Nhập vào Tổ phổ'}`);
  L.push(`Nhân vật chính mới｜${o['Đến']}${o['Chức vị'] ? ' (' + o['Chức vị'] + ')' : ''}${!cross && !o['Hồ sơ'] ? ': chưa có hồ sơ nhân vật chi tiết, mới có khung từ danh sách Môn nhân' : ''}`);
  L.push(`Hưng suy｜${cross ? o['Hưng suy đợt'] : (S['Hưng suy'] || '')}`);
  L.push(...heirRules(stat));
  L.push('');
  L.push(cross
    ? 'Hãy viết trước một khối <biên_niên> (Từ｜… Đến｜… Hưng suy｜điền đúng tên mốc hưng suy ở trên, 8–16 dòng dạng “Kỷ nguyên DxD năm YYYY｜Sự việc”), kể lại lịch sử Quyến thuộc suốt vạn năm qua; sau đó mới bắt đầu từ sự kiện khai cuộc trong <Hồ sơ truyền nhân>.'
    : 'Hãy viết trước một khối <biên_niên> (Từ｜… Đến｜… Hưng suy｜điền pha hưng suy hiện tại, 8–16 dòng), kể lại lịch sử chuyển giao thế hệ; nếu cần nhảy thời gian hãy đẩy Ngày giới ngoại trong lượt này; sau đó bắt đầu từ góc nhìn nhân vật chính mới.');
  if (!cross && !o['Hồ sơ']) L.push('Nếu Thần Khí, Ấn thức tỉnh, Thức kỹ, tu vi của nhân vật chính mới còn trống, hãy bổ sung theo dòng Môn nhân và Truyền thừa gia tộc (chỉ điền phần còn trống).');
  L.push('Từ khóa Khí vận cũ đi theo nhân vật chính cũ; Hảo cảm và Tình ý của nhân vật chính mới với các nhân vật trường tồn tính lại từ đầu, trưởng bối Quyến thuộc cho quan hệ ban đầu theo bối phận; tài sản riêng đã gộp vào Công khố, nhân vật chính mới nhận phần lệ hằng tháng.');
  L.push('</Đổi đời>');
  return L.join('\n');
}



const SB_PAGE = "/* Quyến thuộc & Huyết mạch DxD · Khối chính văn (chạy trên trang chính qua new W.Function) */\nconst SB_CAT = {\n  'Quyến thuộc lệnh': 'order', 'Nguyệt báo': 'month', 'Hoàn công': 'build', 'Đột phá': 'rise',\n  'Biến cố': 'woe', 'Thu đồ đệ': 'pupil', 'Thu đồ': 'pupil', 'Kiến văn hạ giới': 'far',\n  '宗门令': 'order', '月报': 'month', '完工': 'build', '突破': 'rise', '变故': 'woe', '收徒': 'pupil', '下界见闻': 'far',\n};\nconst SB_EVT = {\n  'Thức tỉnh': 'Tỉnh', 'Phản tổ': 'Tổ', 'Biến dị': 'Biến', 'Dung hợp': 'Hợp', 'Áp chế': 'Áp',\n  '觉醒': 'Tỉnh', '返祖': 'Tổ', '变异': 'Biến', '融合': 'Hợp', '压制': 'Áp',\n};\nconst SB_TIERS = ['Thái Sơ', 'Chí Tôn', 'Đế Hoàng', 'Chân Linh', 'Linh Huyết', 'Phàm Huyết'];\n\nfunction sbHead(inner, keys) {\n  const lines = String(inner || '').replace(/^\\s*\\n|\\n\\s*$/gu, '').split('\\n');\n  const meta = {};\n  const canon = new Map();\n  for (const k of keys) canon.set(k.toLowerCase(), k);\n  let i = 0;\n  for (; i < lines.length; i++) {\n    const m = /^\\s*([^｜|\\n]{1,16}?)\\s*[｜|]\\s*(.*)$/u.exec(lines[i]);\n    if (!m) break;\n    const hit = canon.get(m[1].trim().toLowerCase());\n    if (!hit) break;\n    meta[hit] = m[2].trim();\n  }\n  return { meta, rest: lines.slice(i) };\n}\nconst sbPlay = (kit) => { const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null; return t == null ? {} : { 'data-play': true, style: { '--dlp-t': '-' + t.toFixed(2) + 's' } }; };\nconst sbParas = (kit, lines) => lines.map((l) => l.trim()).filter(Boolean).map((l) => kit.h('p', null, kit.sub ? kit.sub(l) : l));\n\nfunction sbBloodOf(stat, name) {\n  if (!stat || !name) return null;\n  const pools = [stat['Nhân vật chính'] && stat['Nhân vật chính']['Huyết mạch']];\n  for (const p of Object.values(stat['Nhân vật'] || {})) pools.push(p && p['Huyết mạch']);\n  const foes = stat['Chiến đấu'] && stat['Chiến đấu']['Đối thủ'];\n  for (const p of Object.values(foes || {})) pools.push(p && p['Huyết mạch']);\n  for (const m of pools) if (m && typeof m === 'object' && m[name]) return m[name];\n  return null;\n}\nconst sbTier = (b) => (b && SB_TIERS.includes(b['Phẩm cấp']) ? b['Phẩm cấp'] : 'Phàm Huyết');\n\nfunction sbAffair(part, kit) {\n  const { meta, rest } = sbHead(part.inner, ['Loại', 'Hạng mục', 'Tiêu đề', '类别', '标题']);\n  const stat = kit.env && kit.env.stat, S = stat && stat['Quyến thuộc'];\n  const cat = meta['Loại'] || meta['Hạng mục'] || meta['类别'] || 'Tông vụ';\n  const title = meta['Tiêu đề'] || meta['标题'];\n  const key = SB_CAT[cat] || 'month';\n  return kit.h('section', Object.assign({ class: 'dlp dlp-sb-af', 'data-k': key, 'data-writing': part.closed ? null : true, 'aria-label': 'Tông vụ: ' + cat }, sbPlay(kit)),\n    kit.h('i', { class: 'dlp-sb-rod', 'aria-hidden': 'true' }),\n    kit.h('header', { class: 'dlp-sb-af-hd' },\n      kit.h('span', { class: 'dlp-sb-af-k', text: cat }),\n      S && S['Tên gọi'] ? kit.h('span', { class: 'dlp-sb-af-sect', text: S['Tên gọi'] }) : null,\n      stat && stat['Thời không'] && stat['Thời không']['Ngày giới ngoại'] ? kit.h('span', { class: 'dlp-sb-af-d', text: stat['Thời không']['Ngày giới ngoại'] }) : null),\n    title ? kit.h('h5', { class: 'dlp-sb-af-t', text: title }) : null,\n    kit.h('div', { class: 'dlp-sb-af-bd' }, sbParas(kit, rest)),\n    kit.h('i', { class: 'dlp-sb-rod b', 'aria-hidden': 'true' }));\n}\n\nfunction sbBlood(part, kit) {\n  const stat = kit.env && kit.env.stat, raw = String(part.inner || '').trim(), writing = part.closed ? null : true;\n  if (!raw.includes('\\n')) {\n    const cut = raw.search(/[｜|]/u);\n    const name = (cut < 0 ? raw : raw.slice(0, cut)).trim(), line = cut < 0 ? '' : raw.slice(cut + 1).trim();\n    const b = sbBloodOf(stat, name);\n    return kit.h('div', Object.assign({ class: 'dlp dlp-sb-bl', 'data-t': sbTier(b), 'data-writing': writing }, sbPlay(kit)),\n      kit.h('i', { class: 'dlp-sb-bl-v', 'aria-hidden': 'true' }),\n      kit.h('b', { text: name }),\n      b ? kit.h('small', { text: (b['Phẩm cấp'] || '') + (b['Nguồn vị'] ? ' · ' + b['Nguồn vị'] : '') }) : null,\n      line ? kit.h('span', null, kit.sub ? kit.sub(line) : line) : null);\n  }\n  const { meta, rest } = sbHead(raw, ['Huyết mạch', 'Sự kiện', '血脉', '事件']);\n  const name = meta['Huyết mạch'] || meta['血脉'] || 'Huyết mạch';\n  const evt = meta['Sự kiện'] || meta['事件'] || 'Thức tỉnh';\n  const b = sbBloodOf(stat, name);\n  const glyph = SB_EVT[evt] || 'Mạch';\n  const rings = kit.sv('svg', { class: 'dlp-sb-bb-rings', viewBox: '-50 -50 100 100', 'aria-hidden': 'true' },\n    [0, 1, 2].map((i) => kit.sv('circle', { r: 20 + i * 11, style: { '--i': String(i) } })));\n  return kit.h('section', Object.assign({ class: 'dlp dlp-sb-bb', 'data-t': sbTier(b), 'data-e': evt, 'data-writing': writing, 'aria-label': 'Huyết mạch ' + evt + ': ' + name }, sbPlay(kit)),\n    kit.h('div', { class: 'dlp-sb-bb-seal' }, rings, kit.h('b', { text: glyph })),\n    kit.h('div', { class: 'dlp-sb-bb-r' },\n      kit.h('header', null,\n        kit.h('span', { class: 'dlp-sb-bb-e', text: evt + ' huyết mạch' }),\n        kit.h('b', { class: 'dlp-sb-bb-n', text: name }),\n        b ? kit.h('small', { text: [b['Phẩm cấp'], b['Nguồn vị'], b['Nồng độ'] != null ? 'Nồng độ ' + b['Nồng độ'] : null, b['Tầng thức tỉnh'] != null ? 'Thức tỉnh ' + b['Tầng thức tỉnh'] + (b['Giới hạn thức tỉnh'] != null ? ' / ' + b['Giới hạn thức tỉnh'] : '') : null].filter(Boolean).join(' · ') }) : null),\n      kit.h('div', { class: 'dlp-sb-bb-bd' }, sbParas(kit, rest))));\n}\n\nfunction sbAnnals(part, kit) {\n  const { meta, rest } = sbHead(part.inner, ['Từ', 'Đến', 'Hưng suy', '自', '至', '兴衰']);\n  const stat = kit.env && kit.env.stat, S = stat && stat['Quyến thuộc'];\n  const rows = [], loose = [];\n  for (const l of rest) {\n    const m = /^\\s*([^｜|]{2,40}?)\\s*[｜|]\\s*(.+)$/u.exec(l);\n    if (m) rows.push([m[1].trim(), m[2].trim()]); else if (l.trim()) loose.push(l);\n  }\n  const from = meta['Từ'] || meta['自'], to = meta['Đến'] || meta['至'], phase = meta['Hưng suy'] || meta['兴衰'];\n  return kit.h('section', Object.assign({ class: 'dlp dlp-sb-an', 'data-writing': part.closed ? null : true, 'aria-label': 'Biên niên' }, sbPlay(kit)),\n    kit.h('header', { class: 'dlp-sb-an-hd' },\n      kit.h('span', { class: 'dlp-sb-an-k', text: 'BIÊN NIÊN' }),\n      kit.h('b', { text: (S && S['Tên gọi'] ? S['Tên gọi'] + ' · ' : '') + (phase || 'Quyến thuộc sử') }),\n      from || to ? kit.h('small', { text: (from || '?') + ' — ' + (to || '?') }) : null),\n    kit.h('ol', { class: 'dlp-sb-an-ol' }, rows.map(([y, t], i) => kit.h('li', { style: { '--i': String(i) } }, kit.h('time', { text: y }), kit.h('span', null, kit.sub ? kit.sub(t) : t)))),\n    loose.length ? kit.h('div', { class: 'dlp-sb-an-x' }, sbParas(kit, loose)) : null);\n}\n\nconst SB_CSS = `\n[data-dlp-theme] .dlp-sb-af{--k:var(--dlp-gold,#B89352);position:relative;padding:.9em 1.15em .85em;background:linear-gradient(180deg,color-mix(in srgb,var(--k) 9%,var(--dlp-bg,#F9F5EB)),var(--dlp-bg,#F9F5EB));border:1px solid color-mix(in srgb,var(--k) 38%,transparent);border-radius:4px}\n[data-dlp-theme=\"minimal\"] .dlp-sb-af{border-radius:2px;background:#FAF9F5;border-color:rgba(24,24,24,.22)}\n[data-dlp-theme=\"prism\"] .dlp-sb-af{background:linear-gradient(180deg,color-mix(in srgb,var(--k) 10%,#121826),#0E131F);border-color:color-mix(in srgb,var(--k) 42%,transparent)}\n[data-dlp-theme] .dlp-sb-af[data-k=\"order\"]{--k:var(--dlp-gold,#B89352)}\n[data-dlp-theme] .dlp-sb-af[data-k=\"month\"]{--k:#5E7287}\n[data-dlp-theme] .dlp-sb-af[data-k=\"build\"]{--k:#2F855A}\n[data-dlp-theme] .dlp-sb-af[data-k=\"rise\"]{--k:var(--dlp-acc,#C66E4B)}\n[data-dlp-theme] .dlp-sb-af[data-k=\"woe\"]{--k:#C03842}\n[data-dlp-theme] .dlp-sb-af[data-k=\"pupil\"]{--k:#336CA8}\n[data-dlp-theme] .dlp-sb-af[data-k=\"far\"]{--k:#7256B8}\n[data-dlp-theme=\"prism\"] .dlp-sb-af[data-k=\"month\"]{--k:#8FA3B8}\n[data-dlp-theme=\"prism\"] .dlp-sb-af[data-k=\"build\"]{--k:#6DBE8A}\n[data-dlp-theme=\"prism\"] .dlp-sb-af[data-k=\"woe\"]{--k:#F0737C}\n[data-dlp-theme=\"prism\"] .dlp-sb-af[data-k=\"pupil\"]{--k:#75B2F0}\n[data-dlp-theme=\"prism\"] .dlp-sb-af[data-k=\"far\"]{--k:#B598F2}\n[data-dlp-theme] .dlp-sb-rod{position:absolute;left:-3px;right:-3px;top:-2px;height:3px;border-radius:2px;background:linear-gradient(90deg,color-mix(in srgb,var(--k) 60%,transparent),var(--k),color-mix(in srgb,var(--k) 60%,transparent))}\n[data-dlp-theme] .dlp-sb-rod.b{top:auto;bottom:-2px}\n[data-dlp-theme] .dlp-sb-af-hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:.35em .8em;font-size:.82em;color:var(--dlp-ink2,var(--dlp-ink))}\n[data-dlp-theme] .dlp-sb-af-k{padding:.05em .55em;border:1px solid var(--k);color:var(--k);border-radius:2px;letter-spacing:.08em}\n[data-dlp-theme] .dlp-sb-af-sect{font-family:var(--dlp-serif);color:var(--dlp-ink)}\n[data-dlp-theme] .dlp-sb-af-d{margin-left:auto;font-family:var(--dlp-mono);opacity:.72}\n[data-dlp-theme] .dlp-sb-af-t{margin:.45em 0 .25em;font:600 1.06em/1.4 var(--dlp-serif);color:var(--dlp-ink);letter-spacing:.03em}\n[data-dlp-theme] .dlp-sb-af-bd p{margin:.3em 0 0;line-height:1.8;color:var(--dlp-ink)}\n[data-dlp-theme] .dlp-sb-bl{--bc:#5E6672;display:flex;flex-wrap:wrap;align-items:baseline;gap:.25em .7em;padding:.4em .9em .4em .85em;line-height:1.8;border-left:2px solid var(--bc);background:linear-gradient(90deg,color-mix(in srgb,var(--bc) 12%,transparent),transparent 78%);position:relative;overflow:hidden}\n[data-dlp-theme] .dlp-sb-bl>b{color:var(--bc);font-family:var(--dlp-serif);letter-spacing:.04em}\n[data-dlp-theme] .dlp-sb-bl>small{font-size:.78em;color:var(--dlp-ink2,var(--dlp-ink));opacity:.8}\n[data-dlp-theme] .dlp-sb-bl>span{color:var(--dlp-ink)}\n[data-dlp-theme] .dlp-sb-bl-v{position:absolute;inset:0 auto 0 0;width:40%;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--bc) 28%,transparent),transparent);opacity:0;pointer-events:none}\n[data-dlp-theme] [data-t=\"Thái Sơ\"]{--bc:#8A6216;--bc2:#6852B8}\n[data-dlp-theme] [data-t=\"Chí Tôn\"]{--bc:#9A6C10;--bc2:#7C5208}\n[data-dlp-theme] [data-t=\"Đế Hoàng\"]{--bc:#B82A36;--bc2:#7C1520}\n[data-dlp-theme] [data-t=\"Chân Linh\"]{--bc:#6640A8;--bc2:#4A2A8C}\n[data-dlp-theme] [data-t=\"Linh Huyết\"]{--bc:#1E659E;--bc2:#174B7A}\n[data-dlp-theme] [data-t=\"Phàm Huyết\"]{--bc:#5A626E;--bc2:#3F4650}\n[data-dlp-theme=\"prism\"] [data-t=\"Thái Sơ\"]{--bc:#F4E7B0;--bc2:#8C7BFF}\n[data-dlp-theme=\"prism\"] [data-t=\"Chí Tôn\"]{--bc:#F0C75E;--bc2:#9A6E12}\n[data-dlp-theme=\"prism\"] [data-t=\"Đế Hoàng\"]{--bc:#EE6670;--bc2:#7C1520}\n[data-dlp-theme=\"prism\"] [data-t=\"Chân Linh\"]{--bc:#B490F5;--bc2:#4A2A8C}\n[data-dlp-theme=\"prism\"] [data-t=\"Linh Huyết\"]{--bc:#6ABBF2;--bc2:#174B7A}\n[data-dlp-theme=\"prism\"] [data-t=\"Phàm Huyết\"]{--bc:#98A0AC;--bc2:#4B525C}\n[data-dlp-theme] .dlp-sb-bb{display:grid;grid-template-columns:auto 1fr;gap:.9em;align-items:start;padding:1em 1.1em;border:1px solid color-mix(in srgb,var(--bc) 42%,transparent);border-radius:4px;background:radial-gradient(120% 140% at 0 0,color-mix(in srgb,var(--bc) 12%,transparent),transparent 62%),var(--dlp-bg,#F9F5EB);overflow:hidden}\n[data-dlp-theme=\"prism\"] .dlp-sb-bb{background:radial-gradient(120% 140% at 0 0,color-mix(in srgb,var(--bc2) 34%,transparent),transparent 60%),#111623}\n[data-dlp-theme] .dlp-sb-bb-seal{position:relative;width:3.6em;height:3.6em;display:grid;place-items:center}\n[data-dlp-theme] .dlp-sb-bb-seal b{position:relative;font:700 1.05em/1 var(--dlp-serif);color:var(--bc)}\n[data-dlp-theme=\"prism\"] .dlp-sb-bb-seal b{text-shadow:0 0 .5em color-mix(in srgb,var(--bc) 60%,transparent)}\n[data-dlp-theme] .dlp-sb-bb-rings{position:absolute;inset:-.4em;width:calc(100% + .8em);height:calc(100% + .8em);overflow:visible}\n[data-dlp-theme] .dlp-sb-bb-rings circle{fill:none;stroke:var(--bc);stroke-width:1.15;opacity:calc(.58 - var(--i) * .16)}\n[data-dlp-theme] .dlp-sb-bb[data-t=\"Thái Sơ\"] .dlp-sb-bb-seal b{background:linear-gradient(90deg,#c94a4a,#b88318,#2a8a56,#2b7ab8,#6d4cc4,#b84592);-webkit-background-clip:text;background-clip:text;color:transparent}\n[data-dlp-theme=\"prism\"] .dlp-sb-bb[data-t=\"Thái Sơ\"] .dlp-sb-bb-seal b{background:linear-gradient(90deg,#ff6b6b,#ffd166,#7bf1a8,#5ec8ff,#a78bfa,#ff7ad9);-webkit-background-clip:text;background-clip:text;color:transparent}\n[data-dlp-theme] .dlp-sb-bb-r header{display:flex;flex-wrap:wrap;align-items:baseline;gap:.2em .7em}\n[data-dlp-theme] .dlp-sb-bb-e{font-size:.8em;letter-spacing:.08em;color:var(--bc)}\n[data-dlp-theme] .dlp-sb-bb-n{font:600 1.12em/1.3 var(--dlp-serif);color:var(--dlp-ink);letter-spacing:.03em}\n[data-dlp-theme] .dlp-sb-bb-r small{width:100%;font-size:.76em;color:var(--dlp-ink2,var(--dlp-ink));opacity:.78;font-family:var(--dlp-mono)}\n[data-dlp-theme] .dlp-sb-bb-bd p{margin:.35em 0 0;line-height:1.8;color:var(--dlp-ink)}\n[data-dlp-theme] .dlp-sb-an{padding:1em 1.15em 1.1em;border:1px solid var(--dlp-line,rgba(184,151,98,.34));border-radius:4px;background:linear-gradient(180deg,color-mix(in srgb,var(--dlp-gold,#B89352) 7%,var(--dlp-bg,#F9F5EB)),var(--dlp-bg,#F9F5EB))}\n[data-dlp-theme=\"minimal\"] .dlp-sb-an{background:#FAF9F5;border-radius:2px}\n[data-dlp-theme=\"prism\"] .dlp-sb-an{background:linear-gradient(180deg,color-mix(in srgb,var(--dlp-gold,#E5C272) 7%,#111623),#0E131F)}\n[data-dlp-theme] .dlp-sb-an-hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:.25em .8em;padding-bottom:.55em;margin-bottom:.6em;border-bottom:1px solid var(--dlp-line2,var(--dlp-line))}\n[data-dlp-theme] .dlp-sb-an-k{font-size:.78em;letter-spacing:.2em;color:var(--dlp-gold,#B89352)}\n[data-dlp-theme] .dlp-sb-an-hd b{font:600 1.1em/1.3 var(--dlp-serif);color:var(--dlp-ink);letter-spacing:.04em}\n[data-dlp-theme] .dlp-sb-an-hd small{margin-left:auto;font-family:var(--dlp-mono);font-size:.78em;color:var(--dlp-ink2,var(--dlp-ink));opacity:.78}\n[data-dlp-theme] .dlp-sb-an-ol{list-style:none;margin:0;padding:0 0 0 1.1em;position:relative}\n[data-dlp-theme] .dlp-sb-an-ol::before{content:\"\";position:absolute;left:.3em;top:.4em;bottom:.4em;width:1px;background:linear-gradient(180deg,var(--dlp-gold,#B89352),color-mix(in srgb,var(--dlp-gold,#B89352) 20%,transparent))}\n[data-dlp-theme] .dlp-sb-an-ol li{position:relative;display:grid;grid-template-columns:minmax(6.5em,auto) 1fr;gap:.2em .9em;padding:.28em 0;line-height:1.7}\n[data-dlp-theme] .dlp-sb-an-ol li::before{content:\"\";position:absolute;left:-1.02em;top:.78em;width:7px;height:7px;border-radius:50%;background:var(--dlp-bg,#F9F5EB);border:1px solid var(--dlp-gold,#B89352)}\n[data-dlp-theme] .dlp-sb-an-ol time{font-family:var(--dlp-mono);font-size:.84em;color:var(--dlp-gold,#B89352);white-space:nowrap}\n[data-dlp-theme] .dlp-sb-an-ol span{color:var(--dlp-ink)}\n[data-dlp-theme] .dlp-sb-an-x p{margin:.5em 0 0;line-height:1.8;color:var(--dlp-ink)}\n@media (max-width:520px){[data-dlp-theme] .dlp-sb-an-ol li{grid-template-columns:1fr;gap:0}[data-dlp-theme] .dlp-sb-bb{grid-template-columns:1fr}[data-dlp-theme] .dlp-sb-af-d,[data-dlp-theme] .dlp-sb-an-hd small{margin-left:0}}\n[data-dlp-motion=\"full\"] .dlp-sb-af[data-play]{animation:dlp-sb-unroll .7s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-motion=\"full\"] .dlp-sb-bl[data-play] .dlp-sb-bl-v{animation:dlp-sb-vein 1.4s ease-out both;animation-delay:calc(var(--dlp-t,0s) + .1s)}\n[data-dlp-motion=\"full\"] .dlp-sb-bb[data-play]{animation:dlp-sb-rise .55s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-motion=\"full\"] .dlp-sb-bb[data-play] .dlp-sb-bb-rings circle{transform-origin:0 0;animation:dlp-sb-pulse 1.6s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .2s + var(--i) * .18s)}\n[data-dlp-motion=\"full\"] .dlp-sb-bb[data-play] .dlp-sb-bb-seal b{animation:dlp-pop .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .15s)}\n[data-dlp-motion=\"full\"] .dlp-sb-bb[data-t=\"Thái Sơ\"] .dlp-sb-bb-seal b{animation:dlp-rb-hue 6s linear infinite}\n[data-dlp-motion=\"full\"] .dlp-sb-an[data-play] .dlp-sb-an-ol li{animation:dlp-in .45s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--dlp-t,0s) + .15s + var(--i) * .07s)}\n[data-dlp-motion]:not([data-dlp-motion=\"full\"]) .dlp-sb-bl-v{display:none}\n.mes[data-dl-offscreen=\"1\"] .dlp-sb-bb[data-t=\"Thái Sơ\"] .dlp-sb-bb-seal b{animation-play-state:paused!important}\n@keyframes dlp-sb-unroll{from{opacity:0;clip-path:inset(0 0 100% 0)}to{opacity:1;clip-path:inset(0 0 0 0)}}\n@keyframes dlp-sb-vein{0%{opacity:0;transform:translateX(-100%)}30%{opacity:1}100%{opacity:0;transform:translateX(260%)}}\n@keyframes dlp-sb-rise{from{opacity:0;transform:translateY(8px) scale(.985)}}\n@keyframes dlp-sb-pulse{0%{opacity:0;transform:scale(.3)}60%{opacity:.85}100%{transform:none}}\n@media (prefers-reduced-motion:reduce){.dlp-sb-af,.dlp-sb-bb,.dlp-sb-bb *,.dlp-sb-an li,.dlp-sb-bl-v{animation:none!important}}\n`;\n\nreturn {\n  css: SB_CSS,\n  blocks: {\n    tông_vụ: { render: sbAffair },\n    'Tông vụ': { render: sbAffair },\n    huyết_mạch: { render: sbBlood },\n    'Huyết mạch': { render: sbBlood },\n    biên_niên: { render: sbAnnals },\n    'Biên niên': { render: sbAnnals },\n    宗务: { render: sbAffair },\n    血脉: { render: sbBlood },\n    编年: { render: sbAnnals },\n  },\n};\n";
const NAME = 'DxD Quyến Thuộc Huyết Mạch';
const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) {} return window; })();
const D = W.document;
try { W.__DL_SB_LOADED__ = true; } catch (_) {}
const GLOBAL = '__DL_SB__';
const ACH_KEY = 'Thành tựu DxD';
const ACH_LOCAL = 'dl-ach-book';
const OPENING_KEY = 'Mở đầu DxD';
const EVENTS = {
  CHAT_CHANGED: 'chat_id_changed', MESSAGE_RECEIVED: 'message_received', MESSAGE_SWIPED: 'message_swiped', MESSAGE_DELETED: 'message_deleted',
};
const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
const sleep = (ms) => new Promise((r) => W.setTimeout(r, ms));

const stops = [];
function listen(name, fn) {
  if (!name) return;
  try {
    const r = eventOn(name, fn);
    stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
  } catch (e) { console.warn('[' + NAME + '] Lắng nghe ' + name + ' thất bại', e); }
}
const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);
function notify(text, level = 'info') {
  (level === 'error' ? console.error : level === 'warning' ? console.warn : console.info)('[' + NAME + ']', text);
  try { W.toastr && W.toastr[level] && W.toastr[level](text, NAME, { timeOut: level === 'error' ? 10000 : 4000 }); } catch (_) {}
}

const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
const chat = () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; };
const chatId = () => { const c = ctx(); try { return String((c && (c.getCurrentChatId ? c.getCurrentChatId() : c.chatId)) || ''); } catch (_) { return ''; } };
const mvu = () => window.Mvu || W.Mvu || null;
function latestAiFloor() {
  const list = chat();
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const m = list[i];
    if (!m || m.is_user || m.is_system) continue;
    try {
      const M = mvu();
      const v = M && typeof M.getMvuData === 'function' ? M.getMvuData({ type: 'message', message_id: i }) : getVariables({ type: 'message', message_id: i });
      if (v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length) return { floor: i, data: v, stat: v.stat_data };
    } catch (_) {}
  }
  return null;
}
function disabledReason() {
  try { if (W.DLStatusBar && W.DLStatusBar.state && W.DLStatusBar.state.floor != null) return 'Đang xem ảnh chụp lịch sử, hãy quay về tầng mới nhất rồi thao tác'; } catch (_) {}
  if (D && D.body && D.body.dataset && D.body.dataset.generating === 'true') return 'AI đang tạo nội dung, vui lòng đợi xong lượt này';
  if (D && D.documentElement && D.documentElement.hasAttribute('data-dlc-ended')) return 'Ván này đã kết thúc, không thể thao tác tiếp';
  return '';
}
async function writeFloor(floor, data) {
  const M = mvu();
  if (M && typeof M.replaceMvuData === 'function') { await M.replaceMvuData(data, { type: 'message', message_id: floor }); return; }
  if (typeof replaceVariables === 'function') { await replaceVariables(data, { type: 'message', message_id: floor }); return; }
  throw new Error('Không tìm thấy Mvu.replaceMvuData hoặc replaceVariables');
}
function syncBar() {
  try { if (W.__DL_BAR__ && typeof W.__DL_BAR__.refresh === 'function') W.__DL_BAR__.refresh(0); } catch (_) {}
}
const sendField = () => { const t = D.getElementById('send_textarea'), b = D.getElementById('send_but'); return t && b ? { t, b } : null; };
async function sendText(text, mark, timeout = 15000) {
  const f = sendField();
  if (!f) return -1;
  f.t.value = text;
  f.t.dispatchEvent(new W.Event('input', { bubbles: true }));
  const from = chat().length;
  f.b.click();
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const c = chat();
    for (let i = c.length - 1; i >= from; i -= 1) if (c[i] && c[i].is_user && String(c[i].mes || '').includes(mark)) return i;
    await sleep(200);
  }
  return -1;
}

// ───────── Quyến thuộc lệnh ─────────
let writing = false;
async function order(o) {
  const why = disabledReason();
  if (why) { notify(why, 'warning'); return { ok: false, why }; }
  if (writing) return { ok: false, why: 'Thao tác trước vẫn đang ghi dữ liệu' };
  const hit = latestAiFloor();
  if (!hit || !hit.stat['Quyến thuộc'] || !hit.stat['Quyến thuộc']['Tên gọi']) { notify('Tầng AI mới nhất chưa có Quyến thuộc.', 'warning'); return { ok: false, why: 'Chưa có Quyến thuộc' }; }
  writing = true;
  try {
    const next = clone(hit.data), S = next.stat_data['Quyến thuộc'];
    const part = next.stat_data['Thời không'] && next.stat_data['Thời không']['Phần hiện tại'];
    const cap = part === 'DxD Sau' ? SECT_LIMIT['Chờ xa'] : SECT_LIMIT['Chờ xử lý'];
    S['Quyến thuộc lệnh'] = Array.isArray(S['Quyến thuộc lệnh']) ? S['Quyến thuộc lệnh'] : [];
    if (S['Quyến thuộc lệnh'].filter((x) => x && x['Trạng thái'] === 'Chờ xử lý').length >= cap) {
      notify('Quyến thuộc lệnh chờ xử lý đã đạt tối đa ' + cap + ' mục.', 'warning');
      return { ok: false, why: 'Đã đầy lệnh chờ' };
    }
    const cut = (v, n) => [...String(v == null ? '' : v).trim()].slice(0, n).join('');
    const cmd = (o && (o['Lệnh'] || o.令)) || 'Khác';
    const obj = cut(o && (o['Đối tượng'] || o.对象), 80);
    const desc = cut(o && (o['Giải thích'] || o.说明), 240);
    S['Quyến thuộc lệnh'].push({
      'Lệnh': ORDER_KINDS.includes(cmd) ? cmd : 'Khác',
      'Đối tượng': obj,
      'Giải thích': desc,
      'Hạ lệnh': (next.stat_data['Thời không'] && next.stat_data['Thời không']['Ngày giới ngoại']) || '',
      'Trạng thái': 'Chờ xử lý',
      'Kết quả': '',
    });
    await writeFloor(hit.floor, next);
    syncBar();
    notify('Đã ghi Quyến thuộc lệnh: ' + cmd + (obj ? ' · ' + obj : '') + '. Sẽ kết toán ở lượt sau.');
    return { ok: true };
  } catch (e) {
    notify('Không ghi được Quyến thuộc lệnh: ' + ((e && e.message) || e), 'error');
    return { ok: false, why: String((e && e.message) || e) };
  } finally { writing = false; }
}

// ───────── Đổi đời ─────────
async function applyHeirOps(hit, ops) {
  const M = mvu();
  if (!M || typeof M.parseMessage !== 'function') throw new Error('MVU chưa có parseMessage: vui lòng cập nhật MVU lên bản mới nhất.');
  const text = '<UpdateVariable>\n<JSONPatch>\n' + JSON.stringify(ops) + '\n</JSONPatch>\n</UpdateVariable>';
  W.__DL_SB_HEIR_PASS__ = { at: Date.now() };
  let next;
  try { next = await M.parseMessage(text, clone(hit.data)); } finally { try { delete W.__DL_SB_HEIR_PASS__; } catch (_) {} }
  if (!next || !next.stat_data) throw new Error('MVU không xử lý được bản vá đổi đời.');
  await writeFloor(hit.floor, next);
  return next;
}
async function heirSame({ heir, reason }) {
  const why = disabledReason();
  if (why) return { ok: false, why };
  const f = sendField();
  if (!f) return { ok: false, why: 'Không tìm thấy ô nhập liệu và nút gửi của SillyTavern' };
  if (f.t.value.trim()) return { ok: false, why: 'Ô nhập liệu còn chữ chưa gửi: hãy xóa trống trước khi xác nhận đổi đời' };
  const hit = latestAiFloor();
  if (!hit) return { ok: false, why: 'Tầng AI mới nhất chưa có biến số' };
  const r = heirSamePart(hit.stat, heir, reason);
  if (r.error) return { ok: false, why: r.error };
  const before = clone(hit.data);
  writing = true;
  try {
    const next = await applyHeirOps(hit, r.ops);
    if (!next.stat_data['Nhân vật chính'] || next.stat_data['Nhân vật chính']['Họ tên'] !== heir) throw new Error('Nhân vật chính sau khi ghi không khớp truyền nhân');
    await achRebase(next.stat_data);
  } catch (e) {
    try { await writeFloor(hit.floor, before); } catch (_) {}
    return { ok: false, why: 'Đổi đời thất bại: ' + ((e && e.message) || e) + ' (đã hoàn tác)' };
  } finally { writing = false; }
  syncBar();
  const sent = await sendText(r.message, '<Đổi đời>');
  return sent < 0 ? { ok: true, note: 'Biến số đã ghi xong, tin nhắn <Đổi đời> đang nằm trong ô nhập: kiểm tra lại rồi gửi thủ công.' } : { ok: true };
}
async function heirCross({ fate, rerolled, reason }) {
  const why = disabledReason();
  if (why) return { ok: false, why };
  const hit = latestAiFloor();
  if (!hit) return { ok: false, why: 'Tầng AI mới nhất chưa có biến số' };
  const stat = clone(hit.stat);
  if (rerolled && stat['Quyến thuộc']) stat['Quyến thuộc']['Nội tình'] = Math.floor((stat['Quyến thuộc']['Nội tình'] || 0) / 2);
  const draft = heirCrossDraft(stat, fate, reason);
  if (draft.error) return { ok: false, why: draft.error };
  const op = W.__DL_OPENING__;
  if (!op || typeof op.openHeir !== 'function') return { ok: false, why: 'Không tìm thấy script Khai cuộc DxD (cần để tạo truyền nhân xuyên phần): hãy bật script Khai cuộc.' };
  const seed = heirSeed(draft);
  const opened = op.openHeir({ draft: seed.draft, info: seed.info, commit: (payload, progress) => heirCrossCommit(draft, payload, progress) });
  return opened ? { ok: true, note: 'Đã mở trang tạo truyền nhân: Phần, Cốt lõi tự sự và Bàn tay vàng giữ nguyên; Quyến thuộc đã chiết toán theo mốc hưng suy.' } : { ok: false, why: 'Không mở được trình hướng dẫn Khai cuộc' };
}
async function heirCrossCommit(draft, payload, progress) {
  const why = disabledReason();
  if (why) return { ok: false, error: why };
  const f = sendField();
  if (!f) return { ok: false, error: 'Không tìm thấy ô nhập liệu và nút gửi của SillyTavern' };
  if (f.t.value.trim()) return { ok: false, error: 'Ô nhập liệu còn chữ chưa gửi: hãy xóa trống trước khi xác nhận' };
  const hit = latestAiFloor();
  if (!hit) return { ok: false, error: 'Tầng AI mới nhất chưa có biến số' };
  const before = clone(hit.data);
  const r = heirCrossOps(hit.stat, draft, payload.patch || [], payload.message || '');
  writing = true;
  try {
    progress && progress('Đang ghi biến số đổi đời…');
    const next = await applyHeirOps(hit, r.ops);
    const want = (r.ops.find((o) => o.path === '/Nhân vật chính') || {}).value || {};
    if (!next.stat_data['Nhân vật chính'] || next.stat_data['Nhân vật chính']['Họ tên'] !== want['Họ tên']) throw new Error('Nhân vật chính sau khi ghi không khớp truyền nhân');
    if (!next.stat_data['Thời không'] || next.stat_data['Thời không']['Phần hiện tại'] !== (((r.ops.find((o) => o.path === '/Thời không/Phần hiện tại') || {}).value) || draft['Phần'])) throw new Error('Phần hiện tại sau khi ghi không khớp');
    await achRebase(next.stat_data);
  } catch (e) {
    try { await writeFloor(hit.floor, before); } catch (_) {}
    return { ok: false, error: 'Đổi đời thất bại: ' + ((e && e.message) || e) + '. Đã hoàn tác.' };
  } finally { writing = false; }
  syncBar();
  progress && progress('Đang gửi tin nhắn đổi đời…');
  const sent = await sendText(r.message, '<Đổi đời>');
  return { ok: true, note: sent < 0 ? 'Biến số đã ghi xong, tin nhắn <Đổi đời> đang ở ô nhập: kiểm tra và gửi thủ công.' : 'Đổi đời hoàn tất: biến số đã ghi và tin nhắn đã gửi. Đóng bảng này để xem AI viết Biên niên Quyến thuộc.' };
}

// ───────── Thành tựu ─────────
const ACH = { 'Đồ giám': {}, 'Ván này': { 'Mở khóa': {}, 'Mốc nền': [] } };
function readChatAch() {
  try {
    const v = getVariables({ type: 'chat' });
    const r = v && (v[ACH_KEY] || v['斗罗成就']);
    return r && typeof r === 'object' ? r : null;
  } catch (_) { return null; }
}
function readBook() {
  let g = null, l = null;
  try {
    const v = getVariables({ type: 'global' });
    const raw = v && (v[ACH_KEY] || v['斗罗成就']);
    g = raw && (raw['Đồ giám'] || raw.图鉴);
  } catch (_) { g = null; }
  try {
    const t = W.localStorage && W.localStorage.getItem(ACH_LOCAL);
    const p = t ? JSON.parse(t) : null;
    l = p && (p['Đồ giám'] || p.图鉴);
  } catch (_) { l = null; }
  const out = Object.assign({}, l || {});
  for (const [k, v] of Object.entries(g || {})) if (!out[k] || (v && (v['Số lần'] || v.次数 || 1) >= (out[k]['Số lần'] || out[k].次数 || 1))) out[k] = v;
  return out;
}
async function saveChatAch(rec) {
  await updateVariablesWith((vars) => { vars[ACH_KEY] = rec; return vars; }, { type: 'chat' });
}
async function saveBook(book) {
  try { if (W.localStorage) W.localStorage.setItem(ACH_LOCAL, JSON.stringify({ 'Phiên bản': 1, 'Đồ giám': book })); } catch (_) {}
  await updateVariablesWith((vars) => { vars[ACH_KEY] = { 'Phiên bản': 1, 'Đồ giám': book }; return vars; }, { type: 'global' });
}
function openingStamp() {
  try {
    const v = getVariables({ type: 'chat' });
    const r = v && (v[OPENING_KEY] || v['斗罗开局']);
    return r && (r['Thời gian'] || r.时间) ? String(r['Thời gian'] || r.时间) : null;
  } catch (_) { return null; }
}
function loadAch() {
  const rec = readChatAch();
  ACH['Đồ giám'] = readBook();
  const unlocked = rec && (rec['Mở khóa'] || rec.解锁);
  const base = rec && (rec['Mốc nền'] || rec.基线);
  const runId = rec && (rec['Ván'] || rec.局);
  ACH['Ván này'] = unlocked ? { 'Mở khóa': unlocked, 'Mốc nền': Array.isArray(base) ? base : [], 'Ván': runId || null } : { 'Mở khóa': {}, 'Mốc nền': [], 'Ván': null };
  W.DL_SB_ACH = ACH;
}
async function achRebase(stat, fresh) {
  const list = SBC_ACH['Thành tựu'];
  const base = achBaseline(list, stat).filter((n) => fresh || !ACH['Ván này']['Mở khóa'][n]);
  ACH['Ván này'] = fresh
    ? { 'Mở khóa': {}, 'Mốc nền': base, 'Ván': openingStamp() }
    : { 'Mở khóa': ACH['Ván này']['Mở khóa'], 'Mốc nền': base, 'Ván': ACH['Ván này']['Ván'] || openingStamp() };
  await saveChatAch(ACH['Ván này']);
}
let achBusy = Promise.resolve();
function onUpdated(vars, before) {
  achBusy = achBusy.then(() => judge(vars, before)).catch((e) => console.warn('[' + NAME + '] Lỗi xét thành tựu', e));
}
async function judge(vars, before) {
  const cur = vars && vars.stat_data;
  if (!cur || !cur['Nhân vật chính'] || !String(cur['Nhân vật chính']['Họ tên'] || '').trim() || /^\{\{user\}\}$/u.test(cur['Nhân vật chính']['Họ tên'])) return;
  const prev = before && before.stat_data;
  const stamp = openingStamp();
  const rec = readChatAch();
  const recUnlock = rec && (rec['Mở khóa'] || rec.解锁);
  const recRun = rec && (rec['Ván'] || rec.局);
  if (!rec || !recUnlock || (stamp && recRun && recRun !== stamp)) { loadAch(); await achRebase(cur, true); return; }
  if (rec !== null) ACH['Ván này'] = { 'Mở khóa': recUnlock, 'Mốc nền': Array.isArray(rec['Mốc nền'] || rec.基线) ? (rec['Mốc nền'] || rec.基线) : [], 'Ván': recRun || stamp };
  const sg = (() => {
    try {
      const st = W.__DL_SETTLED_GUIDE__;
      if (st && st.guide && typeof st.at === 'number' && Date.now() - st.at < 20000) return st.guide;
    } catch (_) { /* ignore */ }
    return null;
  })();
  const got = achScan(SBC_ACH['Thành tựu'], cur, prev, ACH['Ván này']['Mở khóa'], ACH['Ván này']['Mốc nền'], sg);
  if (!got.length) return;
  const floor = Math.max(0, chat().length - 1);
  const date = (cur['Thời không'] && cur['Thời không']['Ngày giới ngoại']) || '';
  const who = cur['Nhân vật chính']['Họ tên'];
  const book = readBook();
  const sect = cur['Quyến thuộc'] && cur['Quyến thuộc']['Tên gọi'];
  const now = new Date();
  const stampNow = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  let chatName = '';
  try { const c = ctx(); chatName = String((c && (c.getCurrentChatId ? c.getCurrentChatId() : c.chatId)) || '').slice(0, 40); } catch (_) { chatName = ''; }
  for (const n of got) {
    ACH['Ván này']['Mở khóa'][n] = { 'Tầng': floor, 'Ngày giới ngoại': date, 'Nhân vật chính': who };
    const g = book[n];
    book[n] = g ? Object.assign({}, g, { 'Số lần': (g['Số lần'] || g.次数 || 1) + 1 }) : { 'Lần đầu': stampNow, 'Số lần': 1, 'Nhân vật chính': who, 'Ván': sect || chatName || 'Ván này' };
  }
  ACH['Đồ giám'] = book;
  W.DL_SB_ACH = ACH;
  await saveChatAch(ACH['Ván này']);
  try { await saveBook(book); } catch (e) { console.warn('[' + NAME + '] Không lưu được Đồ giám vào biến toàn cục (đã lưu localStorage)', e); }
  for (const [i, n] of got.entries()) W.setTimeout(() => { try { if (W.DLSB && typeof W.DLSB.toastAch === 'function') W.DLSB.toastAch(n); } catch (_) {} }, 400 + i * 900);
  syncBar();
}

// ───────── Khối chính văn & Giao diện máy chủ ─────────
let mounted = null;
function registry(key) {
  const m = W[key];
  if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
  return (W[key] = new W.Map());
}
const changed = () => { try { W.dispatchEvent(new W.Event('dl-ext-changed')); } catch (_) {} };
function mount() {
  const spec = new W.Function(SB_PAGE)() || {};
  const style = D.createElement('style');
  style.id = 'dl-sb-prose-style';
  style.textContent = spec.css || '';
  const old = D.getElementById(style.id);
  if (old) old.remove();
  D.head.appendChild(style);
  const blocks = registry('__DL_PROSE_BLOCKS__');
  const tags = [];
  for (const [tag, r] of Object.entries(spec.blocks || {})) { blocks.set(tag, r); tags.push([tag, r]); }
  const host = {
    order,
    nextPart: (part) => heirNextPart(part),
    heirBlocked: (st) => heirBlocked(st),
    heirWeights: (st) => heirWeights(st),
    heirRoll: (w) => rollFate(w),
    async heirCommit(o) {
      const mode = o && (o.mode || '');
      const isCross = mode === 'Xuyên phần' || mode === '跨部';
      const r = isCross ? await heirCross({ fate: o.fate, rerolled: !!o.rerolled, reason: o.reason }) : await heirSame({ heir: o && o.heir, reason: o && o.reason });
      if (!r.ok) notify(r.why || 'Đổi đời không thành công', 'warning');
      else if (r.note) notify(r.note);
      return r;
    },
  };
  W.DL_SB_HOST = host;
  W.DL_SB_ACH = ACH;
  mounted = { tags, style, host };
  changed();
  syncBar();
}
function unmount() {
  if (!mounted) return;
  const { tags, style, host } = mounted;
  mounted = null;
  try {
    const blocks = W.__DL_PROSE_BLOCKS__;
    for (const [tag, r] of tags) if (blocks && blocks.get(tag) === r) blocks.delete(tag);
    style.remove();
    if (W.DL_SB_HOST === host) delete W.DL_SB_HOST;
    if (W.DL_SB_ACH === ACH) delete W.DL_SB_ACH;
  } catch (_) {}
  changed();
}

let destroyed = false;
function destroy() {
  if (destroyed) return;
  destroyed = true;
  for (const s of stops.splice(0)) { try { s(); } catch (_) {} }
  unmount();
  try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) {}
}
function start() {
  try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) {}
  W[GLOBAL] = {
    destroy, order,
    ach: () => ACH,
    status: () => ({ 'Đang hiển thị': !!mounted, 'Mở khóa ván này': Object.keys(ACH['Ván này']['Mở khóa']).length, 'Đồ giám': Object.keys(ACH['Đồ giám']).length }),
  };
  loadAch();
  mount();
  on('CHAT_CHANGED', () => { loadAch(); syncBar(); });
  Promise.resolve(typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized('Mvu') : null).then(() => {
    const M = window.Mvu || W.Mvu;
    if (destroyed || !M || !M.events) return;
    listen(M.events.VARIABLE_UPDATE_ENDED, (vars, before) => { if (!writing) onUpdated(vars, before); });
  }, () => {});
}
$(() => {
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error('[' + NAME + '] Khởi động thất bại', e); }
});

})();
// DXD-VN-REMOTE-END

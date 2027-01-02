// DXD-VN-REMOTE zod.js 2.7.1
import { registerMvuSchema } from "https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js";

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
  const peak = part === 'Tiền Truyện' ? 'Thiên Long Đỉnh Phong' : 'Cấp Thiên Long';
  const L = p['Cấp bậc Ma lực'];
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
function nextHurdle(p, part, isHero) {
  const res = ringHurdle(p, part);
  const L = p['Cấp bậc Ma lực'];
  if (!res || !isNum(L) || (p['Thần đồ'] && p['Thần đồ']['Thần vị']) || (p['Thần giai'] && GOD_LEVEL[p['Thần giai']]) || L > 99) return res;
  const list = coreListOf(p);
  if (!isHero && !list.length) return res;
  const held = coresHeld(p), nowNeed = coresNeeded(L, part);
  const ord = (n) => (RING_ORD[n] ? RING_ORD[n].toLowerCase() : n);
  const put = (txt) => {
    const s = res['Giải thích'];
    if (s.includes('; muốn lên')) return { ...res, "Giải thích": s.replace('; muốn lên', txt + '; muốn lên') };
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

/* Biến số DxD · Cấu trúc biến số ZOD
 * Phụ thuộc: Dùng chung/quy tắc.js (cùng phạm vi), ACT_INDEX (mục lục màn do build.py chèn), z toàn cục (zod 4 có sẵn của trợ lý tửu quán).
 * Nguyên tắc: Khi AI viết sai kiểu dữ liệu thì lùi về giá trị mặc định thay vì làm thất bại cả lượt cập nhật; các trường dẫn xuất đều tính lại trong finishRoot, AI có viết cũng bị ghi đè.
 * Hình dạng đầu ra = stat của mỗi bối cảnh trong Bản nháp/Dữ liệu minh họa.js (thanh trạng thái đọc trực tiếp).
 */

const NULL_WORD = /^(Không có|Không|Tạm thời không|null|undefined|none|—|-)?$/iu;
const YES = /^(true|Phải|Có|Đúng|Mở|Kích hoạt|1)$/iu;
const NO = /^(false|Không|Không có|Tắt|0)?$/iu;

const ALIAS = Object.freeze({
  "Tầng thời gian": { "Hiện thực": 'Lịch sử thực tế', "Chân thực": 'Lịch sử thực tế', "Lịch sử": 'Lịch sử thực tế', "Thế giới chính": 'Lịch sử thực tế', "High School DxD": 'Lịch sử thực tế', "Ảo": 'Thế giới ảo', "Thăng Linh Đài": 'Thế giới ảo', "Mộng cảnh": 'Huyễn cảnh', "Huyễn tượng": 'Huyễn cảnh', "Bí cảnh": 'Tiểu thế giới' },
  "Trạng thái sự kiện": { "Xảy ra": 'Đã xảy ra', "Đã hoàn thành": 'Đã xảy ra', "Hoàn thành": 'Đã xảy ra', "Viết lại": 'Đã sửa đổi', "Bị viết lại": 'Đã sửa đổi', "Sẽ không xảy ra": 'Không thể xảy ra', "Hủy bỏ": 'Không thể xảy ra', "Không thể xảy ra": 'Không thể xảy ra', "Chờ xảy ra": 'Chưa xảy ra', "Đang diễn ra": 'Chưa xảy ra' },
  "Trạng thái hồ điệp": { "Khuếch tán": 'Khuếch tán', "Đang khuếch tán": 'Khuếch tán', "Đang diễn ra": 'Khuếch tán', "Thu hẹp": 'Thu hẹp', "Đang thu hẹp": 'Thu hẹp', "Đã thu hẹp": 'Thu hẹp' },
  "Phạm vi ảnh hưởng": { "Thiên": 'Bản thiên', "Phần": 'Bản phần', "Bản bộ": 'Bản phần', "Vĩnh viễn": 'Xuyên phần', "Toàn cục": 'Xuyên phần' },
  "Xuất thân": { "Người": 'Nhân loại', "Kẻ ngoại lai": 'Nhân loại', "Thú": 'Sinh vật thần thoại', "Sinh vật thần thoại hóa hình": 'Sinh vật thần thoại' },
  "Lai lịch": { "Thổ dân": 'Thổ dân', "Bản địa": 'Thổ dân', "Người bản địa": 'Thổ dân', "Xuyên không": 'Người xuyên không', "Kẻ ngoại lai": 'Người xuyên không', "Người trùng sinh": 'Người xuyên không' },
  "Hình thái": { "Thân người": 'Hình người', "Hóa hình": 'Hình người', "Bản thể": 'Thân thú', "Dạng thú": 'Thân thú' },
  "Hình thái Thần Khí": {
    "Khí": 'Thần Khí Vũ Trang', "Thú": 'Thần Khí Sinh Linh',
    "Thực vật": 'Thần Khí Kết Giới', "Thực Vật": 'Thần Khí Kết Giới', "Thảo mộc": 'Thần Khí Kết Giới', "Hệ thực vật": 'Thần Khí Kết Giới',
    "Nguyên tố": 'Thần Khí Nguyên Tố', "Nguyên Tố": 'Thần Khí Nguyên Tố', "Hệ nguyên tố": 'Thần Khí Nguyên Tố',
    "Bản thể": 'Đặc Tính Chủng Tộc', "Bản Thể": 'Đặc Tính Chủng Tộc', "Thần Khí thân thể": 'Đặc Tính Chủng Tộc',
    "Thần tứ": 'Longinus Thánh Tích', "Thần Tứ": 'Longinus Thánh Tích', "Thần Khí thần cấp": 'Longinus Thánh Tích', "Thần Khí truyền thừa": 'Longinus Thánh Tích',
    "Huyết mạch Ấn thức tỉnh": 'Huyết mạch',
    "器": 'Thần Khí Vũ Trang', "器武魂": 'Thần Khí Vũ Trang', "兽": 'Thần Khí Sinh Linh', "兽武魂": 'Thần Khí Sinh Linh',
    "植物": 'Thần Khí Kết Giới', "植物武魂": 'Thần Khí Kết Giới', "元素": 'Thần Khí Nguyên Tố', "元素武魂": 'Thần Khí Nguyên Tố',
    "本体": 'Đặc Tính Chủng Tộc', "本体武魂": 'Đặc Tính Chủng Tộc', "神赐": 'Longinus Thánh Tích', "神赐武魂": 'Longinus Thánh Tích', "血脉魂环": 'Huyết mạch'
  },
  "Phẩm chất": {
    "Phế": 'Phế', "Bình thường": 'Phổ thông', "Tốt": 'Ưu tú', "Đỉnh tiêm": 'Đỉnh cấp', "Thần Khí đỉnh cấp": 'Đỉnh cấp', "Thần": 'Thần cấp', "Thần phẩm": 'Thần cấp',
    "Siêu thần": 'Siêu Thần cấp', "Siêu Thần": 'Siêu Thần cấp', "Siêu Thần phẩm": 'Siêu Thần cấp', "Thần Khí Siêu Thần": 'Siêu Thần cấp', "Long Thần Tối Cao cấp": 'Siêu Thần cấp',
    "废": 'Phế', "普通": 'Phổ thông', "优秀": 'Ưu tú', "顶级": 'Đỉnh cấp', "神级": 'Thần cấp', "超神": 'Siêu Thần cấp', "超神级": 'Siêu Thần cấp'
  },
  "Chân thân": { "Không có": 'Chưa sở hữu', "Khả dụng": 'Có thể dùng', "Đã sở hữu": 'Có thể dùng', "Sở hữu": 'Có thể dùng', "Triển khai": 'Đang triển khai', "Đang sử dụng": 'Đang triển khai' },
  "Trạng thái lĩnh vực": { "Thu": 'Thu lại', "Chưa triển khai": 'Thu lại', "Triển khai": 'Đang triển khai', "Mở": 'Đang triển khai' },
  "Tầng bậc": { "Thần": 'Thần cấp', "Lĩnh vực thần cấp": 'Thần cấp' },
  "Phẩm cấp Thần binh": { 'Bán thần': 'Bán Thần Binh', 'Ngụy Thần Binh': 'Bán Thần Binh', 'Sơ hình': 'Bán Thần Binh', 'Thần Binh thường': 'Thần Binh', 'Siêu thần': 'Siêu Thần Binh', 'Chí cao Thần binh': 'Siêu Thần Binh', '半神': 'Bán Thần Binh', '伪神器': 'Bán Thần Binh', '雏形': 'Bán Thần Binh', '普通神器': 'Thần Binh', '超神': 'Siêu Thần Binh', '至高神器': 'Siêu Thần Binh' },
  "Phẩm cấp dung hợp": { 'Bình thường': 'Phổ thông', 'Đỉnh phong': 'Đỉnh cấp', 'Thần': 'Thần cấp', 'Siêu thần': 'Siêu Thần cấp', 'Long Thần Tối Cao cấp': 'Siêu Thần cấp', '一般': 'Phổ thông', '顶尖': 'Đỉnh cấp', '神': 'Thần cấp', '超神': 'Siêu Thần cấp', '超神级': 'Siêu Thần cấp', '神王级': 'Siêu Thần cấp' },
  "Trạng thái dung hợp": { 'Thu': 'Thu lại', 'Chưa thi triển': 'Thu lại', 'Chờ lệnh': 'Thu lại', 'Triển khai': 'Đang thi triển', 'Đang triển khai': 'Đang thi triển', 'Mở': 'Đang thi triển', 'Đang dung hợp': 'Đang thi triển', '收': 'Thu lại', '未施展': 'Thu lại', '未开启': 'Thu lại', '展开': 'Đang thi triển', '展开中': 'Đang thi triển', '开启': 'Đang thi triển', '融合中': 'Đang thi triển', '施展中': 'Đang thi triển' },
  "Mức độ trạng thái": { 'Tăng nhẹ': 'Tăng nhẹ', 'Nhỏ': 'Tăng nhẹ', 'Hỗ trợ': 'Hỗ trợ tăng cường', 'Bộc phát': 'Bí pháp bộc phát', 'Bí pháp': 'Bí pháp bộc phát', 'Tạc hoàn': 'Tạc hoàn tử chiến', 'Hạn chế nhẹ': 'Bị hạn chế nhẹ', 'Trọng thương': 'Trọng thương suy yếu', 'Suy yếu': 'Trọng thương suy yếu', 'Phong ấn': 'Pháp tắc phong cấm', 'Phong cấm': 'Pháp tắc phong cấm', '小优': 'Tăng nhẹ', '小幅增幅': 'Tăng nhẹ', '辅助': 'Hỗ trợ tăng cường', '辅助增幅': 'Hỗ trợ tăng cường', '爆发': 'Bí pháp bộc phát', '秘法爆发': 'Bí pháp bộc phát', '炸环': 'Tạc hoàn tử chiến', '炸环死战': 'Tạc hoàn tử chiến', '小限': 'Bị hạn chế nhẹ', '小幅受制': 'Bị hạn chế nhẹ', '重伤': 'Trọng thương suy yếu', '重创受制': 'Trọng thương suy yếu', '封印': 'Pháp tắc phong cấm', '法则封禁': 'Pháp tắc phong cấm' },
  "Địa lợi": { 'Sân nhà': 'Sân nhà đại ưu', 'Đại ưu': 'Sân nhà đại ưu', 'Tiểu ưu': 'Có chút địa lợi', 'Có lợi': 'Có chút địa lợi', 'Không': 'Trung lập', 'Bình thường': 'Trung lập', 'Đất bằng': 'Trung lập', 'Bất lợi': 'Địa hình bất lợi', 'Lép vế': 'Địa hình bất lợi', 'Tuyệt địa': 'Tuyệt địa bị kìm', 'Hiểm địa': 'Tuyệt địa bị kìm', '主场大优': 'Sân nhà đại ưu', '小有地利': 'Có chút địa lợi', '中立': 'Trung lập', '地形不利': 'Địa hình bất lợi', '绝地受制': 'Tuyệt địa bị kìm' },
  "Tiên thủ": { 'Đánh lén': 'Đánh lén đắc thủ', 'Tập kích': 'Đánh lén đắc thủ', 'Chiếm tiên cơ': 'Chiếm trước tiên cơ', 'Tiên cơ': 'Chiếm trước tiên cơ', 'Bình thường': 'Giao phong bình thường', 'Chính diện': 'Giao phong bình thường', 'Bị đánh lén': 'Bị tập kích vội', 'Gặp tập kích': 'Bị tập kích vội', 'Trung phục': 'Rơi vào phục kích', 'Bị mai phục': 'Rơi vào phục kích', '偷袭得手': 'Đánh lén đắc thủ', '抢占先机': 'Chiếm trước tiên cơ', '正常交锋': 'Giao phong bình thường', '仓促遇袭': 'Bị tập kích vội', '中伏受制': 'Rơi vào phục kích' },
  "Trạng thái địch": { 'Nguyên vẹn': 'Bình thường', 'Thường': 'Bình thường', 'Khinh địch': 'Khinh địch chủ quan', 'Chủ quan': 'Khinh địch chủ quan', 'Phân tâm': 'Phân tâm bị kìm', 'Bị kìm': 'Phân tâm bị kìm', 'Cuồng bạo': 'Tử chiến cuồng bạo', 'Liều mạng': 'Tử chiến cuồng bạo', '正常': 'Bình thường', '轻敌大意': 'Khinh địch chủ quan', '分心受制': 'Phân tâm bị kìm', '死战狂暴': 'Tử chiến cuồng bạo' },
  "Chỉ lệnh chiến thuật": { 'Thường quy': 'Giao phong thường quy', 'Bình thường': 'Giao phong thường quy', 'Cường công': 'Dốc toàn lực cường công', 'Toàn lực': 'Dốc toàn lực cường công', 'Du đấu': 'Du đấu tích thế', 'Tích thế': 'Du đấu tích thế', 'Tử thủ': 'Tử thủ chống đỡ', 'Phòng thủ': 'Tử thủ chống đỡ', 'Át chủ bài': 'Át chủ bài sát khí', 'Sát khí': 'Át chủ bài sát khí', 'Đột vây': 'Cưỡng ép đột vây', 'Rút lui': 'Cưỡng ép đột vây', 'Chạy trốn': 'Cưỡng ép đột vây', '常规交锋': 'Giao phong thường quy', '全力强攻': 'Dốc toàn lực cường công', '游斗蓄势': 'Du đấu tích thế', '死守硬抗': 'Tử thủ chống đỡ', '底牌杀器': 'Át chủ bài sát khí', '强行突围': 'Cưỡng ép đột vây' },
  "Loại hiệu quả": { "Tăng ích": 'Gia thành', "Nâng cao": 'Gia thành', "Tăng phúc": 'Gia thành', "Giảm ích": 'Hạn chế', "Suy yếu": 'Hạn chế', "Áp chế": 'Hạn chế', "Bảo để": 'Bảo đáy', "Giới hạn dưới": 'Bảo đáy', "Giới hạn trên": 'Giới hạn trên', "Phong ấn": 'Giới hạn trên' },
  "Căn cứ thiết lập": { "Nguyên tác": 'Nguyên văn', "Suy đoán": 'Suy định', "Suy luận": 'Suy định', "Tự định": 'Quy tắc thẻ này', "Sáng tác gốc": 'Quy tắc thẻ này' },
  "Trạng thái Khải giáp Cấm Thủ": {
    "Trang bị": 'Đang trang bị', "Đang trang bị": 'Đang trang bị', "Đã trang bị": 'Đang trang bị', "Đang mặc": 'Đang trang bị', "Mặc": 'Đang trang bị', "Mặc giáp": 'Đang trang bị', "Phụ thể": 'Đang trang bị', "Hợp thể": 'Đang trang bị', "Kích hoạt": 'Đang trang bị', "Triển khai": 'Đang trang bị', "Đang sử dụng": 'Đang trang bị', "Sử dụng": 'Đang trang bị', "Bình thường": 'Đang trang bị', "Đang tác chiến": 'Đang trang bị',
    "穿戴": 'Đang trang bị', "穿戴中": 'Đang trang bị', "已穿戴": 'Đang trang bị', "穿着": 'Đang trang bị', "着甲": 'Đang trang bị', "着装": 'Đang trang bị', "着装中": 'Đang trang bị', "已装备": 'Đang trang bị', "装备中": 'Đang trang bị', "装备": 'Đang trang bị', "使用中": 'Đang trang bị', "使用": 'Đang trang bị', "披挂": 'Đang trang bị', "附体": 'Đang trang bị', "融体": 'Đang trang bị', "合体": 'Đang trang bị', "展开": 'Đang trang bị', "展开中": 'Đang trang bị', "激活": 'Đang trang bị', "护体": 'Đang trang bị', "正常": 'Đang trang bị', "作战中": 'Đang trang bị',
    "Thu": 'Thu lại', "Thu lại": 'Thu lại', "Chưa trang bị": 'Thu lại', "Chưa mặc": 'Thu lại', "Tháo ra": 'Thu lại', "Cởi ra": 'Thu lại', "Ký gửi": 'Thu lại', "Hư hỏng": 'Thu lại', "Tổn hại": 'Thu lại',
    "收": 'Thu lại', "收起": 'Thu lại', "未穿戴": 'Thu lại', "未装备": 'Thu lại', "卸下": 'Thu lại', "脱下": 'Thu lại', "寄存": 'Thu lại', "损毁": 'Thu lại', "破损": 'Thu lại',
  },
  "Giới tính": { "Nam": 'Nam', "Nữ": 'Nữ', "男性": 'Nam', "女性": 'Nữ', "男": 'Nam', "女": 'Nữ' },
  "Phẩm cấp khí vận": { "Thất thải": 'Thải', "Cầu vồng": 'Thải', "彩": 'Thải', "彩色": 'Thải', "七彩": 'Thải', "Vàng kim": 'Kim', "Kim sắc": 'Kim', "金": 'Kim', "金色": 'Kim', "Đỏ thắm": 'Đỏ', "Hồng": 'Đỏ', "红": 'Đỏ', "红色": 'Đỏ', "Tím sẫm": 'Tím', "Tử": 'Tím', "紫": 'Tím', "紫色": 'Tím', "Hoàng": 'Vàng', "黄": 'Vàng', "黄色": 'Vàng', "Bạch": 'Trắng', "白": 'Trắng', "白色": 'Trắng', "Ác vận": 'Ách', "Hắc": 'Ách', "Đen": 'Ách', "厄": 'Ách', "厄运": 'Ách', "黑": 'Ách', "黑色": 'Ách', "Tuyệt mệnh": 'Tuyệt', "Tử kiếp": 'Tuyệt', "绝": 'Tuyệt', "绝命": 'Tuyệt', "死劫": 'Tuyệt' },
  "Hạng mục từ khóa": { "Mệnh số": 'Mệnh cách', "Thiên mệnh": 'Mệnh cách', "命格": 'Mệnh cách', "命数": 'Mệnh cách', "天命": 'Mệnh cách', "Thể phách": 'Thể chất', "体质": 'Thể chất', "体魄": 'Thể chất', "Huyết thống": 'Huyết mạch', "血脉": 'Huyết mạch', "血统": 'Huyết mạch', "Kỳ ngộ": 'Cơ duyên', "机缘": 'Cơ duyên', "奇遇": 'Cơ duyên', "Tâm cảnh": 'Tâm tính', "Tính tình": 'Tâm tính', "心性": 'Tâm tính', "心境": 'Tâm tính', "性情": 'Tâm tính' },
  "Trạng thái từ khóa": { "Kích hoạt": 'Đang hiệu lực', "Có hiệu lực": 'Đang hiệu lực', "Bật": 'Đang hiệu lực', "生效": 'Đang hiệu lực', "激活": 'Đang hiệu lực', "有效": 'Đang hiệu lực', "启用": 'Đang hiệu lực', "Bị áp chế": 'Áp chế', "Phong ấn": 'Áp chế', "Trấn áp": 'Áp chế', "压制": 'Áp chế', "被压制": 'Áp chế', "封印": 'Áp chế', "镇压": 'Áp chế' },
  "Triệu chứng": { "Chưa hiện ra": 'Chưa hiện', "Ẩn phục": 'Chưa hiện', "未显": 'Chưa hiện', "未现": 'Chưa hiện', "隐伏": 'Chưa hiện', "Sắp giáng lâm": 'Sắp tới', "Tới gần": 'Sắp tới', "将至": 'Sắp tới', "将临": 'Sắp tới', "逼近": 'Sắp tới', "Đã tới": 'Giáng lâm', "Cận kề": 'Giáng lâm', "临头": 'Giáng lâm', "临门": 'Giáng lâm', "降临": 'Giáng lâm', "已至": 'Giáng lâm' },
  "Nguồn gốc từ khóa": { "Ban đầu": 'Khai cuộc', "Bẩm sinh": 'Khai cuộc', "Mở đầu": 'Khai cuộc', "开局": 'Khai cuộc', "初始": 'Khai cuộc', "开局自带": 'Khai cuộc', "天生": 'Khai cuộc', "Tăng bậc": 'Tấn giai', "晋阶": 'Tấn giai', "Rút thưởng": 'Quay thưởng', "抽奖": 'Quay thưởng', "抽卡": 'Quay thưởng', "Ký danh": 'Điểm danh', "Check-in": 'Điểm danh', "Điểm danh": 'Điểm danh', "签到": 'Điểm danh', "打卡": 'Điểm danh', "Thưởng nhiệm vụ": 'Nhiệm vụ', "任务": 'Nhiệm vụ', "任务奖励": 'Nhiệm vụ', "Hồng bao": 'Lì xì', "红包": 'Lì xì', "Kỳ ngộ": 'Cơ duyên', "机缘": 'Cơ duyên', "奇遇": 'Cơ duyên' },
  "Quyền vị nhân vật chính": { "Chưởng đà": 'Tông chủ', "Chưởng đà chi chủ": 'Tông chủ', "Thủ lĩnh": 'Tông chủ', "Tộc trưởng": 'Tông chủ', "Chưởng môn": 'Tông chủ', "Trưởng lão cung phụng": 'Trưởng lão', "Cung phụng": 'Trưởng lão', "Thiếu chủ": 'Đệ tử cốt lõi', "Thiếu chủ trữ quân": 'Đệ tử cốt lõi', "Người thừa kế": 'Đệ tử cốt lõi', "Thân truyền": 'Đệ tử cốt lõi', "Môn nhân": 'Đệ tử', "Môn nhân đệ tử": 'Đệ tử', "Thành viên": 'Đệ tử', "掌舵": 'Tông chủ', "掌舵之主": 'Tông chủ', "首领": 'Tông chủ', "族长": 'Tông chủ', "掌门": 'Tông chủ', "长老供奉": 'Trưởng lão', "供奉": 'Trưởng lão', "少主": 'Đệ tử cốt lõi', "少主储君": 'Đệ tử cốt lõi', "继承人": 'Đệ tử cốt lõi', "亲传": 'Đệ tử cốt lõi', "门人": 'Đệ tử', "门人弟子": 'Đệ tử', "成员": 'Đệ tử' },
  "Hình thức tổ chức": { "Tông phái": 'Quyến thuộc', "Thế gia": 'Gia tộc', "Thị tộc": 'Gia tộc', "Nhà": 'Gia tộc', "Môn": 'Tổ chức', "Bang phái": 'Tổ chức', "Thư viện": 'Học viện', "Bầy thú": 'Long tộc', "Tộc quần": 'Long tộc', "宗门": 'Quyến thuộc', "宗派": 'Quyến thuộc', "家族": 'Gia tộc', "世家": 'Gia tộc', "氏族": 'Gia tộc', "家": 'Gia tộc', "门派": 'Tổ chức', "门": 'Tổ chức', "帮派": 'Tổ chức', "学院": 'Học viện', "书院": 'Học viện', "兽族": 'Long tộc', "兽群": 'Long tộc', "族群": 'Long tộc' },
  "Nguồn gốc quyến thuộc": { "Tay trắng": 'Tay trắng lập nghiệp', "Tự lập": 'Tay trắng lập nghiệp', "Kế thừa": 'Kế thừa gia tộc', "Gia tộc": 'Kế thừa gia tộc', "Nguyên tác": 'Quyến thuộc nguyên tác', "Lập tông": 'Lập quyến thuộc trong chính văn', "白手起家": 'Tay trắng lập nghiệp', "白手": 'Tay trắng lập nghiệp', "自创": 'Tay trắng lập nghiệp', "继承家族": 'Kế thừa gia tộc', "继承": 'Kế thừa gia tộc', "原作宗门": 'Quyến thuộc nguyên tác', "原作": 'Quyến thuộc nguyên tác', "正文立宗": 'Lập quyến thuộc trong chính văn', "立宗": 'Lập quyến thuộc trong chính văn' },
  "Hưng suy": { "Sơ lập": 'Sơ khai', "Mới lập": 'Sơ khai', "Quật khởi": 'Hưng khởi', "Đi lên": 'Hưng khởi', "Toàn thịnh": 'Đỉnh thịnh', "Cực thịnh": 'Đỉnh thịnh', "Bình ổn": 'Thủ thành', "Ổn định": 'Thủ thành', "Trung lạc": 'Suy lạc', "Sa sút": 'Suy lạc', "Suy vi": 'Suy lạc', "Phục hưng": 'Trung hưng', "Chấn hưng": 'Trung hưng', "Diệt môn": 'Phúc diệt', "Diệt vong": 'Phúc diệt', "草创": 'Sơ khai', "初创": 'Sơ khai', "兴起": 'Hưng khởi', "崛起": 'Hưng khởi', "鼎盛": 'Đỉnh thịnh', "全盛": 'Đỉnh thịnh', "守成": 'Thủ thành', "衰落": 'Suy lạc', "中落": 'Suy lạc', "没落": 'Suy lạc', "中兴": 'Trung hưng', "覆灭": 'Phúc diệt', "灭门": 'Phúc diệt' },
  "Trạng thái cơ sở": { "Vận hành": 'Bình thường', "Đang dùng": 'Bình thường', "Khởi dụng": 'Bình thường', "Tạm ngưng": 'Ngừng dùng', "Tạm dừng": 'Ngừng dùng', "Đóng cửa": 'Ngừng dùng', "Hủy hoại": 'Hư hại', "Bị hủy": 'Hư hại', "Phế tích": 'Hư hại', "正常": 'Bình thường', "运转": 'Bình thường', "停用": 'Ngừng dùng', "关闭": 'Ngừng dùng', "损毁": 'Hư hại', "毁坏": 'Hư hại' },
  "Trạng thái sản nghiệp": { "Bình thường": 'Kinh doanh', "Doanh nghiệp": 'Kinh doanh', "Vận hành": 'Kinh doanh', "Suy thoái": 'Tiêu điều', "Thua lỗ": 'Tiêu điều', "Bị đoạt": 'Bị chiếm', "Chiếm giữ": 'Bị chiếm', "Đóng cửa": 'Ngừng hoạt động', "Đình nghiệp": 'Ngừng hoạt động', "Tạm nghỉ": 'Ngừng hoạt động', "经营": 'Kinh doanh', "正常": 'Kinh doanh', "萧条": 'Tiêu điều', "被占": 'Bị chiếm', "停业": 'Ngừng hoạt động' },
  "Loại công trình": { "Xây dựng": 'Xây mới', "Hưng kiến": 'Xây mới', "Tạo mới": 'Xây mới', "Mở rộng": 'Nâng cấp', "Nâng cao": 'Nâng cấp', "Tái thiết": 'Tu sửa', "Tu bổ": 'Tu sửa', "Sửa chữa": 'Tu sửa', "新建": 'Xây mới', "建造": 'Xây mới', "升级": 'Nâng cấp', "修复": 'Tu sửa', "修缮": 'Tu sửa' },
  "Trạng thái công trình": { "Thi công": 'Đang xây', "Đang tiến hành": 'Đang xây', "Tạm ngưng": 'Tạm dừng', "Ngừng thi công": 'Tạm dừng', "在建": 'Đang xây', "施工": 'Đang xây', "停工": 'Tạm dừng', "暂停": 'Tạm dừng' },
  "Xuất thân môn nhân": { "Tộc nhân": 'Huyết thân', "Đích hệ": 'Huyết thân', "Bàng chi": 'Huyết thân', "Ngoại môn": 'Ngoại tính', "Đệ tử": 'Ngoại tính', "Sinh vật thần thoại": 'Long tộc', "血亲": 'Huyết thân', "外姓": 'Ngoại tính', "兽族": 'Long tộc' },
  "Trạng thái môn nhân": { "Tại thế": 'Còn sống', "Bế tử quan": 'Bế quan', "Xuất môn": 'Ra ngoài', "Du lịch": 'Ra ngoài', "Vẫn lạc": 'Ngã xuống', "Tử vong": 'Ngã xuống', "Thân vong": 'Ngã xuống', "Chiến tử": 'Ngã xuống', "Phản đào": 'Phản tông', "Phản bội": 'Phản tông', "Rời đi": 'Phản tông', "在世": 'Còn sống', "闭关": 'Bế quan', "外出": 'Ra ngoài', "陨落": 'Ngã xuống', "叛出": 'Phản tông' },
  "Trạng thái lệnh": { "Chờ làm": 'Chờ xử lý', "Chưa làm": 'Chờ xử lý', "Hoàn thành": 'Đã quyết toán', "Đã hoàn thành": 'Đã quyết toán', "Quyết toán": 'Đã quyết toán', "Chiếu theo": 'Đã quyết toán', "Từ chối": 'Bác bỏ', "Phủ quyết": 'Bác bỏ', "待办": 'Chờ xử lý', "已结算": 'Đã quyết toán', "驳回": 'Bác bỏ' },
  "Quyến thuộc lệnh": { "Xây mới": 'Xây dựng', "Hưng kiến": 'Xây dựng', "Mở rộng": 'Nâng cấp', "Tu bổ": 'Tu sửa', "Phái người": 'Phái đi', "Chiêu mộ": 'Thu đồ', "Thu đệ tử": 'Thu đồ', "Kết minh": 'Ngoại giao', "Nội tình": 'Động dụng nội tình', "兴建": 'Xây dựng', "升级": 'Nâng cấp', "修复": 'Tu sửa', "开产业": 'Mở sản nghiệp', "派遣": 'Phái đi', "收徒": 'Thu đồ', "闭关": 'Bế quan', "外交": 'Ngoại giao', "动用底蕴": 'Động dụng nội tình', "其他": 'Khác' },
  "Di truyền": { "Đích truyền": 'Đích hệ', "Huyết duyên": 'Huyết thân', "Phụ truyền": 'Phụ hệ', "Mẫu truyền": 'Mẫu hệ', "嫡系": 'Đích hệ', "血亲": 'Huyết thân', "父系": 'Phụ hệ', "母系": 'Mẫu hệ' },
  "Hạng mục bảo vật": { "Mảnh Thần binh": 'Thần binh', "Ma đạo": 'Ma đạo khí', "Tiên phẩm": 'Thánh thảo', "Bí tịch": 'Điển tịch', "Bí pháp": 'Điển tịch', "神器": 'Thần binh', "魂导器": 'Ma đạo khí', "斗铠": 'Khải giáp Cấm Thủ', "魂骨": 'Quân Cờ Ác Quỷ', "仙草": 'Thánh thảo', "典籍": 'Điển tịch', "其他": 'Khác' },
  "Đối bản tông": { "Đồng minh": 'Đồng minh', "Thân thiện": 'Hữu hảo', "Hòa hảo": 'Hữu hảo', "Địch ý": 'Địch thị', "Cừu địch": 'Tử địch', "Thế cừu": 'Tử địch', "盟友": 'Đồng minh', "同盟": 'Đồng minh', "友善": 'Hữu hảo', "友好": 'Hữu hảo', "中立": 'Trung lập', "敌视": 'Địch thị', "敌对": 'Địch thị', "死敌": 'Tử địch', "仇敌": 'Tử địch' },
  "Nguồn vị": { "Bổn nguyên": 'Thủy Nguyên', "Thủy tổ": 'Thủy Nguyên', "Đích mạch": 'Đích Nguyên', "Vương huyết": 'Vương Mạch', "Thuần huyết": 'Chân Mạch', "Chân huyết": 'Chân Mạch', "Bàng chi": 'Chi Mạch', "Chi hệ": 'Chi Mạch', "Viễn chi": 'Dư Mạch', "Thưa thớt": 'Dư Mạch', "始源": 'Thủy Nguyên', "嫡源": 'Đích Nguyên', "王脉": 'Vương Mạch', "真脉": 'Chân Mạch', "支脉": 'Chi Mạch', "余脉": 'Dư Mạch' },
  "Nguồn gốc huyết mạch": { "Bẩm sinh": 'Tiên thiên', "Di truyền": 'Tiên thiên', "Tổ truyền": 'Tiên thiên', "Thức tỉnh": 'Tiên thiên', "Phản cổ": 'Phản tổ', "Đột biến": 'Biến dị', "Hợp nhất": 'Dung hợp', "Ban cho": 'Thần tứ', "Ban huyết": 'Thần tứ', "Kỳ ngộ": 'Cơ duyên', "Khai cuộc": 'Thiết lập khai cuộc', "先天": 'Tiên thiên', '返祖': 'Phản tổ', '变异': 'Biến dị', '融合': 'Dung hợp', '神赐': 'Thần tứ', '机缘': 'Cơ duyên', '开局设定': 'Thiết lập khai cuộc' },
  "Hạng mục cơ sở": { "Luyện công": 'Tu luyện', "Cảnh tu": 'Tu luyện', "Vườn dược": 'Dược viên', "Rèn": 'Rèn đúc', "Luyện khí": 'Rèn đúc', "Ẩn tàng kinh": 'Tàng kinh', "Kinh thư": 'Tàng kinh', "Thú": 'Thú viên', "Ở": 'Cư sở', "修炼": 'Tu luyện', "药园": 'Dược viên', "锻造": 'Rèn đúc', "魂导": 'Ma đạo', "藏经": 'Tàng kinh', "护宗": 'Hộ tông', "兽园": 'Thú viên', "居所": 'Cư sở', "血脉": 'Huyết mạch', "祭祀": 'Tế tự', "其他": 'Khác' },
  "Trạng thái sáng chiêu": { "Đang suy nghĩ": 'Đang suy nghĩ', "构思中": 'Đang suy nghĩ', "Thành công": 'Thành công', "成功": 'Thành công', "Tàn khuyết": 'Tàn khuyết', "Không trọn vẹn": 'Tàn khuyết', "残缺": 'Tàn khuyết', "Thất bại": 'Thất bại', "失败": 'Thất bại' }, // 类别
  "Khóa mục": { "Thường khóa": 'Thường khóa', "常课": 'Thường khóa', "Khổ tu": 'Khổ tu', "苦修": 'Khổ tu', "Sư thụ": 'Sư thụ', "Thầy dạy": 'Sư thụ', "师授": 'Sư thụ', "Thực chiến": 'Thực chiến', "实战": 'Thực chiến', "Mô phỏng": 'Mô phỏng', "Tập luyện mô phỏng": 'Mô phỏng', "拟态": 'Mô phỏng', "Thần huấn": 'Thần huấn', "神训": 'Thần huấn' }, // 类别
  "Môi trường tu luyện": { "Phổ thông": 'Phổ thông', "普通": 'Phổ thông', "Mô phỏng": 'Mô phỏng', "拟态": 'Mô phỏng', "Cực hạn": 'Cực hạn', "极限": 'Cực hạn', "Thần huấn": 'Thần huấn', "神训": 'Thần huấn', "Khắc nghiệt": 'Khắc nghiệt', "恶劣": 'Khắc nghiệt' }, // 类别
  "Hạng mục sản nghiệp": { "药铺": 'Dược điếm', "丹坊": 'Đan phường', "锻造铺": 'Xưởng rèn', "拍卖行": 'Đấu giá hành', "矿脉": 'Quặng mạch', "商队": 'Thương đội', "魂导器厂": 'Xưởng ma đạo khí', "斗铠工坊": 'Xưởng khải giáp Cấm Thủ', "机甲厂": 'Xưởng thần trang cơ giáp', "田庄": 'Điền trang', "酒楼": 'Tửu lâu', "航运": 'Hàng vận', "其他": 'Khác' },
});

function aliasOf(table, v) {
  const s = String(v).trim();
  return table[s] || s;
}

// Đổi các khóa bí danh thường gặp sang khóa chính thức (chỉ khi thiếu khóa chính thức)
function renameKeys(v, map) {
  if (!isObj(v)) return v;
  const out = { ...v };
  for (const [from, to] of Object.entries(map)) {
    if (from === to) continue;
    if (from in out && !(to in out)) out[to] = out[from];
    if (from in out) delete out[from];
  }
  return out;
}
const PERSON_KEYS = { "Ma lực": 'Cấp bậc Ma lực', "Cấp độ": 'Cấp bậc Ma lực', "Tu vi": 'Niên hạn tu vi', "Niên hạn": 'Niên hạn tu vi', "Hảo cảm": 'Độ hảo cảm', "Quan hệ": 'Nhãn quan hệ', "Hiệu quả trạng thái": 'Trạng thái hiệu lực', "Tăng ích": 'Trạng thái hiệu lực', "Điểm tinh thần lực": 'Tinh thần lực', "Liên lạc": 'Phương thức liên lạc', "联系方式": 'Phương thức liên lạc', "Tuyệt kỹ tự sáng": 'Tuyệt kỹ tự sáng', "自创魂技": 'Tuyệt kỹ tự sáng', "Tu Hành Bạ": 'Tu Hành Bạ', "Tu hành bạ": 'Tu Hành Bạ', "修行簿": 'Tu Hành Bạ', "Môi trường tu luyện": 'Môi trường tu luyện', "修炼环境": 'Môi trường tu luyện', "Lý do tăng cấp": 'Lý do tăng cấp', "等级事由": 'Lý do tăng cấp', "Lý do huyết mạch": 'Lý do huyết mạch', "血脉事由": 'Lý do huyết mạch' };
const HERO_KEYS = { ...PERSON_KEYS, 'Tính cách nhân vật': 'Tính cách', '性格': 'Tính cách', '家世': 'Gia thế', '初始人际': 'Quan hệ ban đầu', 'Tiến độ': 'Tiến độ tu vi', 'Tiến độ Ma lực': 'Tiến độ tu vi', 'Kinh nghiệm tu vi': 'Tiến độ tu vi', 'Kinh nghiệm': 'Tiến độ tu vi', '气运': 'Khí vận', 'Sáng chiêu': 'Sáng chiêu', '创招': 'Sáng chiêu', 'Chiêu nguyên tác đã bổ sung': 'Chiêu nguyên tác đã bổ sung', '原作招已补': 'Chiêu nguyên tác đã bổ sung' };
const LUCK_ROOT_KEYS = { '词条': 'Từ khóa', '结局': 'Kết cục' };
const LUCK_ENTRY_KEYS = { '品阶': 'Phẩm cấp', '类别': 'Hạng mục', '效果': 'Hiệu quả', '代价': 'Cái giá', '状态': 'Trạng thái', '晋阶': 'Tấn giai', '化解': 'Hóa giải', '死劫': 'Tử kiếp', '倒计时': 'Đếm ngược', '来源': 'Nguồn gốc', '获得日期': 'Ngày nhận' };
const LUCK_PROMO_KEYS = { '条件': 'Điều kiện', '进度': 'Tiến độ', '晋阶后名称': 'Tên sau tấn giai', '晋阶后效果': 'Hiệu quả sau tấn giai' };
const LUCK_DOOM_KEYS = { '条件': 'Điều kiện', '劫兆': 'Triệu chứng', '期限': 'Thời hạn' };
const LUCK_RES_KEYS = { '条件': 'Điều kiện' };
const LUCK_END_KEYS = { '已终结': 'Đã kết thúc', '死因': 'Nguyên nhân tử vong', '下手': 'Kẻ ra tay', '日期': 'Ngày tháng', '词条': 'Từ khóa' };

// Chuyển "từ điển dạng mảng" về lại từ điển: [{"Tên gọi":'a',…}] → {a:{…}}
function renameOver(v, map) {
  if (!isObj(v)) return v;
  const out = { ...v };
  for (const [from, to] of Object.entries(map)) {
    if (from === to || !(from in out)) continue;
    if (out[from] != null && out[from] !== '') out[to] = out[from];
    delete out[from];
  }
  return out;
}

function arrToRecord(v, keyNames) {
  if (!Array.isArray(v)) return v;
  const out = {};
  v.forEach((item, i) => {
    if (!isObj(item)) return;
    const k = keyNames.map((n) => item[n]).find((x) => typeof x === 'string' && x.trim()) || String(i + 1);
    out[k] = item;
  });
  return out;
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


/* eslint-disable no-shadow */

// ───────── Dữ liệu nguyên tác 4 phần (Long hạch, Cực hạn giai vị, Khế ước linh, Tuyệt kỹ tự sáng) & Bổ sung theo ngày ─────────
const HHL = {"Long hạch":{"Hyoudou Issei":[{"Phần":"DxD Đầu","Hạch":[{"Hình thái":"Xích Long Bảo Ngọc","Vị trí":"Lồng ngực","Giai đoạn":"Ngưng thành","Thuộc tính":"Hỏa · Long lực","Từ":20090829,"Ngày":"Ngày 29 tháng 08 năm 2009 Kỷ nguyên DxD"}]},{"Phần":"DxD Sau","Hạch":[{"Hình thái":"Chân Hồng Long Hạch","Vị trí":"Lồng ngực","Giai đoạn":"Ngưng thành","Thuộc tính":"Long lực · Nhân đôi","Từ":20090901,"Ngày":"Ngày 01 tháng 09 năm 2009 Kỷ nguyên DxD"},{"Hình thái":"Vô Hạn Long Ấn ∞","Vị trí":"Đan điền","Giai đoạn":"Ngưng thành","Thuộc tính":"Vô hạn · Long Thần","Từ":20100125,"Ngày":"Ngày 25 tháng 01 năm 2010 Kỷ nguyên DxD"}]},{"Phần":"Shin DxD","Hạch":[{"Hình thái":"Chân Hồng Long Hạch","Vị trí":"Lồng ngực","Giai đoạn":"Ngưng thành","Thuộc tính":"Long lực · Nhân đôi","Từ":20100401,"Ngày":"Ngày 01 tháng 04 năm 2010 Kỷ nguyên DxD"},{"Hình thái":"Vô Hạn Long Ấn ∞","Vị trí":"Đan điền","Giai đoạn":"Ngưng thành","Thuộc tính":"Vô hạn · Long Thần","Từ":20100401,"Ngày":"Ngày 01 tháng 04 năm 2010 Kỷ nguyên DxD"}]}],"Vali Lucifer":[{"Phần":"DxD Đầu","Hạch":[{"Hình thái":"Bạch Long Hoàng Bảo Ngọc","Vị trí":"Lồng ngực","Giai đoạn":"Ngưng thành","Thuộc tính":"Quang · Chia nửa","Từ":20090610,"Ngày":"Ngày 10 tháng 06 năm 2009 Kỷ nguyên DxD"}]},{"Phần":"DxD Sau","Hạch":[{"Hình thái":"Bạch Long Hoàng Bảo Ngọc","Vị trí":"Lồng ngực","Giai đoạn":"Ngưng thành","Thuộc tính":"Quang · Chia nửa","Từ":20090901,"Ngày":"Ngày 01 tháng 09 năm 2009 Kỷ nguyên DxD"},{"Hình thái":"Ma Hoàng Lucifer Hạch","Vị trí":"Mi tâm","Giai đoạn":"Ngưng thành","Thuộc tính":"Ma thần lực","Từ":20100210,"Ngày":"Ngày 10 tháng 02 năm 2010 Kỷ nguyên DxD"}]}],"Rias Gremory":[{"Phần":"DxD Sau","Hạch":[{"Hình thái":"Hủy Diệt Ma Hạch","Vị trí":"Lồng ngực","Giai đoạn":"Ngưng thành","Thuộc tính":"Hủy diệt","Từ":20091120,"Ngày":"Ngày 20 tháng 11 năm 2009 Kỷ nguyên DxD"}]}],"Sairaorg Bael":[{"Phần":"DxD Đầu","Hạch":[{"Hình thái":"Bá Thú Đấu Khí Hạch","Vị trí":"Đan điền","Giai đoạn":"Ngưng thành","Thuộc tính":"Sức mạnh · Đấu khí","Từ":20090823,"Ngày":"Ngày 23 tháng 08 năm 2009 Kỷ nguyên DxD"}]}]},"Giai vị":{"Sirzechs Gremory":[{"Phần":"DxD Đầu","Biến":[[20090401,"Bán Bộ Long Thần"]]},{"Phần":"DxD Sau","Biến":[[20090901,"Bán Bộ Long Thần"]]},{"Phần":"Shin DxD","Biến":[[20100401,"Bán Bộ Long Thần"]]}],"Ajuka Beelzebub":[{"Phần":"DxD Đầu","Biến":[[20090401,"Bán Bộ Long Thần"]]},{"Phần":"DxD Sau","Biến":[[20090901,"Bán Bộ Long Thần"]]},{"Phần":"Shin DxD","Biến":[[20100401,"Bán Bộ Long Thần"]]}],"Hyoudou Issei":[{"Phần":"DxD Sau","Biến":[[20100125,"Thiên Long Chân Thân"]]},{"Phần":"Shin DxD","Biến":[[20100401,"Bán Bộ Long Thần"]]}],"Vali Lucifer":[{"Phần":"DxD Sau","Biến":[[20100210,"Thiên Long Chân Thân"]]},{"Phần":"Shin DxD","Biến":[[20100401,"Bán Bộ Long Thần"]]}]},"Khế ước linh":{"Hyoudou Issei":[{"Phần":"DxD Đầu","Thần Binh":"Xích Long Đế Thủ Giáp (Boosted Gear)","Tên":"Ddraig","Chủng tộc":"Nhị Thiên Long · Xích Long Đế","Niên hạn":[[20090408,500000]],"Cổ Long Vương":true,"Nguồn gốc":"Longinus ký túc","Có ý thức":true,"Năng lực thiên phú":["Nhân đôi (Boost)","Chuyển nhượng (Gift)","Xuyên thấu (Penetrate)","Ngọn lửa Welsh Dragon"],"Chiến lực bản thể":"Cấp Thiên Long"}],"Vali Lucifer":[{"Phần":"Tiền Truyện","Thần Binh":"Bạch Long Hoàng Quang Dực (Divine Dividing)","Tên":"Albion","Chủng tộc":"Nhị Thiên Long · Bạch Long Hoàng","Niên hạn":[[20060501,500000]],"Cổ Long Vương":true,"Nguồn gốc":"Longinus ký túc","Có ý thức":true,"Năng lực thiên phú":["Chia nửa (Divide)","Phản xạ (Reflect)","Bán giảm (Half Dimension)"],"Chiến lực bản thể":"Cấp Thiên Long"}],"Ikuse Tobio":[{"Phần":"Tiền Truyện","Thần Binh":"Hắc Nhẫn Cẩu Thần (Canis Lykaon)","Tên":"Jin","Chủng tộc":"Thần Khuyển Bóng Tối","Niên hạn":[[20060415,250000]],"Cổ Long Vương":true,"Nguồn gốc":"Longinus độc lập","Có ý thức":true,"Năng lực thiên phú":["Thao túng hắc nhận từ bóng tối","Hợp thể Cấm Thủ Abyss Side"],"Chiến lực bản thể":"Tối Thượng Cấp"}],"Sairaorg Bael":[{"Phần":"DxD Đầu","Thần Binh":"Sư Tử Vương Chiến Phủ (Regulus Nemea)","Tên":"Regulus","Chủng tộc":"Sư Tử Nemea","Niên hạn":[[20090822,300000]],"Cổ Long Vương":true,"Nguồn gốc":"Longinus tự chủ","Có ý thức":true,"Năng lực thiên phú":["Đại địa xé toạc","Hợp thể Vương Quyền Hoàng Kim Sư Tử"],"Chiến lực bản thể":"Chuẩn Ma Vương"}],"Asia Argento":[{"Phần":"DxD Sau","Thần Binh":"Thánh Mẫu Mỉm Cười (Twilight Healing)","Tên":"Fafnir","Chủng tộc":"Hoàng Kim Long Quân","Niên hạn":[[20091110,400000]],"Cổ Long Vương":true,"Nguồn gốc":"Khế ước Long Vương","Có ý thức":true,"Năng lực thiên phú":["Hộ vệ Hoàng Kim Long","Áo giáp Thánh Mẫu Lĩnh Vực"],"Chiến lực bản thể":"Cấp Ma Vương"}],"Saji Genshirou":[{"Phần":"DxD Đầu","Thần Binh":"Hắc Long Mạch (Absorption Line)","Tên":"Vritra","Chủng tộc":"Hắc Tà Long Vương","Niên hạn":[[20090710,350000]],"Cổ Long Vương":true,"Nguồn gốc":"Dung hợp Tà Long Vương","Có ý thức":true,"Năng lực thiên phú":["Ngục Viêm Hắc Long","Hấp thụ & Nguyền rủa sinh lực"],"Chiến lực bản thể":"Cấp Ma Vương"}]},"Chiêu":{"Hyoudou Issei":[{"Phần":"DxD Đầu","Tên":"Long Minh Trảm (Dragon Shot)","Hạng mục":"Ma đạn","Loại hình":["Công kích"],"Hiệu quả":"Nén ma lực đã qua khuếch đại Boost thành chùm quang pháo đỏ thẫm bắn tầm xa với uy lực xuyên phá mạnh."},{"Phần":"DxD Đầu","Tên":"Phá Hủy Âu Phục (Dress Break)","Hạng mục":"Đặc kỹ","Loại hình":["Khống chế","Phá giáp"],"Hiệu quả":"Chạm tay truyền ma lực cộng hưởng xé tan trang phục hoặc giáp trụ ma thuật bên ngoài của mục tiêu nữ mà không gây thương tích da thịt."},{"Phần":"DxD Đầu","Tên":"Nhũ Ngữ Phiên Dịch (Pailingual)","Hạng mục":"Cảm ứng","Loại hình":["Phụ trợ","Tinh thần"],"Hiệu quả":"Lắng nghe tiếng nói chân thật từ bầu ngực đối thủ nữ để đọc trước hướng ra đòn và tâm tư ẩn giấu."},{"Phần":"DxD Đầu","Tên":"Xích Long Liệt Viêm Pháo (Crimson Blaster)","Hạng mục":"Tuyệt kỹ Cấm Thủ","Loại hình":["Công kích"],"Hiệu quả":"Triển khai đại pháo trên giáp Chân Nữ Hoàng Đỏ phóng ra hồng liên long pháo càn quét cả chiến trường."},{"Phần":"DxD Sau","Tên":"Vô Hạn Long Thần Pháo (Infinity Blaster)","Hạng mục":"Tuyệt kỹ Long Thần","Loại hình":["Công kích"],"Hiệu quả":"Trong trạng thái Long Thần Hóa (Diabolos Dragon) bắn ra luồng pháo vô hạn mang khái niệm xuyên thủng thứ nguyên."}],"Rias Gremory":[{"Phần":"DxD Đầu","Tên":"Ma Đạn Hủy Diệt (Extinguished Star)","Hạng mục":"Huyết kế ma pháp","Loại hình":["Công kích"],"Hiệu quả":"Nén Sức mạnh Hủy Diệt của huyết thống Bael thành tinh cầu đỏ đen khổng lồ xóa sổ mọi vật chất trên đường bay."}],"Himejima Akeno":[{"Phần":"DxD Đầu","Tên":"Thánh Lôi Quang Long","Hạng mục":"Ma pháp dung hợp","Loại hình":["Công kích"],"Hiệu quả":"Hợp nhất Lôi điện Minh Giới và Ánh sáng Đọa thiên sứ hóa thành lôi long vàng rực đặc hiệu khắc chế ác quỷ và tà vật."}],"Kiba Yuuto":[{"Phần":"DxD Đầu","Tên":"Thánh Ma Kiếm Sáng Tạo (Sword of Betrayer)","Hạng mục":"Kiếm kỹ Cấm Thủ","Loại hình":["Công kích"],"Hiệu quả":"Dung hợp hai cực Thánh lực và Ma lực rèn ra thanh Thánh Ma Kiếm chém đứt cả thần thánh lẫn ác ma."}],"Toujou Koneko":[{"Phần":"DxD Đầu","Tên":"Bạch Miêu Tiên Khí Phá","Hạng mục":"Tiên thuật","Loại hình":["Công kích","Tăng phúc"],"Hiệu quả":"Giải phóng trạng thái Nekomata, vận chuyển khí mạch tự nhiên đánh xuyên nội tạng và khí tức kẻ địch."}],"Sairaorg Bael":[{"Phần":"DxD Đầu","Tên":"Bá Thú Thiết Quyền","Hạng mục":"Quyền chưởng","Loại hình":["Công kích"],"Hiệu quả":"Tôi luyện nhục thân đến cực hạn kết hợp Đấu khí thuần túy nghiền nát cả Longinus lẫn ma pháp hộ thân."}],"Ikuse Tobio":[{"Phần":"Tiền Truyện","Tên":"Thâm Uyên Vạn Nhẫn Trận","Hạng mục":"Đao kiếm","Loại hình":["Công kích","Khống chế"],"Hiệu quả":"Từ mọi bóng tối xung quanh mọc lên hàng ngàn lưỡi đao đen tuyền phong tỏa toàn bộ đường lui của mục tiêu."}]}};
const hhlSeen = (k, today) => k == null || k <= today;
function canonCores(name, part, today) {
  const out = [];
  for (const r of (HHL['Long hạch'][name] || [])) {
    if (r['Phần'] !== part) continue;
    for (const c of r['Hạch'] || []) {
      if (!hhlSeen(c['Từ'], today)) continue;
      out.push({
        "Tên gọi": c['Hình thái'] || 'Long hạch',
        "Vị trí": c['Vị trí'] || null,
        "Thuộc tính": c['Thuộc tính'] || '',
        "Hình thái": c['Hình thái'] || 'Long hạch',
        "Giai đoạn": c['Giai đoạn'] || 'Ngưng thành',
        "Hiệu quả": '',
        "Ngày ngưng thành": c['Ngày'] || null,
      });
    }
  }
  return out.length ? out : null;
}
function canonPeak(name, part, today) {
  let tier = null;
  for (const r of (HHL['Giai vị'][name] || [])) {
    if (r['Phần'] !== part) continue;
    for (const [k, t] of r['Biến'] || []) if (hhlSeen(k, today)) tier = t;
  }
  return tier;
}
const hhlSoulMatch = (a, b) => !!a && !!b && (a === b || (a.length >= 2 && b.includes(a)) || (b.length >= 2 && a.includes(b)));
function canonSpirits(name, part, today, soulName) {
  const map = {}, rings = [];
  for (const r of (HHL['Khế ước linh'][name] || [])) {
    if (r['Phần'] !== part || !hhlSoulMatch(r['Thần Khí'], soulName) || !hhlSeen(r['Từ'], today)) continue;
    let y = null;
    for (const [k, v] of r['Niên hạn'] || []) if (hhlSeen(k, today) && isNum(v)) y = v;
    map[r['Tên']] = {
      "Niên hạn": y,
      "Chủng tộc": r['Chủng tộc'] || '',
      "Cổ Long Vương": !!r['Cổ Long Vương'],
      "Nguồn gốc": r['Nguồn gốc'] || 'Khác',
      "Có ý thức": typeof r['Có ý thức'] === 'boolean' ? r['Có ý thức'] : null,
      "Trạng thái": 'Bình thường',
      "Năng lực thiên phú": (r['Năng lực thiên phú'] || []).join('; '),
      "Cung cấp Ấn thức tỉnh": [],
      "Chiến lực bản thể": r['Chiến lực bản thể'] || null,
      "Kỹ năng": [],
    };
    rings.push([r['Tên'], r['Cung cấp Ấn thức tỉnh'] || []]);
  }
  return Object.keys(map).length ? { "Khế ước linh": map, "Hoàn": rings } : null;
}
function fillCanonCoreSpirit(p, key, part, today) {
  if (!p || !isNum(today)) return;
  const names = [...new Set([key, p['Họ tên']].filter((x) => typeof x === 'string' && x.trim()))];
  const first = (fn) => { for (const n of names) { const v = fn(n); if (v) return v; } return null; };
  if (!coreListOf(p).length) {
    const c = first((n) => canonCores(n, part, today));
    if (c) p['Long hạch'] = c;
  }
  if (p['Cực hạn giai vị'] == null && p['Cấp bậc Ma lực'] === 99) {
    const t = first((n) => canonPeak(n, part, today));
    if (t) p['Cực hạn giai vị'] = t;
  }
  for (const [wn, w] of entriesOf(p['Thần Khí'])) {
    if (!w || w['Hình thái'] === 'Huyết mạch' || (isObj(w['Khế ước linh']) && Object.keys(w['Khế ước linh']).length)) continue;
    const got = first((n) => canonSpirits(n, part, today, wn));
    if (!got) continue;
    const named = new Set((w['Ấn thức tỉnh'] || []).map((r) => (r && r['Khế ước linh'] && typeof r['Khế ước linh']['Tên gọi'] === 'string' ? r['Khế ước linh']['Tên gọi'].trim() : '')).filter(Boolean));
    if (named.size) {
      for (const k of Object.keys(got['Khế ước linh'])) if (!named.has(k)) delete got['Khế ước linh'][k];
      if (!Object.keys(got['Khế ước linh']).length) continue;
    }
    w['Khế ước linh'] = got['Khế ước linh'];
    for (const [sp, idx] of got['Hoàn']) for (const i of idx) { const r = w['Ấn thức tỉnh'][i - 1]; if (r && !r['Khế ước linh']) r['Khế ước linh'] = { "Tên gọi": sp }; }
  }
}

const MOVE_TIER = Object.freeze({ "Sơ thành": 0, "Tiểu thành": 1, "Đại thành": 2, "Viên mãn": 3 });
const moveRank = (x, at) => (MOVE_TIER[x && x['Độ thuần thục']] || 0) * 1e10 + (isNum(at) ? at : -1e9);
function canonMoves(name, part, today) {
  const out = [];
  for (const r of (HHL['Chiêu'] && HHL['Chiêu'][name]) || []) {
    if (r['Phần'] !== part || !hhlSeen(r['Từ'], today)) continue;
    let tier = null;
    for (const [k, t] of r['Thuần'] || []) if (hhlSeen(k, today)) tier = t;
    out.push([r['Tên'], {
      "Hạng mục": r['Hạng mục'] || 'Khác',
      "Loại hình": (r['Loại hình'] || []).slice(),
      "Hiệu quả": r['Hiệu quả'] || '',
      "Tiêu hao": r['Tiêu hao'] || '',
      "Hạn chế": null,
      "Độ thuần thục": tier || 'Sơ thành',
      "Người sáng tạo": r['Sáng tạo'] || null,
      "Chỗ dựa": r['Chỗ dựa'] || null,
    }, r['Từ']]);
  }
  return out.sort((x, y) => moveRank(y[1], y[2]) - moveRank(x[1], x[2]));
}
function fillCanonMoves(p, key, part, today, isHero, cap, taken) {
  if (!p || !isNum(today)) return;
  if (isHero && p['Chiêu nguyên tác đã bổ sung'] != null) return;
  if (isHero && !p['Thân phận nguyên tác']) { p['Chiêu nguyên tác đã bổ sung'] = []; return; }
  const done = new Set(p['Chiêu nguyên tác đã bổ sung'] || []), box = p['Tuyệt kỹ tự sáng'], max = isNum(cap) ? cap : Infinity;
  const names = isHero ? [p['Thân phận nguyên tác']] : [...new Set([key, p['Họ tên']].filter((x) => typeof x === 'string' && x.trim()))];
  let got = [];
  for (const n of names) { got = canonMoves(n, part, today); if (got.length) break; }
  const now = new Map(got.map(([mv, x, k]) => [mv, moveRank(x, k)]));
  for (const [mv, x, k] of got) {
    if (done.has(mv)) {
      const y = box[mv];
      if (!isHero && y && y['Độ thuần thục'] in MOVE_TIER && MOVE_TIER[x['Độ thuần thục']] > MOVE_TIER[y['Độ thuần thục']]) y['Độ thuần thục'] = x['Độ thuần thục'];
      continue;
    }
    if (mv in box || (taken && taken.has(mv))) { done.add(mv); continue; }
    if (Object.keys(box).length < max) { box[mv] = x; done.add(mv); continue; }
    if (isHero) { done.add(mv); continue; }
    let weak = null;
    for (const n of Object.keys(box)) if (done.has(n) && now.has(n) && (weak == null || now.get(n) < now.get(weak))) weak = n;
    if (weak != null && moveRank(x, k) > now.get(weak)) { delete box[weak]; box[mv] = x; done.add(mv); }
  }
  p['Chiêu nguyên tác đã bổ sung'] = [...done];
}

// ───────── Tu Hành Bạ (Hệ thống tính tiến độ tu luyện theo giờ từ v2.1, đồng bộ với Tiến độ tu vi %) ─────────
const XL = Object.freeze({
  "Khóa mục": Object.freeze({ "Thường khóa": 1, "Khổ tu": 1.25, "Sư thụ": 1.5, "Thực chiến": 1.75, "Mô phỏng": 2, "Thần huấn": 3 }),
  "Phẩm chất": Object.freeze({ "Phế": 0.6, "Phổ thông": 0.8, "Ưu tú": 0.9, "Đỉnh cấp": 1, "Thần cấp": 1.2, "Siêu Thần cấp": 1.5 }),
  "Môi trường": Object.freeze({ "Phổ thông": 1, "Mô phỏng": 2, "Cực hạn": 1.5, "Thần huấn": 3, "Khắc nghiệt": 0.6 }),
  "Thương thế": Object.freeze({
    "Thương nhẹ": [0.8, 0.9], "Trọng thương": [0.35, 0.5], "Tinh thần thấu chi": [0.5, 0.6],
    "Tinh thần suy sụp": [0, 0.1], "Hấp hối hoặc hôn mê": [0, 0.1], "Phong bế kinh mạch": [0, 0],
  }),
  "Mỗi năm": Object.freeze([[20, 3], [40, 2], [60, 1.6], [80, 1], [90, 0.6], [94, 0.3], [99, 0.12]]),
  "Giờ chuẩn": 5,
  "Long hạch": Object.freeze([1, 1.25, 1.6, 2]),
  "Gần đây": 5,
  "Giới hạn tích lũy": 200,
  "Trần cùng ngày": 16,
  "Trần mỗi ngày": 20,
  "Giờ ước tính": 5,
});
const XL_ACTS = Object.keys(XL['Khóa mục']);
const XL_ENVS = Object.keys(XL['Môi trường']);
const XL_RING_CAP = Object.freeze([423, 764, 1760, 5000, 12000, 20000, 50000, 65000, 100000]);
const xlSouls = (p) => Object.values((p && p['Thần Khí']) || {}).filter((w) => w && w['Hình thái'] !== 'Huyết mạch');
function xlEligible(p) {
  return !!p && p['Hình thái'] !== 'Thân thú' && !isTrueGod(p) && !(p['Thần đồ'] && p['Thần đồ']['Thần vị']) && Number.isInteger(p['Cấp bậc Ma lực']) && p['Cấp bậc Ma lực'] > 0 && p['Cấp bậc Ma lực'] <= 99;
}
const xlRings = (p) => xlSouls(p).map((w) => (Array.isArray(w['Ấn thức tỉnh']) ? w['Ấn thức tỉnh'].filter((r) => r && !r['Thần cấp']).length : 0));
const xlRingTotal = (p) => xlRings(p).reduce((a, b) => a + b, 0);
const xlCeiling = (p) => Math.min(99, 10 * (1 + Math.max(0, ...xlRings(p))));
function xlRingEnergyGain(r, idx) {
  if (!isObj(r) || r['Thần cấp']) return 0;
  const y = isNum(r['Niên hạn']) ? r['Niên hạn'] : null;
  const src = String(r['Nguồn gốc'] || '').trim();
  if (r['Cổ Long Vương'] === true || (y != null && y >= 200000) || (/hiến tế|献祭/iu.test(src) && y != null && y >= 10000)) return 3;
  const std = XL_RING_CAP[Math.min(Math.max(0, idx | 0), XL_RING_CAP.length - 1)];
  if ((y != null && (y >= 100000 || y >= 1.5 * std))
    || /vượt hạn|siêu hạn|thần ban|thần tứ|hiến tế|超限|神赐|献祭/iu.test(src)
    || (/khảo hạch|考核/iu.test(src) && y != null && y > std)) return 2;
  return 1;
}
function xlAddedRings(o, p) {
  if (!isObj(o) || !isObj(o['Thần Khí']) || !isObj(p) || !isObj(p['Thần Khí'])) return [];
  const out = [];
  for (const [wn, nw] of entriesOf(p['Thần Khí'])) {
    if (!nw || nw['Hình thái'] === 'Huyết mạch') continue;
    const ow = o['Thần Khí'][wn];
    const oldPlain = ow && Array.isArray(ow['Ấn thức tỉnh']) ? ow['Ấn thức tỉnh'].filter((r) => r && !r['Thần cấp']).length : 0;
    const newList = Array.isArray(nw['Ấn thức tỉnh']) ? nw['Ấn thức tỉnh'].filter((r) => r && !r['Thần cấp']) : [];
    for (let idx = oldPlain; idx < newList.length; idx += 1) out.push({ "Thần Khí": wn, ring: newList[idx], idx });
  }
  return out;
}
function xlHasExtraMiracle(reason) {
  if (!reason) return false;
  const stripped = String(reason)
    .replace(/(?:vượt hạn|siêu hạn|越限|超限)?(?:hấp thụ|dung hợp|săn giết|nhận được|ngưng tụ|đột phá|thăng cấp|khế ước|ban cho|吸收|融合|猎杀|获取|凝聚|突破|晋升|获得|契约|赋予|赐予)[^，,；;。＋+]*?(?:ấn thức tỉnh|khế ước linh|bình cảnh|dị năng giả|đại dị năng giả|hồn tôn|hồn tông|hồn vương|hồn đế|hồn thánh|hồn đấu la|phong hào đấu la|魂环|魂灵|瓶颈|魂师|大魂师|魂尊|魂宗|魂王|魂帝|魂圣|魂斗罗|封号斗罗)/giu, '')
    .replace(/(?:thần ban|thần tứ|hiến tế|cổ long vương|mười vạn năm|vạn năm|ngàn năm|trăm năm|神赐|献祭|凶兽|十万年|百万年|万年|千年|百年|十年|第[一二三四五六七八九1-9])(?:ấn thức tỉnh|khế ước linh|魂环|魂灵)/giu, '')
    .replace(/(?:tích lũy|bình cảnh|đột phá|quy đổi|liên thăng|蓄积|厚积薄发|积蓄|瓶颈|突破|兑现|连升|魂力激荡)/giu, '');
  return /thánh thảo|tiên phẩm|kỳ trân|linh dược|thần đan|tiên đan|đan dược|quân cờ ác quỷ|long hạch|thần khảo|hồng liên ma vương.*khảo|phần thưởng khảo hạch|quán đỉnh|truyền thừa|đốn ngộ|ban phúc|tứ phúc|sinh mệnh chi thủy|hoàng kim cổ thụ|long thần|thần hạch|kỳ nhung|huyền băng thảo|hạnh kiều sớ|uất kim hương|đoạn trường hồng|thu thủy lộ|ngọc cơ cốt|仙草|仙品|奇珍|灵药|神丹|仙丹|丹药|魂骨|魂核|神考|海神.*考|考核奖励|奖励.*(?:魂力|等级)|灌顶|传承|顿悟|赐福|生命之水|黄金古树|龙神|神核|奇茸|玄冰草|杏娇疏|郁金香|断肠红|秋水露|玉肌骨/iu.test(stripped);
}
function xlTalent(p) {
  const x = p['Ma lực tiên thiên'];
  if (!isNum(x)) return 1;
  return x <= 0 ? 0 : x <= 3 ? 0.5 : x <= 6 ? 0.8 : x <= 9 ? 0.9 : 1;
}
function xlQuality(p) {
  const qs = xlSouls(p).map((w) => XL['Phẩm chất'][w['Phẩm chất']]).filter(isNum);
  return qs.length ? Math.max(...qs) : XL['Phẩm chất']['Phổ thông'];
}
function xlCoreCount(p) {
  return coreListOf(p).filter((c) => isObj(c) && /^(?:Ngưng thành|Thoái biến)$/iu.test(String(c['Giai đoạn'] || '').trim())).length;
}
const xlCoreRate = (p) => XL['Long hạch'][Math.min(XL['Long hạch'].length - 1, xlCoreCount(p))];
function xlBase(level) {
  const row = XL['Mỗi năm'].find(([top]) => level <= top) || XL['Mỗi năm'][XL['Mỗi năm'].length - 1];
  return (row[1] * 100) / (XL['Giờ chuẩn'] * 365);
}
function xlArtRates(p) {
  const out = { speed: 0, auto: 0, recover: 0 };
  for (const a of Object.values((p && p['Bí pháp']) || {})) {
    const t = a && a['Nhãn bí pháp'];
    if (!isObj(t) || t['Đang vận chuyển'] === false) continue;
    if (isNum(t['Tăng tốc tu luyện'])) out.speed = Math.max(out.speed, t['Tăng tốc tu luyện']);
    if (isNum(t['Tự động tu luyện'])) out.auto = Math.max(out.auto, t['Tự động tu luyện']);
    if (isNum(t['Tăng tốc hồi Ma lực'])) out.recover = Math.max(out.recover, t['Tăng tốc hồi Ma lực']);
  }
  return out;
}
const XL_HURT = [
  ['Thương nhẹ', 'thương nhẹ|nhẹ thương|trầy xước nhẹ|xây xát nhẹ|ngoài da'],
  ['Trọng thương', 'trọng thương|nội thương nặng|kinh mạch tổn thương nặng'],
  ['Tinh thần thấu chi', 'tinh thần(?: lực)? thấu chi|kiệt sức tinh thần'],
  ['Tinh thần suy sụp', 'tinh thần(?: lực)? suy sụp'],
  ['Hấp hối hoặc hôn mê', 'hấp hối|hôn mê sâu'],
  ['Phong bế kinh mạch', 'phong mạch|phong bế kinh mạch|kinh mạch bị phong'],
];
function xlHealth(p) {
  const named = new Set();
  const texts = [...(Array.isArray(p['Thương thế']) ? p['Thương thế'] : []), ...entriesOf(p['Trạng thái hiệu lực']).filter(([, e]) => !(e && e['Tự động'])).map(([k]) => k)];
  for (const text of texts) {
    for (const phrase of String(text).split(/[,;、。]/u)) {
      if (/(?:đã khỏi|đã bình phục|đã giải trừ|đã hồi phục hoàn toàn|không còn)/iu.test(phrase)) continue;
      for (const [name, pat] of XL_HURT) {
        const rest = phrase.replace(new RegExp('(?:không phải|chưa từng|không bị|không có|vô|miễn dịch|tránh được)(?: qua)?\\s*(?:' + pat + ')', 'giu'), '');
        if (new RegExp(pat, 'iu').test(rest)) named.add(name);
      }
    }
  }
  const R = p['Tài nguyên'] || {};
  if (R['Khí huyết'] === 0) named.add('Hấp hối hoặc hôn mê');
  if (R['Tinh thần'] === 0) named.add('Tinh thần suy sụp');
  const names = [...named];
  return {
    names,
    active: names.length ? Math.min(...names.map((n) => XL['Thương thế'][n][0])) : 1,
    auto: names.length ? Math.min(...names.map((n) => XL['Thương thế'][n][1])) : 1,
  };
}
const xlEnv = (p) => (XL_ENVS.includes(p['Môi trường tu luyện']) ? p['Môi trường tu luyện'] : 'Phổ thông');
const xlPersonal = (p) => xlQuality(p) * xlTalent(p) * xlCoreRate(p) * (1 + xlArtRates(p).speed / 100);

const XL_CAPS = [50, 60, 70, 80, 90];
const XL_ELEM = [1.3, 1.45, 1.6, 1.8, 2];
const XL_FAC = Object.freeze({
  "Phòng Minh Tưởng Tụ Linh": { limits: [40, 50, 60, 70, 80], rates: [1.15, 1.25, 1.35, 1.5, 1.65] },
  "Khu Tu Luyện Mô Phỏng · Băng Hỏa Cực Cảnh": { limits: XL_CAPS, rates: XL_ELEM, affinity: /Băng|Hỏa|Lửa/iu },
  "Khu Tu Luyện Mô Phỏng · Phòng Trọng Lực Thiên Quân": { limits: [45, 55, 70, 80, 90], rates: [1.25, 1.4, 1.55, 1.75, 1.95], path: /Cường công|Phòng ngự|Bản thể/iu },
  "Khu Tu Luyện Mô Phỏng · Hồ Trọng Áp Thâm Hải": { limits: XL_CAPS, rates: [1.3, 1.45, 1.6, 1.75, 1.95], affinity: /Thủy|Nước|Đại dương|Hải dương/iu },
  "Khu Tu Luyện Mô Phỏng · Vách Lôi Đình Cửu Tiêu": { limits: XL_CAPS, rates: XL_ELEM, affinity: /Lôi|Sấm|Sét/iu },
  "Khu Tu Luyện Mô Phỏng · Hang Huyền Băng Cực Bắc": { limits: XL_CAPS, rates: [1.3, 1.45, 1.6, 1.8, 1.95], affinity: /Băng/iu, ultimate: true },
  "Khu Tu Luyện Mô Phỏng · Hang Dung Nham Liệt Dương": { limits: XL_CAPS, rates: [1.3, 1.45, 1.6, 1.8, 1.95], affinity: /Hỏa|Chí dương/iu, ultimate: true },
});
function xlFacility(state, key, p, level, name) {
  const S = state && state['Quyến thuộc'];
  if (!S || !S['Tên gọi']) return { rate: 1, why: 'Không có Quyến thuộc' };
  const f = S['Cơ sở vật chất'] && S['Cơ sở vật chất'][name];
  if (!f) return { rate: 1, why: `Quyến thuộc không có cơ sở “${name}”` };
  if (f['Trạng thái'] !== 'Bình thường') return { rate: 1, why: `Cơ sở “${name}” ${f['Trạng thái']}` };
  const tpl = f['Mẫu'] || name, rank = f['Cấp'];
  if (!Number.isInteger(rank) || rank < 1 || rank > 5) return { rate: 1, why: `Cấp bậc cơ sở “${name}” không nằm trong 1–5` };
  if (tpl === 'Vườn Tiên Thảo') return rank === 5 ? { rate: 1.3 } : { rate: 1, why: 'Vườn Tiên Thảo cấp 5 mới cộng tốc độ tu luyện' };
  const member = key === 'Nhân vật chính' ? { "Chức vị": S['Chức vị nhân vật chính'], "Quyền vị": S['Quyền vị nhân vật chính'] } : (S['Môn nhân'] && S['Môn nhân'][key]) || Object.values(S['Môn nhân'] || {}).find((m) => m && m['Hồ sơ'] === key);
  if (!member || ['Phản tông', 'Ngã xuống'].includes(member['Trạng thái'])) return { rate: 1, why: `${key} không phải môn nhân trong sổ` };
  if (tpl === 'Đỉnh Tĩnh Tu Trưởng Lão') {
    if (!/Trưởng lão|长老/iu.test(member['Chức vị'] || '') && member['Quyền vị'] !== 'Trưởng lão') return { rate: 1, why: 'Đỉnh Tĩnh Tu Trưởng Lão chỉ dành cho Trưởng lão' };
    if (rank === 1 && level >= 70) return { rate: 1.15 };
    return rank === 2 && level >= 80 ? { rate: 1.25 } : { rate: 1, why: 'Chưa đạt ngưỡng cấp bậc của Đỉnh Tĩnh Tu Trưởng Lão' };
  }
  const rule = XL_FAC[tpl];
  if (!rule) return { rate: 1, why: `“${name}” không phải cơ sở tu luyện` };
  if (level > rule.limits[rank - 1]) return { rate: 1, why: `“${name}” cấp ${rank} chỉ hỗ trợ dưới cấp ${rule.limits[rank - 1]}` };
  const souls = xlSouls(p);
  if (rule.path && !souls.some((w) => rule.path.test((w['Hình thái'] || '') + (w['Hệ'] || '')))) return { rate: 1, why: `“${name}” chỉ hợp hệ Cường công, Phòng ngự hoặc Thần Khí Bản thể` };
  if (rule.affinity) {
    const attrs = souls.flatMap((w) => w['Thuộc tính'] || []);
    const fit = attrs.some((a) => a && rule.affinity.test(a['Tên gọi'] || ''));
    const sea = tpl === 'Khu Tu Luyện Mô Phỏng · Hồ Trọng Áp Thâm Hải' && rank === 1 && (/Hải dị năng giả/iu.test(p['Thân phận'] || '') || souls.some((w) => (w['Nhãn'] || []).includes('Hải dị năng giả')));
    if (!fit && !sea) return { rate: 1, why: `“${name}” chỉ hợp Thần Khí thuộc tính tương ứng` };
    if (rule.ultimate && rank === 5 && attrs.some((a) => a && a['Cực chí'] && rule.affinity.test(a['Tên gọi'] || ''))) return { rate: 1.4 };
  }
  return { rate: rule.rates[rank - 1] };
}

const xl4 = (n) => Math.round((n + Number.EPSILON) * 1e4) / 1e4;
function xlBook(raw) {
  const b = isObj(raw) ? raw : {};
  return {
    "Điểm số": isNum(b['Điểm số']) && b['Điểm số'] > 0 ? Math.min(b['Điểm số'], XL['Giới hạn tích lũy']) : 0,
    "Tổng phút": isNum(b['Tổng phút']) && b['Tổng phút'] > 0 ? Math.round(b['Tổng phút']) : 0,
    "Phút tự động": isNum(b['Phút tự động']) && b['Phút tự động'] > 0 ? Math.round(b['Phút tự động']) : 0,
    "Số dư hồi khí": isNum(b['Số dư hồi khí']) ? clampN(b['Số dư hồi khí'], 0, 0.999) : 0,
    "Gần đây": Array.isArray(b['Gần đây']) ? b['Gần đây'].filter(isObj).slice(0, XL['Gần đây']) : [],
  };
}
function xlCash(book, level, cap) {
  if (book['Điểm số'] > XL['Giới hạn tích lũy']) book['Điểm số'] = XL['Giới hạn tích lũy'];
  const room = Math.max(0, cap - level);
  const n = Math.min(room, Math.floor((book['Điểm số'] + 1e-9) / 100));
  book['Điểm số'] = Math.max(0, book['Điểm số'] - n * 100);
  return level + n;
}
function xlGain(book, p, level, mins, weight, cap) {
  level = xlCash(book, level, cap);
  const mult = xlQuality(p) * xlTalent(p) * xlCoreRate(p);
  let left = mins, added = 0;
  for (let guard = 0; left > 1e-9 && guard < 200; guard += 1) {
    const rate = (xlBase(level) * mult * (typeof weight === 'function' ? weight(level) : weight)) / 60;
    if (!(rate > 0)) break;
    const blocked = level >= cap;
    if (blocked) {
      const roomPts = Math.max(0, XL['Giới hạn tích lũy'] - book['Điểm số']);
      if (roomPts <= 1e-9) { book['Điểm số'] = Math.min(book['Điểm số'], XL['Giới hạn tích lũy']); break; }
      const used = Math.min(left, roomPts / rate);
      book['Điểm số'] = Math.min(XL['Giới hạn tích lũy'], book['Điểm số'] + used * rate);
      added += used * rate;
      left -= used;
      break;
    }
    const used = Math.min(left, (100 - book['Điểm số']) / rate);
    book['Điểm số'] += used * rate; added += used * rate; left -= used;
    if (book['Điểm số'] >= 100 - 1e-9) { book['Điểm số'] = Math.max(0, book['Điểm số'] - 100); level += 1; } else break;
  }
  return { level, added };
}
function xlLog(book, row) {
  book['Gần đây'].unshift(row);
  book['Gần đây'] = book['Gần đây'].slice(0, XL['Gần đây']);
}
const xlHours = (m) => Math.round((m / 60) * 100) / 100;
function xlTime(s) {
  const m = /^(\d{1,2})[:：](\d{2})$/u.exec(String(s == null ? '' : s).trim());
  return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
}
const xlFmtTime = (s) => { const n = xlTime(s); return n == null ? null : String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
function xlElapsed(prevT, nextT) {
  const a = prevT && fullDateKey(prevT['Ngày giới ngoại']), b = nextT && fullDateKey(nextT['Ngày giới ngoại']);
  if (a == null || b == null) return null;
  const days = dayNo(b) - dayNo(a);
  const ta = xlTime(prevT['Thời khắc giới ngoại']), tb = xlTime(nextT['Thời khắc giới ngoại']);
  if (ta != null && tb != null) return { minutes: days * 1440 + tb - ta, days, sure: true };
  return { minutes: days * 1440, days, sure: false };
}
function xlBestQuality(p) {
  let best = null;
  for (const w of xlSouls(p)) if (isNum(XL['Phẩm chất'][w['Phẩm chất']]) && (!best || XL['Phẩm chất'][w['Phẩm chất']] > XL['Phẩm chất'][best])) best = w['Phẩm chất'];
  return best || 'Phổ thông';
}
function xlEstimate(p) {
  const b = p['Tu Hành Bạ'];
  if (!isObj(b) || !xlEligible(p)) return null;
  const level = p['Cấp bậc Ma lực'], cap = xlCeiling(p);
  const env = XL['Môi trường'][xlEnv(p)], h = xlHealth(p), arts = xlArtRates(p);
  const course = env < 1 ? env : Math.max(1, env);
  const perDay = xlBase(level) * xlPersonal(p) * (XL['Giờ ước tính'] * course * h.active + (24 - XL['Giờ ước tính']) * (arts.auto / 100) * env * h.auto);
  const parts = [`Thần Khí ${xlBestQuality(p)} ${xlQuality(p)}`, `Tiên thiên${isNum(p['Ma lực tiên thiên']) ? ' ' + p['Ma lực tiên thiên'] + ' cấp' : ''} ${xlTalent(p)}`];
  const cores = xlCoreCount(p);
  if (cores) parts.push(`Long hạch ${cores} viên ${xlCoreRate(p)}`);
  if (arts.speed) parts.push(`Bí pháp tăng tốc +${arts.speed}%`);
  if (arts.auto) parts.push(`Bí pháp tự vận chuyển ${arts.auto}%`);
  if (env !== 1) parts.push(`Môi trường ${xlEnv(p)} ${env}`);
  if (h.names.length) parts.push(`${h.names.join(', ')} ×${h.active}`);
  const days = (n) => (perDay > 0 ? Math.max(1, Math.round(n / perDay)) : null);
  if (level >= 99) return { "Ngưỡng": 99, "Ngày mỗi cấp": null, "Ngày lên cấp sau": null, "Giải thích": 'Đã đạt cấp 99: chưa có Thần vị không thể tăng thêm' };
  return {
    "Ngưỡng": level >= cap ? cap : null,
    "Ngày mỗi cấp": days(100),
    "Ngày lên cấp sau": level >= cap ? null : days(Math.max(0, 100 - b['Điểm số'])),
    "Giải thích": parts.join(' × '),
  };
}
function xlSyncXpToHero(p, book) {
  if (!p) return;
  const L = p['Cấp bậc Ma lực'];
  if (!isNum(L) || isTrueGod(p)) { p['Tiến độ tu vi'] = null; return; }
  if (L >= 99) { p['Tiến độ tu vi'] = 100; return; }
  const cap = heroBottleneck(p);
  const pts = Math.max(0, Math.round(book ? book['Điểm số'] : 0));
  p['Tiến độ tu vi'] = L >= cap ? clampN(pts, 0, 300) : clampN(pts, 0, 99);
}
function xlBookHasData(raw) {
  if (!isObj(raw)) return false;
  return (isNum(raw['Điểm số']) && raw['Điểm số'] > 0) || (isNum(raw['Tổng phút']) && raw['Tổng phút'] > 0)
    || (isNum(raw['Phút tự động']) && raw['Phút tự động'] > 0) || (Array.isArray(raw['Gần đây']) && raw['Gần đây'].some(isObj));
}
function xlFinish(p, isHero, syncXp = true) {
  if (!p) return;
  if (isHero && !xlEligible(p)) { delete p['Tu Hành Bạ']; return; }
  if (isHero && (!isObj(p['Tu Hành Bạ']) || (!xlBookHasData(p['Tu Hành Bạ']) && isNum(p['Tiến độ tu vi']) && p['Tiến độ tu vi'] > 0))) {
    const legacyXp = isNum(p['Tiến độ tu vi']) && p['Tiến độ tu vi'] > 0 ? p['Tiến độ tu vi'] : 0;
    p['Tu Hành Bạ'] = xlBook({ "Điểm số": legacyXp });
  }
  if (!isObj(p['Tu Hành Bạ'])) { delete p['Tu Hành Bạ']; return; }
  const b = xlBook(p['Tu Hành Bạ']);
  b['Điểm số'] = xl4(b['Điểm số']);
  b['Ước tính'] = xlEstimate({ ...p, "Tu Hành Bạ": b });
  p['Tu Hành Bạ'] = b;
  if (isHero && (syncXp || !isNum(p['Tiến độ tu vi']) || p['Tiến độ tu vi'] <= Math.round(b['Điểm số']))) xlSyncXpToHero(p, b);
}
function xlTicketRows(next) {
  const raw = next && next['Khóa đơn'];
  return (Array.isArray(raw) ? raw : []).filter(isObj);
}
function xlWho(next, who) {
  const w = String(who == null ? '' : who).trim();
  if (!w || w === 'Nhân vật chính' || w === '主角' || (next['Nhân vật chính'] && w === next['Nhân vật chính']['Họ tên'])) return 'Nhân vật chính'; // 角色
  if (next['Nhân vật'] && next['Nhân vật'][w]) return w;
  const hit = Object.entries(next['Nhân vật'] || {}).find(([, p]) => p && (p['Họ tên'] === w || p['Xưng hô'] === w));
  return hit ? hit[0] : null;
}
function settleTraining(prev, next, opts = {}) {
  const extRepair = !!(opts && opts.externalRepair);
  const narrativeOnly = opts.narrativeOnly != null ? !!opts.narrativeOnly : !!(next && next['Nâng cấp tự sự'] === true);
  const log = [], notes = [];
  let refresh = false;
  if (!isObj(next) || !isObj(next['Nhân vật chính'])) return { log, refresh };
  const rows = xlTicketRows(next);
  next['Khóa đơn'] = [];
  if (opts.syncNarrativeFlag) {
    if (narrativeOnly) next['Nâng cấp tự sự'] = true;
    else delete next['Nâng cấp tự sự'];
  } else if (next['Nâng cấp tự sự'] !== true) {
    delete next['Nâng cấp tự sự'];
  }
  if (narrativeOnly) {
    const heroName = next['Nhân vật chính']['Họ tên'], oldHeroName = isObj(prev) && isObj(prev['Nhân vật chính']) ? prev['Nhân vật chính']['Họ tên'] : '';
    const swapped = !!(oldHeroName && heroName && oldHeroName !== heroName);
    if (swapped && isObj(next['Nhân vật']) && next['Nhân vật'][oldHeroName] && isObj(prev['Nhân vật chính']['Tu Hành Bạ'])) {
      next['Nhân vật'][oldHeroName]['Tu Hành Bạ'] = xlBook(prev['Nhân vật chính']['Tu Hành Bạ']);
    }
    for (const key of ['Nhân vật chính', ...Object.keys(next['Nhân vật'] || {})]) {
      const hero = key === 'Nhân vật chính';
      const p = hero ? next['Nhân vật chính'] : next['Nhân vật'][key];
      if (!isObj(p)) continue;
      delete p['Lý do tăng cấp'];
      let o = isObj(prev) ? (hero ? prev['Nhân vật chính'] : prev['Nhân vật'] && prev['Nhân vật'][key]) : null;
      if (hero && swapped) o = (prev && prev['Nhân vật'] && prev['Nhân vật'][heroName]) || null;
      const hadBook = isObj(o && o['Tu Hành Bạ']) || (!hero && swapped && key === oldHeroName && isObj(p['Tu Hành Bạ']));
      if (hadBook) p['Tu Hành Bạ'] = xlBook(o && isObj(o['Tu Hành Bạ']) ? o['Tu Hành Bạ'] : p['Tu Hành Bạ']);
      else if (!hero) delete p['Tu Hành Bạ'];
      xlFinish(p, hero);
    }
    return { log, refresh };
  }
  if (!isObj(prev) || !isObj(prev['Nhân vật chính'])) {
    if (rows.length) notes.push('Khóa đơn ngay lượt khai cuộc chưa kết toán: Tu Hành Bạ bắt đầu ghi từ lượt tiếp theo.');
    for (const n of notes) sbcNote(n);
    return { log, refresh };
  }
  const T0 = prev['Thời không'] || {}, T1 = next['Thời không'] || {};
  const span = xlElapsed(T0, T1);
  const crossed = T0['Phần hiện tại'] && T1['Phần hiện tại'] && T0['Phần hiện tại'] !== T1['Phần hiện tại'];
  const today = T1['Ngày giới ngoại'] || '';
  if (span && span.minutes < 0) notes.push('Ngày giới ngoại (hoặc Thời khắc giới ngoại) lùi so với lượt trước: lượt này không kết toán tu luyện; thời gian chỉ tiến lên, việc trong cùng ngày hãy ghi Thời khắc giới ngoại.');
  const elapsed = span && span.minutes >= 0 && !crossed ? span : null;

  const byKey = new Map();
  for (const r of rows) {
    const key = xlWho(next, r['Ai']);
    if (!key) { notes.push(`Nhân vật “${r['Ai']}” trong Khóa đơn chưa có hồ sơ: hãy lập hồ sơ trước rồi mới báo khóa tu.`); continue; }
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(r);
  }

  const heroName = next['Nhân vật chính']['Họ tên'], oldHeroName = prev['Nhân vật chính']['Họ tên'];
  const swapped = !!(oldHeroName && heroName && oldHeroName !== heroName);
  if (swapped && isObj(next['Nhân vật']) && next['Nhân vật'][oldHeroName] && isObj(prev['Nhân vật chính']['Tu Hành Bạ'])) {
    next['Nhân vật'][oldHeroName]['Tu Hành Bạ'] = xlBook(prev['Nhân vật chính']['Tu Hành Bạ']);
  }

  const keys = ['Nhân vật chính', ...Object.keys(next['Nhân vật'] || {})];
  for (const key of keys) {
    const hero = key === 'Nhân vật chính';
    const p = hero ? next['Nhân vật chính'] : next['Nhân vật'][key];
    if (!isObj(p)) continue;
    let o = hero ? prev['Nhân vật chính'] : prev['Nhân vật'] && prev['Nhân vật'][key];
    if (hero && swapped) o = (prev['Nhân vật'] && prev['Nhân vật'][heroName]) || null;
    const guard = hero && !swapped && !!oldHeroName && !extRepair;
    const reason = typeof p['Lý do tăng cấp'] === 'string' ? p['Lý do tăng cấp'].trim() : '';
    delete p['Lý do tăng cấp'];

    const prevBookRaw = xlBookHasData(o && o['Tu Hành Bạ']) ? o['Tu Hành Bạ']
      : (hero && o && isNum(o['Tiến độ tu vi']) && o['Tiến độ tu vi'] > 0) ? { "Điểm số": o['Tiến độ tu vi'] }
      : (!hero && swapped && key === oldHeroName && xlBookHasData(p['Tu Hành Bạ'])) ? p['Tu Hành Bạ']
      : (isObj(o && o['Tu Hành Bạ']) ? o['Tu Hành Bạ'] : null);
    const hadBook = isObj(o && o['Tu Hành Bạ']) || (!hero && swapped && key === oldHeroName && isObj(p['Tu Hành Bạ'])) || !!(hero && prevBookRaw);
    const book = xlBook(prevBookRaw);
    const lines = byKey.get(key) || [];
    const who = hero ? `Nhân vật chính${heroName ? ' (' + heroName + ')' : ''}` : key;
    if (!xlEligible(p)) {
      if (lines.length) notes.push(`${who} không thuộc phạm vi tu luyện phàm trần (Thân thú, đã có Thần vị/Thần giai hoặc cấp ngoài 1–99): không kết toán Khóa đơn.`);
      if (hadBook) p['Tu Hành Bạ'] = book; else delete p['Tu Hành Bạ'];
      if (hero) xlSyncXpToHero(p, null);
      xlFinish(p, hero);
      continue;
    }

    const L0 = o && isNum(o['Cấp bậc Ma lực']) ? o['Cấp bậc Ma lực'] : null, La = p['Cấp bậc Ma lực'];
    let level = La, touched = hadBook || hero, resetFrom = null;
    const capNow = xlCeiling(p);
    const addedRings = xlAddedRings(o, p);
    const ringsUp = addedRings.length > 0;

    if (L0 != null && ringsUp && !extRepair && (guard || La === L0)) {
      const ringGain = addedRings.reduce((sum, x) => sum + xlRingEnergyGain(x.ring, x.idx), 0);
      const afterRing = Math.min(capNow, L0 + ringGain);
      const detLevel = xlCash(book, afterRing, capNow);
      const cashed = detLevel - afterRing;
      const extraMiracle = guard && xlHasExtraMiracle(reason);
      if (extraMiracle && La > detLevel) {
        level = Math.min(capNow, La);
        xlLog(book, { "Ngày tháng": today, "Loại hình": 'Sự kiện', "Giờ": null, "Điểm số": null, "Giải thích": `Cấp ${L0}→${level}: Hấp thụ Ấn thức tỉnh +${afterRing - L0}${cashed > 0 ? ` · tích lũy +${cashed}` : ''}, kèm ${reason}` });
      } else {
        level = detLevel;
        xlLog(book, { "Ngày tháng": today, "Loại hình": 'Sự kiện', "Giờ": null, "Điểm số": null, "Giải thích": `Cấp ${L0}→${level}: Hấp thụ Ấn thức tỉnh +${afterRing - L0} cấp${cashed > 0 ? `, quy đổi tích lũy +${cashed} cấp` : ''}` });
        if (guard && La !== L0 && La !== level) {
          notes.push(`${who} hấp thụ Ấn thức tỉnh lượt này được kết toán cố định theo phẩm chất hoàn (+${afterRing - L0} cấp) và tích lũy bình cảnh (+${cashed} cấp) thành cấp ${level} (AI ghi cấp ${La} đã được hiệu chỉnh).`);
        }
      }
      touched = true;
    } else if (L0 != null && La !== L0) {
      if (La > L0 && guard && !extRepair && !reason && !ringsUp) {
        level = L0;
        resetFrom = La;
        log.push(`${who} tăng cấp ${L0}→${La} không có lý do, hoàn nguyên`);
      } else if (touched || reason) {
        xlLog(book, { "Ngày tháng": today, "Loại hình": 'Sự kiện', "Giờ": null, "Điểm số": null, "Giải thích": `Cấp ${L0}→${La}: ${reason || (extRepair ? 'Sửa save ngoài' : ringsUp ? 'Hấp thụ Ấn thức tỉnh' : La < L0 ? 'Giảm cấp' : 'Theo chính văn')}` });
        touched = true;
      }
    }
    const prevXp = isNum(o && o['Tiến độ tu vi']) ? o['Tiến độ tu vi'] : Math.round(book['Điểm số']);
    if (hero && L0 != null && level === L0 && isNum(p['Tiến độ tu vi']) && p['Tiến độ tu vi'] > prevXp) {
      const rawAdd = p['Tiến độ tu vi'] - prevXp;
      if (reason) {
        book['Điểm số'] += rawAdd;
        xlLog(book, { "Ngày tháng": today, "Loại hình": 'Sự kiện', "Giờ": null, "Điểm số": xl4(rawAdd), "Giải thích": reason });
        touched = true;
      } else if (!lines.length) {
        const addXp = Math.min(20, rawAdd);
        book['Điểm số'] += addXp;
        xlLog(book, { "Ngày tháng": today, "Loại hình": 'Tu luyện', "Giờ": null, "Điểm số": xl4(addXp), "Giải thích": 'Đồng bộ từ Tiến độ tu vi' });
        touched = true;
      }
    }

    const env = xlEnv(p), envF = XL['Môi trường'][env];
    const health = o ? [xlHealth(o), xlHealth(p)].sort((a, b) => b.active - a.active)[0] : xlHealth(p);
    const speed = 1 + xlArtRates(p).speed / 100;
    const cap = xlCeiling(p);
    const segs = [];
    for (const r of lines) {
      const act = XL_ACTS.includes(r['Khóa mục']) ? r['Khóa mục'] : 'Thường khóa';
      let mins = 0;
      if (isNum(r['Mỗi ngày']) && r['Mỗi ngày'] > 0) {
        const per = Math.min(r['Mỗi ngày'], XL['Trần mỗi ngày']);
        const days = isNum(r['Số ngày']) && r['Số ngày'] > 0 ? r['Số ngày'] : elapsed && elapsed.days > 0 ? elapsed.days : 1;
        mins = per * days * 60;
        if (r['Mỗi ngày'] > XL['Trần mỗi ngày']) notes.push(`${who} báo tu luyện ${r['Mỗi ngày']} giờ/ngày quá cao, tính theo trần ${XL['Trần mỗi ngày']} giờ.`);
      } else if (isNum(r['Số giờ']) && r['Số giờ'] > 0) mins = r['Số giờ'] * 60;
      if (!(mins > 0)) { notes.push(`${who} có một đoạn Khóa đơn thiếu thời lượng (Số giờ hoặc Mỗi ngày + Số ngày): bỏ qua.`); continue; }
      segs.push({ act, mins, facility: typeof r['Cơ sở'] === 'string' && r['Cơ sở'].trim() ? r['Cơ sở'].trim() : null });
    }

    let active = segs.reduce((a, s) => a + s.mins, 0);
    const room = elapsed ? (elapsed.sure || elapsed.days > 0 ? elapsed.minutes : XL['Trần cùng ngày'] * 60) : 0;
    if (active > 0 && !elapsed) {
      notes.push(span && span.minutes < 0 ? `${who}: Khóa đơn không ghi vì thời gian giới ngoại bị lùi.` : crossed ? `${who}: Khóa đơn không ghi vì lượt này chuyển phần.` : `${who}: Khóa đơn không ghi vì Ngày giới ngoại chưa viết đủ đến ngày.`);
      segs.length = 0; active = 0;
    } else if (active > room) {
      const k = room / active;
      for (const s of segs) s.mins *= k;
      notes.push(`${who} lượt này báo ${xlHours(active)} giờ tu luyện, vượt quá thời gian giới ngoại trôi qua (${xlHours(room)} giờ${elapsed.sure || elapsed.days > 0 ? '' : ', cùng ngày không ghi Thời khắc giới ngoại tính tối đa ' + XL['Trần cùng ngày'] + ' giờ'}), đã nén theo tỷ lệ về ${xlHours(room)} giờ.`);
      active = room;
    }

    for (const s of segs) {
      let weight, label = env;
      const course = XL['Khóa mục'][s.act];
      if (s.facility) {
        const baseW = s.act === 'Mô phỏng' ? XL['Khóa mục']['Thường khóa'] : course;
        weight = (lv) => {
          const f = xlFacility(next, key, p, lv, s.facility);
          return Math.max(baseW, f.rate) * Math.min(1, envF) * speed * health.active;
        };
        const f0 = xlFacility(next, key, p, level, s.facility);
        if (f0.rate === 1 && f0.why) notes.push(`${who} bế quan tại “${s.facility}”: ${f0.why}, tính theo ${s.act} thường.`);
        label = 'Quyến thuộc·' + s.facility;
      } else {
        weight = (envF < 1 ? course * envF : Math.max(course, envF)) * speed * health.active;
      }
      const g = xlGain(book, p, level, s.mins, weight, cap);
      level = g.level;
      book['Tổng phút'] += Math.round(s.mins);
      xlLog(book, { "Ngày tháng": today, "Loại hình": s.act, "Giờ": xlHours(s.mins), "Điểm số": xl4(g.added), "Giải thích": [label, ...health.names].join(' · ') });
      touched = true;
    }

    const arts = xlArtRates(p);
    if (elapsed && arts.auto > 0) {
      const autoMins = Math.max(0, (elapsed.sure || elapsed.days > 0 ? elapsed.minutes : 0) - active);
      if (autoMins > 0) {
        const g = xlGain(book, p, level, autoMins, (arts.auto / 100) * envF * speed * health.auto, cap);
        level = g.level;
        book['Tổng phút'] += Math.round(autoMins);
        book['Phút tự động'] += Math.round(autoMins);
        xlLog(book, { "Ngày tháng": today, "Loại hình": 'Tự động tu luyện', "Giờ": xlHours(autoMins), "Điểm số": xl4(g.added), "Giải thích": [env, ...health.names].join(' · ') });
        touched = true;
      }
    }

    if (elapsed && arts.recover > 0 && p['Tài nguyên'] && isNum(p['Tài nguyên']['Ma lực'])) {
      const raw = book['Số dư hồi khí'] + ((elapsed.sure || elapsed.days > 0 ? elapsed.minutes : 0) / 60) * arts.recover;
      const whole = Math.floor(raw + 1e-9);
      book['Số dư hồi khí'] = clampN(raw - whole, 0, 0.999);
      const top = isNum(p['Tài nguyên']['Ma lực tối đa']) ? p['Tài nguyên']['Ma lực tối đa'] : Infinity;
      if (whole > 0 && p['Tài nguyên']['Ma lực'] < top) { p['Tài nguyên']['Ma lực'] = Math.min(top, p['Tài nguyên']['Ma lực'] + whole); refresh = true; }
      if (p['Tài nguyên']['Ma lực'] >= top) book['Số dư hồi khí'] = 0;
      touched = true;
    }

    level = xlCash(book, level, cap);
    if (resetFrom != null) {
      const got = level > L0 ? `theo Khóa đơn kết toán thành cấp ${level}` : `vẫn giữ cấp ${L0} (Tiến độ tu vi ${Math.floor(book['Điểm số'])}/100)`;
      notes.push(`${who} ghi nhận cấp bậc Ma lực thành ${resetFrom} nhưng thiếu Lý do tăng cấp: cấp do tu luyện do Tu Hành Bạ kết toán theo Khóa đơn, ${got}. Khi tăng cấp nhờ sự kiện (hấp thụ Ấn thức tỉnh, Thánh thảo, hiến tế, Thần khảo, truyền thừa), hãy ghi kèm /Nhân vật chính/Lý do tăng cấp trong cùng lượt.`);
    }
    if (level !== La) { p['Cấp bậc Ma lực'] = level; refresh = true; log.push(`${who} Cấp bậc Ma lực ${La}→${level}`); }
    if (hero) { xlSyncXpToHero(p, book); refresh = true; }
    if (touched) p['Tu Hành Bạ'] = book; else delete p['Tu Hành Bạ'];
    xlFinish(p, hero);
  }
  for (const n of notes) sbcNote(n);
  return { log, refresh };
}

function buildSchema(z) {
  const pre = (fn, s) => z.preprocess(fn, s);

  const S = (def = '') => pre((v) => (v == null ? def : typeof v === 'number' || typeof v === 'boolean' ? String(v) : v), z.string()).catch(def);
  const SN = () => pre((v) => {
    if (v == null) return null;
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string' && NULL_WORD.test(v.trim())) return null;
    return v;
  }, z.string().nullable()).catch(null);
  const Cut = (n) => S().transform((x) => { const a = [...x]; return a.length > n ? a.slice(0, n).join('') : x; });
  const CutN = (n) => SN().transform((x) => { if (x == null) return null; const a = [...x]; return a.length > n ? a.slice(0, n).join('') : x; });
  const CutOpt = (n) => pre((v) => {
    if (v == null) return undefined;
    const raw = typeof v === 'string' ? v.trim() : (typeof v === 'number' || typeof v === 'boolean') ? String(v).trim() : '';
    if (!raw || NULL_WORD.test(raw)) return undefined;
    if (n == null) return raw;
    const a = [...raw];
    return a.length > n ? a.slice(0, n).join('') : raw;
  }, z.string().optional()).catch(undefined);
  const N = (def, lo = -Infinity, hi = Infinity, round = false) => pre((v) => (v == null || v === '' ? def : parseAmount(v)), z.number())
    .transform((n) => clampN(round ? Math.round(n) : n, lo, hi)).catch(def);
  const NN = (lo = -Infinity, hi = Infinity, round = false) => pre((v) => {
    if (v == null || (typeof v === 'string' && NULL_WORD.test(v.trim()))) return null;
    return parseAmount(v);
  }, z.number().nullable()).transform((n) => (n == null ? null : clampN(round ? Math.round(n) : n, lo, hi))).catch(null);
  const B = (def = false) => pre((v) => {
    if (typeof v === 'boolean') return v;
    if (v == null) return def;
    const s = String(v).trim();
    if (YES.test(s)) return true;
    if (NO.test(s)) return false;
    return def;
  }, z.boolean()).catch(def);
  const E = (list, def, table) => pre((v) => (v == null || v === '' ? def : table ? aliasOf(table, v) : String(v).trim()), z.enum(list)).catch(def);
  const EN = (list, table) => pre((v) => (v == null || (typeof v === 'string' && NULL_WORD.test(v.trim())) ? null : table ? aliasOf(table, v) : String(v).trim()), z.enum(list).nullable()).catch(null);
  // Mảng chuỗi; khi có split thì tách cả chuỗi theo dấu phân cách
  const SA = (split) => pre((v) => {
    if (v == null) return [];
    if (Array.isArray(v)) return v.filter((x) => x != null && x !== '').map((x) => (isObj(x) ? x['Tên gọi'] || JSON.stringify(x) : String(x)));
    if (typeof v === 'string') { const s = v.trim(); if (!s || NULL_WORD.test(s)) return []; return split ? s.split(split).map((x) => x.trim()).filter(Boolean) : [s]; }
    if (isObj(v)) return Object.keys(v);
    return [String(v)];
  }, z.array(z.string())).catch([]);
  // Mảng đối tượng; khi single(v) đúng thì coi đối tượng đơn lẻ là một mục; coerce chuyển chuỗi v.v. thành đối tượng
  const A = (item, { single = () => false, coerce = null } = {}) => pre((v) => {
    if (v == null) return [];
    let list = Array.isArray(v) ? v : isObj(v) ? (single(v) ? [v] : Object.values(v)) : [v];
    if (coerce) list = list.map((x) => (isObj(x) ? x : coerce(x)));
    return list.filter(isObj);
  }, z.array(item)).catch([]);
  // Từ điển lấy tên làm khóa
  const R = (item, { keys = ['Tên gọi', 'Họ tên', 'Tên'], coerce = null } = {}) => pre((v) => {
    if (v == null || typeof v === 'string') return {};
    const o = arrToRecord(v, keys);
    if (!isObj(o)) return {};
    const out = {};
    for (const [k, x] of Object.entries(o)) {
      const y = isObj(x) ? x : coerce ? coerce(x) : null;
      if (isObj(y)) out[String(k).trim()] = y;
    }
    return out;
  }, z.record(z.string(), item)).catch({});
  const RN = (lo = -Infinity, hi = Infinity) => pre((v) => {
    if (!isObj(v)) return {};
    const out = {};
    for (const [k, x] of Object.entries(v)) { const n = parseAmount(x); if (n != null) out[k] = n; }
    return out;
  }, z.record(z.string(), z.number().transform((n) => clampN(n, lo, hi)))).catch({});
  const O = (shape, rename) => pre((v) => (isObj(v) ? (rename ? renameKeys(v, rename) : v) : {}), z.object(shape));
  const ON = (shape, coerce) => pre((v) => {
    if (isObj(v)) return v;
    if (coerce && v != null && !(typeof v === 'string' && NULL_WORD.test(v.trim()))) return coerce(v);
    return null;
  }, z.object(shape).nullable()).catch(null);
  const DV = () => pre(() => null, z.any()); // Chỗ giữ chỗ trường dẫn xuất: đặt trống trước, tính lại trong finishRoot

  // ── Cấu trúc nhỏ ──
  const Skill = O({ "Tên gọi": S(), "Loại hình": SA(/[、，,/]/u), "Hiệu quả": S(), "Tiêu hao": S() });
  const Ring = O({
    "Tên thiên phú": S(), "Độ thuần thục": S('Sơ thành'), "Chi tiết nguồn gốc": SN(),
    "Niên hạn": NN(0, 1e8, true), "Nguồn gốc": S('Tự luyện tập'), "Sinh vật thần thoại nguồn gốc": SN(), "Cổ Long Vương": B(), "Màu đặc biệt": SN(), "Thần cấp": B(),
    "Màu sắc": DV(), "Vân vàng": DV(),
    "Khế ước linh": ON({ "Tên gọi": S() }, (v) => ({ "Tên gọi": String(v) })),
    "Thức kỹ": A(Skill, { single: (v) => 'Tên gọi' in v || 'Hiệu quả' in v }),
  });
  const Attr = O({ "Tên gọi": S(), "Cực chí": B() });
  const coerceAttr = (v) => {
    const s = String(v).trim();
    const m = s.match(/^(?:cực chí(?: chi)?|cực hạn|cực trí)\s*(.+)$/iu);
    return m ? { "Tên gọi": m[1].trim(), "Cực chí": true } : { "Tên gọi": s, "Cực chí": false };
  };
  const Soul = O({
    "Hình thái": E(['Thần Khí Vũ Trang', 'Thần Khí Sinh Linh', 'Thần Khí Kết Giới', 'Thần Khí Nguyên Tố', 'Đặc Tính Chủng Tộc', 'Longinus Thánh Tích', 'Huyết mạch'], 'Thần Khí Vũ Trang', ALIAS['Hình thái Thần Khí']),
    "Nhãn": SA(/[、，,]/u),
    "Thuộc tính": A(Attr, { single: (v) => 'Tên gọi' in v, coerce: coerceAttr }),
    "Phẩm chất": E(['Phế', 'Phổ thông', 'Ưu tú', 'Đỉnh cấp', 'Thần cấp', 'Siêu Thần cấp'], 'Phổ thông', ALIAS['Phẩm chất']),
    "Nhận được": O({ "Phương thức": S('Tiên thiên thức tỉnh'), "Ngày tháng": SN() }, { "Cách thức": 'Phương thức', "Ngày nhận": 'Ngày tháng', "方式": 'Phương thức', "日期": 'Ngày tháng' }),
    "Hệ": S(),
    "Giới thiệu": CutOpt(),
    "Cấm Thủ Hóa": E(['Chưa sở hữu', 'Có thể dùng', 'Đang triển khai'], 'Chưa sở hữu', ALIAS['Chân thân']),
    "Đang sử dụng": B(),
    "Tiến hóa": ON({ "Từ": S() }, (v) => ({ "Từ": String(v) })),
    "Ấn thức tỉnh": A(Ring, { single: (v) => ('Niên hạn' in v || 'Tên thiên phú' in v || 'Độ thuần thục' in v) }),
    "Khế ước linh": R(O({
      "Niên hạn": NN(0, 1e8, true),
      "Chủng tộc": S(),
      "Cổ Long Vương": B(),
      "Nguồn gốc": SN().optional(),
      "Có ý thức": B().nullable().optional(),
      "Trạng thái": S('Bình thường').optional(),
      "Năng lực thiên phú": pre((v) => {
        if (v == null) return '';
        if (typeof v === 'string') { const s = v.trim(); return !s || NULL_WORD.test(s) ? '' : s; }
        if (Array.isArray(v)) return v.map((x) => (isObj(x) ? [x['Tên gọi'] || x.名称, x['Hiệu quả'] || x.效果].filter(Boolean).join(': ') : String(x ?? '').trim())).filter(Boolean).join('; ');
        if (isObj(v)) return Object.entries(v).map(([k, x]) => `${k}: ${isObj(x) ? (x['Hiệu quả'] || x.效果 || JSON.stringify(x)) : String(x ?? '')}`).join('; ');
        return String(v);
      }, z.string()).catch(''),
      "Cung cấp Ấn thức tỉnh": SA(/[、，,；;]/u),
      "Chiến lực bản thể": SN(),
      "Kỹ năng": A(Skill, { single: (v) => 'Tên gọi' in v || 'Hiệu quả' in v }),
    }), { keys: ['Tên gọi', 'Tên', 'Họ tên', '名称', '名', '姓名'] }),
  });
  const Ability = O({ "Loại hình": SA(/[、，,/]/u), "Hiệu quả": S(), "Tiêu hao": S() });
  const Bone = O({ "Tên gọi": S(), "Quân cờ": SN(), "Số lượng": NN(1, 8, true), "Niên hạn": NN(0, 1e8, true), "Sinh vật thần thoại nguồn gốc": SN(), "Kỹ năng": A(O({ "Tên gọi": S(), "Hiệu quả": S() }), { single: (v) => 'Tên gọi' in v }) });
  const DOMAIN_ALIAS = { 'Nguôn gốc': 'Nguồn gốc', 'Nguồn': 'Nguồn gốc', 'Xuất xứ': 'Nguồn gốc', 'Cách nhận': 'Con đường nhận được', '来源': 'Nguồn gốc', '获得途径': 'Con đường nhận được', '层级': 'Tầng bậc', '效果': 'Hiệu quả', '环境加成': 'Gia thành môi trường', '进化': 'Tiến hóa', '状态': 'Trạng thái', '加成百分比': 'Phần trăm gia thành' };
  const Domain = pre((v) => (isObj(v) ? renameOver(v, DOMAIN_ALIAS) : v), O({
    "Nguồn gốc": S(), "Con đường nhận được": S(), "Tầng bậc": E(['Phổ thông', 'Thần cấp'], 'Phổ thông', ALIAS['Tầng bậc']), "Hiệu quả": S(), "Gia thành môi trường": SN(),
    "Tiến hóa": ON({ "Từ": S() }, (v) => ({ "Từ": String(v) })),
    "Trạng thái": E(['Thu lại', 'Đang triển khai'], 'Thu lại', ALIAS['Trạng thái lĩnh vực']),
    "Phần trăm gia thành": NN(0, 1000),
  }));
  const ART_ALIAS = {
    'Cảnh giới': 'Độ thuần thục', 'Tầng bậc': 'Độ thuần thục', 'Cảnh': 'Độ thuần thục', 'Mức độ': 'Độ thuần thục', 'Trình độ': 'Độ thuần thục',
    'Tầng': 'Số tầng', 'Trọng': 'Số tầng', 'Số trọng': 'Số tầng', 'Cấp độ': 'Số tầng', 'Cấp': 'Số tầng',
    'Loại hình': 'Hạng mục', 'Phân loại': 'Hạng mục', 'Loại': 'Hạng mục',
    '境界': 'Độ thuần thục', '层次': 'Độ thuần thục', '境': 'Độ thuần thục', '程度': 'Độ thuần thục',
    '层': 'Số tầng', '重数': 'Số tầng', '等级': 'Số tầng', '层数': 'Số tầng', '熟练度': 'Độ thuần thục', '类别': 'Hạng mục',
    'Mô tả': 'Giới thiệu', 'Thuyết minh': 'Giới thiệu', 'Tóm tắt': 'Giới thiệu', '简介': 'Giới thiệu', '说明': 'Giới thiệu', '描述': 'Giới thiệu', '介绍': 'Giới thiệu',
    '效果': 'Hiệu quả', '触发条件': 'Điều kiện kích hoạt', '消耗与限制': 'Tiêu hao và hạn chế', '来源': 'Nguồn gốc', '功法标签': 'Nhãn bí pháp', 'Nhãn': 'Nhãn bí pháp',
  };
  const ART_LABEL_ALIAS = { '功法标签': 'Nhãn bí pháp', 'Tăng tốc tu luyện': 'Tăng tốc tu luyện', '修炼速度加快': 'Tăng tốc tu luyện', 'Tự động tu luyện': 'Tự động tu luyện', '自动修炼': 'Tự động tu luyện', 'Tăng tốc hồi Ma lực': 'Tăng tốc hồi Ma lực', '回复魂力加快': 'Tăng tốc hồi Ma lực', 'Đang vận chuyển': 'Đang vận chuyển', '运转中': 'Đang vận chuyển' };
  const ArtLabel = pre((v) => (isObj(v) ? renameOver(v, ART_LABEL_ALIAS) : v), ON({
    "Tăng tốc tu luyện": NN(0, 500),
    "Tự động tu luyện": NN(0, 500),
    "Tăng tốc hồi Ma lực": NN(0, 50000),
    "Đang vận chuyển": B(true),
  }));
  const Art = pre((v) => renameOver(v, ART_ALIAS), O({
    "Hạng mục": S(), "Độ thuần thục": SN(), "Số tầng": SN(), "Giới thiệu": SN().optional(),
    "Hiệu quả": SN(), "Điều kiện kích hoạt": SN(), "Tiêu hao và hạn chế": SN(), "Nguồn gốc": SN(), "Nhãn bí pháp": ArtLabel.optional(),
  }));
  const artOf = (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) return { "Số tầng": String(v) };
    if (typeof v !== 'string' || !v.trim()) return null;
    const s = v.trim();
    return /(?:tầng|trọng|层|重$)|^\d+$/iu.test(s) ? { "Số tầng": s } : { "Độ thuần thục": s };
  };
  const artName = (x) => (typeof x === 'string' ? x : isObj(x) ? [x['Tên gọi'], x['Tên'], x['名称'], x['名字']].find((s) => typeof s === 'string' && s.trim()) : null);
  const Arts = pre((v) => {
    if (typeof v === 'string') v = v.split(/[、，,]/u).map((s) => s.trim()).filter(Boolean);
    if (Array.isArray(v)) return v.map((x) => (typeof x === 'string' ? { "Tên gọi": x } : x));
    if (isObj(v) && '-' in v) {
      const { '-': x, ...rest } = v;
      const name = artName(x);
      if (name) rest[name.trim()] = isObj(x) ? x : {};
      return rest;
    }
    return v;
  }, R(Art, { coerce: artOf }));
  
  const SELF_ALIAS = { 'Độ thành thạo': 'Độ thuần thục', 'Cảnh giới': 'Độ thuần thục', 'Trình độ': 'Độ thuần thục', 'Tác dụng phụ': 'Hạn chế', 'Hồi chiêu': 'Hạn chế', 'Chỗ dựa': 'Chỗ dựa', 'Tác giả': 'Người sáng tạo', 'Sáng tạo': 'Người sáng tạo', 'Giải thích': 'Hiệu quả', 'Mô tả': 'Hiệu quả', '熟练': 'Độ thuần thục', '境界': 'Độ thuần thục', '程度': 'Độ thuần thục', '代价': 'Hạn chế', '副作用': 'Hạn chế', '冷却': 'Hạn chế', '载体': 'Chỗ dựa', '创始人': 'Người sáng tạo', '创造者': 'Người sáng tạo', '说明': 'Hiệu quả', '描述': 'Hiệu quả', '效果': 'Hiệu quả', '类别': 'Hạng mục', '类型': 'Loại hình', '消耗': 'Tiêu hao', '限制': 'Hạn chế', '熟练度': 'Độ thuần thục', '创者': 'Người sáng tạo', '依托': 'Chỗ dựa' };
  const SelfSkill = pre((v) => renameOver(v, SELF_ALIAS), O({ "Hạng mục": S('Khác'), "Loại hình": SA(/[、，,/]/u), "Hiệu quả": S(), "Tiêu hao": S(), "Hạn chế": SN(), "Độ thuần thục": SN(), "Người sáng tạo": SN(), "Chỗ dựa": SN() }));
  const SelfSkills = pre((v) => {
    if (typeof v === 'string') v = v.split(/[、，,]/u).map((x) => x.trim()).filter(Boolean);
    if (Array.isArray(v)) return v.map((x) => (typeof x === 'string' ? { "Tên gọi": x } : isObj(x) && !x['Tên gọi'] && (x['Tên chiêu'] || x['招名']) ? { ...x, "Tên gọi": x['Tên chiêu'] || x['招名'] } : x)); // 名称
    if (isObj(v) && '-' in v) {
      const { '-': x, ...rest } = v;
      const name = artName(x) || (isObj(x) && typeof (x['Tên chiêu'] || x['招名']) === 'string' ? (x['Tên chiêu'] || x['招名']) : null); // 名称
      if (name) rest[name.trim()] = isObj(x) ? x : {};
      return rest;
    }
    return v;
  }, R(SelfSkill, { coerce: (v) => (typeof v === 'string' && v.trim() ? { "Hiệu quả": v.trim() } : null) }));
  const Done = pre((v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim()))] : null), z.array(z.string()).nullable()).catch(null);
  const Craft = ON({
    "Tên chiêu": S(), "Ý tưởng": S(), "Chỗ dựa": SN(), "Ngày khởi ý": S(),
    "Trạng thái": E(['Đang suy nghĩ', 'Thành công', 'Tàn khuyết', 'Thất bại'], 'Đang suy nghĩ', ALIAS['Trạng thái sáng chiêu']),
    "Kết quả": S(),
  }, (v) => (typeof v === 'string' && v.trim() ? { "Tên chiêu": v.trim() } : null));
  const CORE_ALIAS = { '位置': 'Vị trí', '部位': 'Vị trí', '凝成日期': 'Ngày ngưng thành', '属性': 'Thuộc tính', '形态': 'Hình thái', '阶段': 'Giai đoạn', '名称': 'Tên gọi', '效果': 'Hiệu quả' };
  const Core = pre((v) => renameOver(v, CORE_ALIAS), O({ "Tên gọi": S(), "Vị trí": SN(), "Thuộc tính": S(), "Hình thái": S('Đơn long hạch'), "Giai đoạn": S('Ngưng thành'), "Hiệu quả": S(), "Ngày ngưng thành": SN().optional() }));
  const Cores = pre((v) => {
    if (v == null) return [];
    if (Array.isArray(v)) return v;
    if (isObj(v)) return Object.entries(v).filter(([, x]) => isObj(x)).map(([slot, x]) => (x['Vị trí'] || x['位置'] ? x : { ...x, "Vị trí": String(slot).replace(/\s*\(\d+\)$/u, '').trim() || null })); // 名称
    return [];
  }, A(Core, { single: (v) => 'Hình thái' in v || 'Giai đoạn' in v || 'Vị trí' in v || 'Tên gọi' in v || '形态' in v || '阶段' in v })); // 名称
  const LimitTier = pre((v) => {
    if (v == null) return null;
    const s = String(v).trim();
    if (!s || NULL_WORD.test(s)) return null;
    if (/Chuẩn Thiên Long/iu.test(s)) return 'Chuẩn Thiên Long';
    if (/Bán Bộ Long Thần/iu.test(s)) return 'Bán Bộ Long Thần';
    if (/Thiên Long Chân Thân/iu.test(s)) return 'Thiên Long Chân Thân';
    return null;
  }, z.enum(['Chuẩn Thiên Long', 'Thiên Long Chân Thân', 'Bán Bộ Long Thần']).nullable()).catch(null);
  const Fusion = pre((v) => {
    if (!isObj(v)) return v;
    const out = { ...v };
    out['Phẩm cấp'] = inferFusionTier(out['Tên gọi'] || '', aliasOf(ALIAS['Phẩm cấp dung hợp'], out['Phẩm cấp'] || ''), out['Hiệu quả']);
    return out;
  }, O({
    "Cộng sự": SA(/[、，,]/u),
    "Phẩm cấp": E(['Phổ thông', 'Đỉnh cấp', 'Thần cấp', 'Siêu Thần cấp'], 'Phổ thông', ALIAS['Phẩm cấp dung hợp']),
    "Độ ăn ý": NN(0, 100, true),
    "Trạng thái": E(['Thu lại', 'Đang thi triển'], 'Thu lại', ALIAS['Trạng thái dung hợp']),
    "Hiệu quả": S(),
  }));
  const Effect = O({
    "Loại hình": E(['Gia thành', 'Hạn chế', 'Bảo đáy', 'Giới hạn trên'], 'Gia thành', ALIAS['Loại hiệu quả']),
    "Mức độ": EN(['Tăng nhẹ', 'Hỗ trợ tăng cường', 'Bí pháp bộc phát', 'Tạc hoàn tử chiến', 'Bị hạn chế nhẹ', 'Trọng thương suy yếu', 'Pháp tắc phong cấm'], ALIAS['Mức độ trạng thái']),
    "Trị số": N(0, -500, 500), "Còn lại": S(), "Nguồn gốc": S(), "Tự động": B().optional(),
  });
  const ARMOR_WORD_MAP = { 'nhất': 1, 'một': 1, 'nhị': 2, 'hai': 2, 'tam': 3, 'ba': 3, 'tứ': 4, 'bốn': 4, 'ngũ': 5, 'năm': 5, 'lục': 6, 'sáu': 6, '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6 };
  function inferArmorWords(text, def = 1) {
    const m = /(?:^|\b|[^\p{L}\d])(nhất|nhị|tam|tứ|ngũ|lục|một|hai|ba|bốn|năm|sáu|[一二两三四五六1-6])\s*(?:tự|chữ|字)/iu.exec(String(text || ''));
    if (m) return ARMOR_WORD_MAP[m[1].toLowerCase()] || ARMOR_WORD_MAP[m[1]] || def;
    return def;
  }
  function cleanArmorTitle(raw) {
    const s = String(raw || '').trim();
    const stripped = s
      .replace(/^(?:đấu\s*khải\s*)?(?:nhất|nhị|tam|tứ|ngũ|lục|một|hai|ba|bốn|năm|sáu|[1-6])\s*(?:tự|chữ)\s*(?:đấu\s*khải)?[·・:：\-—\s]*/iu, '')
      .replace(/^[一二两三四五六1-6]字斗铠[·・:：\-—\s]*/u, '')
      .replace(/[·・:：\-—\s]*[一二两三四五六1-6]字斗铠$/u, '')
      .trim();
    return stripped || s || 'Khải giáp Cấm Thủ';
  }
  function normArmorStatus(v) {
    if (v == null || v === '') return 'Đang trang bị';
    const mapped = aliasOf(ALIAS['Trạng thái Khải giáp Cấm Thủ'], v);
    if (mapped === 'Đang trang bị' || mapped === 'Thu lại') return mapped;
    const s = String(v).trim();
    if (/^(?:thu|chưa|tháo|cởi|tổn|hư|ký\s*gửi)|未|收|卸|脱|损|毁|存/iu.test(s)) return 'Thu lại';
    if (/trang\s*bị|mặc|kích\s*hoạt|triển\s*khai|phụ\s*thể|hợp\s*thể|sử\s*dụng|穿|着|装|披|附|融|合|展|激|用|护|战/iu.test(s)) return 'Đang trang bị';
    return 'Đang trang bị';
  }
  const Armor = pre((v) => {
    if (isObj(v)) {
      const out = { ...v };
      if (out['Số chữ'] == null || out['Số chữ'] === '') out['Số chữ'] = inferArmorWords(`${out['Tên gọi'] || ''} ${out['Hình thái'] || ''}`, 1);
      out['Trạng thái'] = normArmorStatus(out['Trạng thái']);
      return out;
    }
    return v;
  }, ON({
    "Tên gọi": S(), "Số chữ": N(1, 1, 6, true), "Hình thái": S('Hoàn chỉnh'), "Độ ăn ý": NN(0, 100, true), "Lĩnh vực": SN(),
    "Trạng thái": E(['Thu lại', 'Đang trang bị'], 'Đang trang bị', ALIAS['Trạng thái Khải giáp Cấm Thủ']),
    "Bộ phận": R(O({ "Hoàn thành": B(), "Kim loại": SN() }), { coerce: (v) => ({ "Hoàn thành": !!v, "Kim loại": null }) }),
  }, (v) => {
    const s = String(v || '').trim();
    if (!s) return null;
    return { "Tên gọi": cleanArmorTitle(s), "Số chữ": inferArmorWords(s, 1), "Hình thái": /bộ phận cốt lõi|cốt lõi|bốn món|bán bộ|chưa đủ|核心部件|半套|未齐/iu.test(s) ? 'Bộ phận cốt lõi' : 'Hoàn chỉnh', "Độ ăn ý": null, "Lĩnh vực": null, "Trạng thái": 'Đang trang bị', "Bộ phận": {} };
  }));
  const Mech = ON({ "Tên gọi": S(), "Màu sắc": S('Trắng'), "Liên kết": B(), "Trạng thái": S('Thu lại') });
  const SHELL_ALIAS = ['Linh đạn ma pháp định trang', 'Ma đạo pháo định trang', 'Đạn pháo ma đạo', 'Định trang ma đạo pháo', '定装魂导炮弹', '魂导炮弹'];
  const ARMOR_NOT_TOOL_RE = /bản\s*vẽ|thiết\s*kế|tàn\s*phiến|mảnh\s*vỡ|pháp\s*trận\s*cốt\s*lõi|vật\s*liệu|nguyên\s*liệu|sửa\s*chữa|bảo\s*dưỡng|phá\s*giáp|phá\s*đấu\s*khải|khắc\s*chế|图纸|设计|残片|碎片|核心法阵|材料|维修|破甲|破斗铠|克制|反斗铠/iu;
  const Gear = pre((v) => {
    if (!isObj(v)) return v;
    const out = { ...v };
    for (const k of SHELL_ALIAS) {
      if (!(k in out)) continue;
      if (isObj(out[k])) out['Linh đạn chiến thuật'] = { ...(isObj(out['Linh đạn chiến thuật']) ? out['Linh đạn chiến thuật'] : {}), ...out[k] };
      delete out[k];
    }
    if ((out['Khải giáp Cấm Thủ'] == null || (typeof out['Khải giáp Cấm Thủ'] === 'string' && NULL_WORD.test(out['Khải giáp Cấm Thủ'].trim()))) && isObj(out['Ma đạo khí'])) {
      for (const [k, t] of Object.entries(out['Ma đạo khí'])) {
        const key = String(k || '').trim();
        const cat = isObj(t) ? String(t['Nhóm lớn'] || t['大类'] || '').trim() : '';
        const use = isObj(t) ? String(t['Công dụng'] || t['用途'] || '').trim() : '';
        if (!key || ARMOR_NOT_TOOL_RE.test(`${key} ${cat}`)) continue;
        const isArmorCat = /^(?:(?:nhất|nhị|tam|tứ|ngũ|lục|[1-6])\s*(?:tự|chữ)\s*)?đấu\s*khải$|^(?:[一二两三四五六1-6]字)?斗铠$/iu.test(cat);
        const isArmorName = /(?:^|[·・\s])(?:(?:nhất|nhị|tam|tứ|ngũ|lục|[1-6])\s*(?:tự|chữ)\s*)?đấu\s*khải|(?:[一二两三四五六1-6]字)?斗铠$/iu.test(key);
        if (!isArmorCat && !isArmorName) continue;
        const words = inferArmorWords(`${key} ${cat} ${use}`, 1);
        out['Khải giáp Cấm Thủ'] = {
          "Tên gọi": cleanArmorTitle(key),
          "Số chữ": words,
          "Hình thái": /bộ phận cốt lõi|cốt lõi|bốn món|bán bộ|chưa đủ|核心部件|半套|未齐/iu.test(`${key} ${use}`) ? 'Bộ phận cốt lõi' : 'Hoàn chỉnh',
          "Độ ăn ý": 85,
          "Lĩnh vực": null,
          "Trạng thái": 'Đang trang bị',
          "Bộ phận": {},
        };
        const restTools = { ...out['Ma đạo khí'] };
        delete restTools[k];
        out['Ma đạo khí'] = restTools;
        break;
      }
    }
    return out;
  }, O({
    "Khải giáp Cấm Thủ": Armor, "Thần trang cơ giáp": Mech,
    "Ma đạo khí": R(O({ "Cấp độ": N(1, 1, 12, true), "Nhóm lớn": S(), "Công dụng": S() })),
    "Linh đạn chiến thuật": R(O({ "Cấp độ": N(1, 1, 12, true), "Số lượng": N(1, 0, 1e6, true) })),
  }));
  const Seat = ON({ "Thần danh": S(), "Thần giai": S('Thần Linh Hạ Vị'), "Cách thức đạt được": S(), "Quyền bính": SA(/[、，,]/u) });
  const Trial = ON({
    "Thần danh": S(), "Tổng số khảo hạch": N(9, 1, 99, true), "Độ thân hòa": N(0, 0, 100), "Hậu quả thất bại": S(),
    "Khảo hạch": A(O({ "Thứ tự": N(1, 1, 99, true), "Nội dung": S(), "Thời hạn": SN(), "Trạng thái": E(['Chưa bắt đầu', 'Đang tiến hành', 'Đã thông qua', 'Đã thất bại'], 'Chưa bắt đầu'), "Phần thưởng": SN() }), { single: (v) => 'Nội dung' in v }),
  });
  const Artifact = pre((v) => {
    if (!isObj(v)) return v;
    const out = { ...v };
    out['Phẩm cấp'] = inferArtifactTier(out['Tên gọi'] || '', aliasOf(ALIAS['Phẩm cấp Thần binh'], out['Phẩm cấp'] || ''), out['Giải thích']);
    return out;
  }, O({
    "Phẩm cấp": E(['Bán Thần Binh', 'Thần Binh', 'Siêu Thần Binh'], 'Thần Binh', ALIAS['Phẩm cấp Thần binh']),
    "Đang trang bị": B(true),
    "Độ thân hòa": N(0, 0, 100), "Giải thích": S(),
    "Khảo hạch": ON({ "Tên gọi": S('Khảo hạch thân hòa Thần binh'), "Tổng số": N(1, 1, 99, true), "Đã qua": N(0, 0, 99, true), "Hiện tại": S(), "Phần thưởng": S() }),
  }));
  const Path = O({ "Thần vị": Seat, "Dã thần": B(), "Thần khảo": Trial, "Thần binh": R(Artifact) });

  // ── Khí vận (chỉ Nhân vật chính có; bảo toàn giới hạn ký tự rộng cho tiếng Việt) ──
  const LuckEntry = O({
    "Phẩm cấp": E(['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng', 'Ách', 'Tuyệt'], 'Trắng', ALIAS['Phẩm cấp khí vận']),
    "Hạng mục": E(['Mệnh cách', 'Thể chất', 'Huyết mạch', 'Cơ duyên', 'Tâm tính'], 'Mệnh cách', ALIAS['Hạng mục từ khóa']),
    "Hiệu quả": Cut(450),
    "Cái giá": CutN(320),
    "Trạng thái": E(['Đang hiệu lực', 'Áp chế'], 'Đang hiệu lực', ALIAS['Trạng thái từ khóa']),
    "Tấn giai": pre((v) => (isObj(v) ? renameKeys(v, LUCK_PROMO_KEYS) : v), ON({
      "Điều kiện": Cut(240),
      "Tiến độ": Cut(100),
      "Tên sau tấn giai": CutN(45),
      "Hiệu quả sau tấn giai": Cut(450),
    })),
    "Hóa giải": pre((v) => (isObj(v) ? renameKeys(v, LUCK_RES_KEYS) : v), ON({ "Điều kiện": Cut(240) }, (v) => ({ "Điều kiện": String(v) }))),
    "Tử kiếp": pre((v) => (isObj(v) ? renameKeys(v, LUCK_DOOM_KEYS) : v), ON({
      "Điều kiện": Cut(240),
      "Triệu chứng": E(['Chưa hiện', 'Sắp tới', 'Giáng lâm'], 'Chưa hiện', ALIAS['Triệu chứng']),
      "Thời hạn": SN().transform((x) => (x == null ? null : normDate(x))),
    })),
    "Đếm ngược": DV(),
    "Nguồn gốc": E(['Khai cuộc', 'Tấn giai', 'Quay thưởng', 'Điểm danh', 'Nhiệm vụ', 'Lì xì', 'Cơ duyên'], 'Cơ duyên', ALIAS['Nguồn gốc từ khóa']),
    "Ngày nhận": SN(),
  }, LUCK_ENTRY_KEYS);
  const Luck = O({
    "Từ khóa": R(LuckEntry, { keys: ['Tên gọi', 'Tên từ khóa', 'Tên', '名称', '词条名', '名字'] }),
    "Kết cục": pre((v) => (isObj(v) ? renameKeys(v, LUCK_END_KEYS) : v), ON({
      "Đã kết thúc": B(true),
      "Nguyên nhân tử vong": S(),
      "Kẻ ra tay": S(),
      "Ngày tháng": SN(),
      "Từ khóa": S(),
    })),
  }, LUCK_ROOT_KEYS);

  // ── Huyết mạch & Quyến thuộc (Wave 2; giới hạn ký tự nới rộng cho tiếng Việt) ──
  const NameList = pre((v) => {
    if (v == null || v === '' || (typeof v === 'string' && NULL_WORD.test(v.trim()))) return null;
    const list = (Array.isArray(v) ? v : String(v).split(/[、，,+＋]/u)).map((x) => String(x).trim()).filter(Boolean);
    return list.length ? list : null;
  }, z.array(z.string()).nullable()).catch(null);
  const Blood = O({
    "Huyết hệ": Cut(40),
    "Nguồn vị": E(BLOOD_SOURCES, 'Dư Mạch', ALIAS['Nguồn vị']),
    "Nồng độ": N(0, 0, 100, true),
    "Tầng thức tỉnh": N(0, 0, 99, true),
    "Giới hạn thức tỉnh": DV(),
    "Phẩm cấp": DV(),
    "Nguồn gốc": E(BLOOD_ORIGINS, 'Tiên thiên', ALIAS['Nguồn gốc huyết mạch']),
    "Biến từ": NameList,
    "Thiên phú": Cut(200),
    "Ngày nhận": SN(),
  });
  const Bloods = pre((v) => {
    const rec = arrToRecord(v, ['Tên gọi', 'Tên', 'Tên huyết mạch', '名称', '名', '血脉名']);
    if (!isObj(rec)) return v;
    const out = {};
    for (const [k, raw] of Object.entries(rec)) {
      if (!isObj(raw)) { out[k] = raw; continue; }
      const item = { ...raw };
      if ((item['Nguồn vị'] == null || item['Nguồn vị'] === '') && typeof bloodLine === 'function') {
        const m = bloodLine(String(k).trim());
        if (m && m['Thành viên'] && m['Thành viên']['Nguồn vị']) item['Nguồn vị'] = m['Thành viên']['Nguồn vị'];
      }
      if ((item['Tầng thức tỉnh'] == null || item['Tầng thức tỉnh'] === '') && typeof item['Tầng phong ấn'] === 'string') {
        const sm = item['Tầng phong ấn'].match(/(\d+)/u);
        if (sm) item['Tầng thức tỉnh'] = Number(sm[1]);
      }
      out[k] = item;
    }
    return out;
  }, R(Blood, { keys: ['Tên gọi', 'Tên', 'Tên huyết mạch', '名称', '名', '血脉名'] }));

  const Facility = O({
    "Hạng mục": E(FAC_KINDS, 'Khác', ALIAS['Hạng mục cơ sở']),
    "Mẫu": SN(),
    "Cấp": N(1, 1, 9, true),
    "Hiệu quả": Cut(240),
    "Bảo trì": N(0, 0, 1e8),
    "Tích lũy": DV(),
    "Trạng thái": E(['Bình thường', 'Ngừng dùng', 'Hư hại'], 'Bình thường', ALIAS['Trạng thái cơ sở']),
    "Hoàn thành": SN(),
  });
  const Output = O({ "Trị giá": N(0, 0, 1e9), "Vật tư": A(O({ "Tên gọi": S(), "Số lượng": N(1, 0, 1e6, true) }), { single: (v) => 'Tên gọi' in v }) });
  const Industry = O({
    "Hạng mục": E(IND_KINDS, 'Khác', ALIAS['Hạng mục sản nghiệp']),
    "Mẫu": SN(),
    "Cấp": N(1, 1, 9, true),
    "Địa điểm": Cut(80),
    "Chủ sự": SN(),
    "Sản lượng tháng": Output,
    "Rủi ro": Cut(160),
    "Trạng thái": E(['Kinh doanh', 'Tiêu điều', 'Bị chiếm', 'Ngừng hoạt động'], 'Kinh doanh', ALIAS['Trạng thái sản nghiệp']),
  });
  const Project = O({
    "Tên gọi": Cut(80),
    "Loại": E(['Xây mới', 'Nâng cấp', 'Tu sửa'], 'Xây mới', ALIAS['Loại công trình']),
    "Đối tượng": Cut(80),
    "Mẫu": SN(),
    "Cấp mục tiêu": N(1, 1, 9, true),
    "Khởi công": S(),
    "Thời hạn": N(30, 1, 36500, true),
    "Hoàn thành": DV(),
    "Chi phí": N(0, 0, 1e9),
    "Trạng thái": E(['Đang xây', 'Tạm dừng'], 'Đang xây', ALIAS['Trạng thái công trình']),
    "Tiến độ": DV(),
    "Đã thanh toán": B(false),
  });
  const SoulHeir = O({
    "Hình thái": E(['Thần Khí Vũ Trang', 'Thần Khí Sinh Linh', 'Thần Khí Kết Giới', 'Thần Khí Nguyên Tố', 'Đặc Tính Chủng Tộc', 'Longinus Thánh Tích', 'Huyết mạch'], 'Thần Khí Vũ Trang', ALIAS['Hình thái Thần Khí']),
    "Phẩm chất": E(['Phế', 'Phổ thông', 'Ưu tú', 'Đỉnh cấp', 'Thần cấp', 'Siêu Thần cấp'], 'Phổ thông', ALIAS['Phẩm chất']),
    "Di truyền": E(['Đích hệ', 'Huyết thân', 'Phụ hệ', 'Mẫu hệ'], 'Huyết thân', ALIAS['Di truyền']),
    "Giải thích": Cut(160),
    "Người đang giữ": SA(/[、，,]/u),
  });
  const Member = O({
    "Đời thứ": N(1, -999, 9999, true),
    "Xuất thân": E(['Huyết thân', 'Ngoại tính', 'Long tộc'], 'Ngoại tính', ALIAS['Xuất thân môn nhân']),
    "Giới tính": E(['Nam', 'Nữ', 'Khác'], 'Nam', ALIAS['Giới tính']),
    "Tuổi": NN(0, 1e7, true),
    "Cha": SN(), "Mẹ": SN(), "Sư phụ": SN(),
    "Chức vị": Cut(40),
    "Thần Khí": Cut(96),
    "Cấp bậc Ma lực": NN(0, 300, true),
    "Niên hạn tu vi": NN(0, 1e8, true),
    "Huyết mạch": ON({ "Tên gọi": S(), "Nồng độ": N(0, 0, 100, true), "Tầng": NN(0, 99, true) }),
    "Trạng thái": E(['Còn sống', 'Bế quan', 'Ra ngoài', 'Ngã xuống', 'Phản tông'], 'Còn sống', ALIAS['Trạng thái môn nhân']),
    "Hồ sơ": SN(),
    "Chiến lực": DV(),
    "Ghi chú": Cut(160),
  }, { "Ma lực": 'Cấp bậc Ma lực', "Cấp độ": 'Cấp bậc Ma lực', "Tu vi": 'Niên hạn tu vi' });
  const Sect = pre((v) => (isObj(v) ? renameOver(v, { 'Quyền vị': 'Quyền vị nhân vật chính', '主角权位': 'Quyền vị nhân vật chính' }) : v), ON({
    "Tên gọi": Cut(64),
    "Hình thức tổ chức": E(SECT_FORMS, 'Quyến thuộc', ALIAS['Hình thức tổ chức']),
    "Nguồn gốc": E(SECT_ORIGINS, 'Lập quyến thuộc trong chính văn', ALIAS['Nguồn gốc quyến thuộc']),
    "Quyến thuộc nguyên tác": SN(),
    "Môn phong": S(),
    "Trú địa": Cut(80),
    "Ngày lập tông": SN(),
    "Tông chủ": S(),
    "Chức vị nhân vật chính": S(),
    "Quyền vị nhân vật chính": pre((v) => (v == null || (typeof v === 'string' && (!v.trim() || NULL_WORD.test(v.trim()))) ? undefined : v), E(SECT_RANKS, 'Đệ tử', ALIAS['Quyền vị nhân vật chính']).optional()).catch(undefined),
    "Phả hệ nhân vật chính": O({ "Đời thứ": N(1, -999, 9999, true), "Cha": SN(), "Mẹ": SN(), "Sư phụ": SN() }),
    "Hưng suy": E(SECT_PHASES, 'Sơ khai', ALIAS['Hưng suy']),
    "Nội tình": N(0, 0, 99999, true),
    "Thanh thế": N(0, 0, 100, true),
    "Nhân tâm": N(50, 0, 100, true),
    "Thực lực": DV(),
    "Vị giai": DV(),
    "Công khố": O({
      "Tiền": pre((v) => (isObj(v) ? v : {}), z.record(z.string(), z.any())).catch({}),
      "Vật tư": R(O({ "Hạng mục": S('Tạp vật'), "Số lượng": N(1, 0, 1e9, true), "Giải thích": Cut(160), "Niên hạn": NN(0, 1e8, true).optional(), "Phẩm cấp": SN().optional() })),
    }),
    "Thu chi": O({ "Thu tháng": DV(), "Chi tháng": DV(), "Ròng": DV(), "Lần quyết toán trước": SN(), "Nợ phí": N(0, 0, 99, true) }),
    "Cơ sở vật chất": R(Facility),
    "Sản nghiệp": R(Industry),
    "Công trình": A(Project, { single: (v) => 'Đối tượng' in v }),
    "Truyền thừa gia tộc": O({
      "Thần Khí": R(SoulHeir),
      "Bí pháp": R(O({ "Hạng mục": Cut(32), "Độ hoàn chỉnh": N(0, 0, 100, true), "Giải thích": Cut(160) })),
      "Trấn tông chi bảo": R(O({ "Hạng mục": E(TREASURE_KINDS, 'Khác', ALIAS['Hạng mục bảo vật']), "Giải thích": Cut(160), "Nắm giữ": S('Quyến thuộc') })),
      "Tổ huấn": SA(),
    }),
    "Môn nhân": R(Member, { keys: ['Họ tên', 'Tên gọi', 'Tên', '全名', '姓名', '名称'] }),
    "Tổ phổ": R(O({ "Đời thứ": N(1, -999, 9999, true), "Sinh tử": Cut(80), "Sinh bình": Cut(240), "Di trạch": Cut(160), "Từng là nhân vật chính": B(false) }), { keys: ['Họ tên', 'Tên gọi', 'Tên', '全名', '姓名', '名称'] }),
    "Biên niên": A(O({ "Ngày tháng": S(), "Sự việc": Cut(160) }), { single: (v) => 'Sự việc' in v }),
    "Quyến thuộc lệnh": A(O({
      "Lệnh": E(ORDER_KINDS, 'Khác', ALIAS['Quyến thuộc lệnh']),
      "Đối tượng": Cut(80),
      "Giải thích": Cut(240),
      "Hạ lệnh": S(),
      "Trạng thái": E(['Chờ xử lý', 'Đã quyết toán', 'Bác bỏ'], 'Chờ xử lý', ALIAS['Trạng thái lệnh']),
      "Kết quả": Cut(160),
    }), { single: (v) => 'Lệnh' in v }),
    "Lịch sử truyền thừa": O({ "Đời thứ": N(1, 1, 999, true), "Đổi đời": A(O({ "Ngày tháng": S(), "Phần": S(), "Từ": S(), "Đến": S(), "Hưng suy đợt": SN() }), { single: (v) => 'Đến' in v }) }),
  }));


  const Book = O({
    "Điểm số": N(0, 0, 1e9), "Tổng phút": N(0, 0, 1e13, true), "Phút tự động": N(0, 0, 1e13, true), "Số dư hồi khí": N(0, 0, 0.999),
    "Gần đây": A(O({ "Ngày tháng": S(), "Loại hình": S(), "Giờ": NN(0, 1e9), "Điểm số": NN(-1e9, 1e9), "Giải thích": S() }), { single: (v) => 'Loại hình' in v }),
    "Ước tính": DV(),
  });
  // ── Hồ sơ nhân vật (Nhân vật chính và NPC đồng cấu trúc; NPC có thêm có mặt, quan hệ v.v.) ──
  const base = {
    "Họ tên": S(), "Xưng hô": SN(), "Giới tính": E(['Nam', 'Nữ', 'Khác'], 'Nam', ALIAS['Giới tính']), "Tuổi": NN(0, 1e7, true),
    "Xuất thân": E(['Nhân loại', 'Sinh vật thần thoại'], 'Nhân loại', ALIAS['Xuất thân']), "Chủng tộc": SN(), "Hình thái": E(['Hình người', 'Thân thú'], 'Hình người', ALIAS['Hình thái']),
    "Thân phận nguyên tác": SN(), "Thủ đoạn trường tồn": SN(), "Thân phận": S(), "Thế lực": S('Không'), "Ngoại hình": S(),
    "Cấp bậc Ma lực": NN(0, 300, true), "Cực hạn giai vị": LimitTier, "Ma lực tiên thiên": NN(0, 30, true), "Danh hiệu": DV(), "Niên hạn tu vi": NN(0, 1e8, true), "Cổ Long Vương": B(), "Thần giai": SN(),
    "Chiến lực": DV(), "Ngưỡng tiếp theo": DV(),
    "Tài nguyên": O({ "Khí huyết": N(100, 0, 100, true), "Ma lực": N(100, 0, 1e9, true), "Ma lực tối đa": NN(1, 1e9, true), "Tinh thần": N(100, 0, 100, true), "Khí huyết hình chiếu": NN(0, 100, true) }),
    "Trạng thái tự động": DV(),
    "Thương thế": SA(),
    "Tinh thần lực": pre((v) => (isNum(v) || typeof v === 'string' ? { "Điểm số": v } : v), O({ "Điểm số": NN(0, 1e9, true), "Cảnh giới": DV(), "Thần thức": SN() })),
    "Thần Khí": R(pre((v) => (isObj(v) && !('Giới thiệu' in v) && v['简介'] !== undefined ? { ...v, "Giới thiệu": v['简介'] } : v), Soul)),
    "Năng lực thiên phú": R(Ability),
    "Quân Cờ Ác Quỷ": pre(normalizeBoneMap, R(Bone, { keys: ['Bộ phận', 'Tên gọi'] })),
    "Long hạch": Cores,
    "Lĩnh vực": R(Domain),
    "Bí pháp": Arts,
    "Tuyệt kỹ tự sáng": SelfSkills,
    "Chiêu nguyên tác đã bổ sung": Done,
    "Dung hợp kỹ": R(Fusion),
    "Trạng thái hiệu lực": R(Effect),
    "Trang bị": Gear,
    "Nghề phụ trợ": RN(0, 10),
    "Thần đồ": Path,
    "Huyết mạch": Bloods,
    "Môi trường tu luyện": E(XL_ENVS, 'Phổ thông', ALIAS['Môi trường tu luyện']).optional(),
    "Tu Hành Bạ": Book.optional(),
    "Lý do tăng cấp": SN().optional(),
    "Lý do huyết mạch": S().optional(),
  };
  const npcExtra = {
    "Có mặt": B(false), "Vị trí": S(), "Hành động": S(), "Cảm xúc": S(), "Tiếng lòng": S(),
    "Nhãn quan hệ": SA(/[、，,]/u), "Độ hảo cảm": N(0, -200, 200, true), "Giai đoạn hảo cảm": DV(), "Tình ý": NN(0, 100, true), "So sánh": DV(), "Quan hệ huyết mạch": DV(),
    "Phương thức liên lạc": B(false),
    "Căn cứ thiết lập": E(['Nguyên văn', 'Suy định', 'Quy tắc thẻ này'], 'Suy định', ALIAS['Căn cứ thiết lập']),
  };
  // Nhân vật chính có thêm Lai lịch (đặt sau Thân phận nguyên tác) và Tiến độ tu vi % (đặt sau Cấp bậc Ma lực); NPC không có hai trường này
  const heroShape = Object.fromEntries(Object.entries(base).flatMap(([k, v]) => {
    if (k === 'Thân phận nguyên tác') return [[k, v], ['Lai lịch', E(['Thổ dân', 'Người xuyên không'], 'Thổ dân', ALIAS['Lai lịch'])]];
    if (k === 'Ngoại hình') return [[k, v], ['Tính cách', CutOpt()], ['Gia thế', CutOpt()], ['Quan hệ ban đầu', CutOpt()]];
    if (k === 'Cấp bậc Ma lực') return [[k, v], ['Tiến độ tu vi', NN(0, 10000, true)]];
    return [[k, v]];
  }));
  const Hero = O({ ...heroShape, "Tu Hành Bạ": Book, "Khí vận": Luck, "Sáng chiêu": Craft }, HERO_KEYS);
  const Npc = O({ ...npcExtra, ...base }, PERSON_KEYS);

  const Opponent = O({
    "Xuất thân": E(['Nhân loại', 'Sinh vật thần thoại'], 'Nhân loại', ALIAS['Xuất thân']), "Cấp bậc Ma lực": NN(0, 300, true), "Niên hạn tu vi": NN(0, 1e8, true), "Cổ Long Vương": B(), "Thần giai": SN(), "Thần vị": B(),
    "Chiến lực": DV(), "So sánh": DV(),
    "Tài nguyên": O({ "Khí huyết": N(100, 0, 100, true) }),
    "Trạng thái hiệu lực": R(Effect), "Giải thích": S(), "Hồ sơ": SN(),
    "Huyết mạch": Bloods, "Áp chế huyết mạch": DV(),
  }, PERSON_KEYS);

  const Root = z.object({
    "Thời không": O({
      "Ngày giới ngoại": pre((v) => (v == null ? '' : typeof v === 'string' ? normDate(v) : String(v)), z.string()).catch(''),
      "Ngày bối cảnh": SN(),
      "Tầng thời gian": E(LAYERS, 'Lịch sử thực tế', ALIAS['Tầng thời gian']),
      "Địa điểm": S(),
      "Thời khắc giới ngoại": pre((v) => xlFmtTime(v), z.string().nullable()).catch(null),
      "Phần hiện tại": pre((v) => (PARTS.includes(v) ? v : null), z.any()),
      "Thiên hiện tại": DV(), "Màn hiện tại": DV(), "Màn tiếp theo": DV(),
      "Tổng kết nhảy thời gian": SN(),
    }),
    "Chỉ dẫn nguyên tác": O({
      "Màn": pre((v) => (typeof v === 'string' ? v : null), z.any()),
      "Khóa màn": pre((v) => { if (typeof v !== 'string') return undefined; const s = v.trim(); if (!s || NULL_WORD.test(s)) return undefined; return s === '幕间' ? 'Giữa các màn' : s; }, z.string().optional()).catch(undefined),
      "Nguồn gốc": DV(),
      "Sự kiện hiện tại": SN(),
      "Sự kiện": R(O({ "Ngày tháng": S(), "Tiêu đề": S(), "Trạng thái": E(['Chưa xảy ra', 'Đã xảy ra', 'Đã sửa đổi', 'Không thể xảy ra'], 'Chưa xảy ra', ALIAS['Trạng thái sự kiện']), "Nguyên nhân": S(), "Hiệu ứng hồ điệp liên quan": SA(/[、，,]/u) })),
    }),
    "Hiệu ứng hồ điệp": R(O({
      "Tên gọi": S(), "Hướng đi nguyên tác": S(), "Hướng đi thực tế": S(),
      "Xảy ra tại": O({ "Ngày tháng": S(), "Màn": S() }),
      "Lan rộng": SA(), "Trạng thái": E(['Khuếch tán', 'Thu hẹp'], 'Khuếch tán', ALIAS['Trạng thái hồ điệp']),
    }), { keys: ['Mã số'] }),
    "Viết lại vĩnh viễn": R(O({ "Nội dung": S(), "Phạm vi ảnh hưởng": E(['Bản thiên', 'Bản phần', 'Xuyên phần'], 'Bản phần', ALIAS['Phạm vi ảnh hưởng']) }), { keys: ['Mã số'], coerce: (v) => ({ "Nội dung": String(v) }) }),
    "Lưu trữ nhân vật": R(O({ "Kết cục": S(), "Quan hệ": S() }), { keys: ['Họ tên'] }),
    "Nhân vật chính": Hero,
    "Nhân vật": R(Npc, { keys: ['Họ tên', 'Tên gọi'] }),
    "Danh vọng thế lực": R(O({ "Danh vọng": N(0, -100, 100, true), "Thân phận": S(), "Điểm tích lũy": RN(), "Đối bản tông": EN(STANCES, ALIAS['Đối bản tông']) })),
    "Ví tiền": pre((v) => (isObj(v) ? v : {}), z.record(z.string(), z.any())).catch({}),
    "Hành trang": R(O({
      "Hạng mục": S('Tạp vật'), "Số lượng": N(1, 0, 1e9, true), "Giải thích": S(),
      "Niên hạn": NN(0, 1e8, true).optional(), "Tầng bậc": SN().optional(), "Phẩm cấp": SN().optional(), "Độ thân hòa": NN(0, 100).optional(),
    })),
    "Chiến đấu": O({
      "Đang giao chiến": B(false), "Hiệp": N(0, 0, 9999, true), "Địa điểm": SN(), "Cục diện": SN(), "Định mức sát thương": DV(),
      "Phe ta": SA(/[、，,]/u), "Đối thủ": R(Opponent),
      "Thế trận": O({
        "Địa lợi": E(['Sân nhà đại ưu', 'Có chút địa lợi', 'Trung lập', 'Địa hình bất lợi', 'Tuyệt địa bị kìm'], 'Trung lập', ALIAS['Địa lợi']),
        "Tiên thủ": E(['Đánh lén đắc thủ', 'Chiếm trước tiên cơ', 'Giao phong bình thường', 'Bị tập kích vội', 'Rơi vào phục kích'], 'Giao phong bình thường', ALIAS['Tiên thủ']),
        "Trạng thái địch": E(['Bình thường', 'Khinh địch chủ quan', 'Phân tâm bị kìm', 'Tử chiến cuồng bạo'], 'Bình thường', ALIAS['Trạng thái địch']),
      }),
      "Chiến thuật": ON({
        "Chỉ lệnh": E(['Giao phong thường quy', 'Dốc toàn lực cường công', 'Du đấu tích thế', 'Tử thủ chống đỡ', 'Át chủ bài sát khí', 'Cưỡng ép đột vây'], 'Giao phong thường quy', ALIAS['Chỉ lệnh chiến thuật']),
        "Sát khí": SN(), "Mục tiêu": SN(),
      }, (v) => (typeof v === 'string' && v.trim() ? { "Chỉ lệnh": v.trim() } : null)),
      "Tích thế": N(0, 0, 6, true),
      "Phán quyết": DV(),
    }),
    "Quyến thuộc": Sect,
    "Khóa đơn": A(O({ "Ai": S('Nhân vật chính'), "Khóa mục": E(XL_ACTS, 'Thường khóa', ALIAS['Khóa mục']), "Số giờ": NN(0, 1e7), "Mỗi ngày": NN(0, 24), "Số ngày": NN(0, 1e7), "Cơ sở": SN() }, { "谁": 'Ai', "课目": 'Khóa mục', "小时": 'Số giờ', "每天": 'Mỗi ngày', "天数": 'Số ngày', "设施": 'Cơ sở' }), { single: (v) => 'Khóa mục' in v || 'Số giờ' in v || 'Mỗi ngày' in v || '课目' in v || '小时' in v || '每天' in v }), // 类别
    "Nhắc nhở kịch bản": SA(),
    "Nâng cấp tự sự": pre((v) => (v === true ? true : undefined), z.boolean().optional()).catch(undefined),
  });
  function migrateLegacyRoot(r) {
    if (!isObj(r)) return r;
    const stripLegacyPerson = (p) => {
      if (!isObj(p)) return;
      delete p['Cấp bậc tương đương'];
      delete p['Chênh lệch cấp bậc'];
    };
    stripLegacyPerson(r['Nhân vật chính']);
    for (const [, npc] of entriesOf(r['Nhân vật'])) stripLegacyPerson(npc);
    if (isObj(r['Chiến đấu'])) {
      delete r['Chiến đấu']['Điều kiện vượt cấp đã dùng'];
      for (const [, o] of entriesOf(r['Chiến đấu']['Đối thủ'])) stripLegacyPerson(o);
    }
    if (isObj(r['Quyến thuộc'])) {
      for (const [, m] of entriesOf(r['Quyến thuộc']['Môn nhân'])) stripLegacyPerson(m);
    }
    return r;
  }
  return pre(migrateLegacyRoot, Root).transform(finishRoot);
}

// ───────── Ngày tháng ─────────
// Chỉ khi viết đủ năm tháng ngày mới đổi sang cách viết chuẩn (Ngày 11 tháng 03 năm 2644 Kỷ nguyên DxD); chỉ viết tới năm hoặc tháng thì giữ nguyên
function normDate(s) {
  const t = String(s).trim();
  const p = parseViDate(t);
  if (!p || !p.m || !p.d) return t;
  const k = dateKey(t);
  return k == null ? t : fmtDate(k);
}
function fullDateKey(s) {
  if (typeof s !== 'string') return null;
  const p = parseViDate(s);
  return p && p.m && p.d ? dateKey(s) : null;
}
// Ngày sự kiện lấy từ mục lục màn
const eventDate = (a, b) => fmtRange(a, b);

// ───────── Chỉ dẫn nguyên tác ─────────
const BONE_REG_ALIAS = Object.freeze({
  'Đầu': 'Đầu', 'Phần đầu': 'Đầu', 'Đầu cốt': 'Đầu', 'Quân Cờ Ác Quỷ đầu': 'Đầu', 'Quân Cờ Ác Quỷ phần đầu': 'Đầu',
  '头': 'Đầu', '头部': 'Đầu', '头骨': 'Đầu', '头部魂骨': 'Đầu',
  'Thân mình': 'Thân mình', 'Thân': 'Thân mình', 'Khu cán': 'Thân mình', 'Thân cốt': 'Thân mình', 'Ngực': 'Thân mình', 'Quân Cờ Ác Quỷ thân': 'Thân mình', 'Quân Cờ Ác Quỷ thân mình': 'Thân mình',
  '躯干': 'Thân mình', '躯干骨': 'Thân mình', '胸骨': 'Thân mình', '躯干魂骨': 'Thân mình',
  'Tay trái': 'Tay trái', 'Tả tí': 'Tay trái', 'Cánh tay trái': 'Tay trái', 'Quân Cờ Ác Quỷ tay trái': 'Tay trái',
  '左臂': 'Tay trái', '左臂骨': 'Tay trái', '左手': 'Tay trái', '左臂魂骨': 'Tay trái',
  'Tay phải': 'Tay phải', 'Hữu tí': 'Tay phải', 'Cánh tay phải': 'Tay phải', 'Quân Cờ Ác Quỷ tay phải': 'Tay phải',
  '右臂': 'Tay phải', '右臂骨': 'Tay phải', '右手': 'Tay phải', '右臂魂骨': 'Tay phải',
  'Chân trái': 'Chân trái', 'Tả thoái': 'Chân trái', 'Quân Cờ Ác Quỷ chân trái': 'Chân trái',
  '左腿': 'Chân trái', '左腿骨': 'Chân trái', '左腿魂骨': 'Chân trái',
  'Chân phải': 'Chân phải', 'Hữu thoái': 'Chân phải', 'Quân Cờ Ác Quỷ chân phải': 'Chân phải',
  '右腿': 'Chân phải', '右腿骨': 'Chân phải', '右腿魂骨': 'Chân phải',
});
function normalizeBoneMap(v) {
  let pairs;
  if (Array.isArray(v)) {
    pairs = v
      .map((item, i) => (isObj(item) ? [['Bộ phận', 'Tên gọi', '部位', '名称'].map((n) => item[n]).find((x) => typeof x === 'string' && x.trim()) || String(i + 1), item] : null))
      .filter(Boolean);
  } else if (isObj(v)) {
    pairs = Object.entries(v);
  } else {
    return v;
  }
  const out = {};
  const extItems = [];
  for (const [rawKey, val] of pairs) {
    if (!isObj(val)) continue;
    const k = String(rawKey || '').trim();
    if (!k) continue;
    if (BONE_REG_ALIAS[k]) {
      out[BONE_REG_ALIAS[k]] = val;
      continue;
    }
    if (/^(?:Ngoại phụ\s*2|Ngoại phụ\s*nhị|Ngoại phụ\s*thứ\s*hai|Ngoại phụ\s*II|Quân Cờ Ác Quỷ ngoại phụ\s*2|外附二|外附2|第二外附|第二外附魂骨|外附魂骨二|副外附)$/iu.test(k)) {
      extItems.push({ pref: 'Ngoại phụ 2', val });
    } else if (/^(?:Ngoại phụ|Ngoại phụ\s*1|Ngoại phụ\s*nhất|Ngoại phụ\s*thứ\s*nhất|Ngoại phụ\s*I|Ngoại phụ Quân Cờ Ác Quỷ|Quân Cờ Ác Quỷ ngoại phụ|Quân Cờ Ác Quỷ ngoại phụ\s*1|外附|外附一|外附1|第一外附|第一外附魂骨|外附魂骨|外附魂骨一)$/iu.test(k) || /Ngoại phụ|外附/iu.test(k)) {
      const isPlain = /^(?:Ngoại phụ(?:\s*[12I]|\s*nhất|\s*nhị|\s*thứ\s*(?:nhất|hai))?|Quân Cờ Ác Quỷ ngoại phụ(?:\s*[12])?|Ngoại phụ Quân Cờ Ác Quỷ|外附(?:[一二12])?|第[一二]外附(?:魂骨)?|外附魂骨(?:[一二])?)$/iu.test(k);
      const fb = !isPlain ? k.replace(/^(?:Ngoại phụ|外附)[·・:\s-]*/iu, '').trim() : '';
      extItems.push({ pref: 'Ngoại phụ', val, fallbackName: fb });
    } else {
      out[k] = val;
    }
  }
  for (const item of extItems) {
    const bone = item.fallbackName && !item.val['Tên gọi'] ? { ...item.val, "Tên gọi": item.fallbackName } : item.val;
    if (item.pref === 'Ngoại phụ 2') {
      if (!out['Ngoại phụ 2']) out['Ngoại phụ 2'] = bone;
      else if (!out['Ngoại phụ']) out['Ngoại phụ'] = bone;
      else out['Ngoại phụ 2'] = bone;
    } else if (!out['Ngoại phụ']) {
      out['Ngoại phụ'] = bone;
    } else if (!out['Ngoại phụ 2']) {
      out['Ngoại phụ 2'] = bone;
    } else {
      out['Ngoại phụ'] = bone;
    }
  }
  return out;
}

function rebuildGuide(g, loc, opts) {
  const old = g['Sự kiện'] || {};
  const sameName = g['Màn'] === loc['Tên chỉ dẫn'] && loc['Tên chỉ dẫn'] != null;
  const hasTitleMismatch = loc['Sự kiện'].some(([id, , , title]) => old[id] && old[id]['Tiêu đề'] && old[id]['Tiêu đề'] !== title);
  const sameAct = sameName && !hasTitleMismatch;
  const keepUnstarted = !!(opts && opts.keepUnstarted);
  const events = {};
  for (const [id, a, b, title] of loc['Sự kiện']) {
    const prev = old[id];
    const keep = prev && (
      sameAct
        ? (!prev['Tiêu đề'] || prev['Tiêu đề'] === title)
        : (sameName || (loc['Nguồn gốc'] === 'Thiên Tiền Sử' && !loc['Màn'])) && prev['Tiêu đề'] === title
    );
    const o = keep ? prev : null;
    const status = o ? o['Trạng thái'] : 'Chưa xảy ra';
    const clearOrphan = !keepUnstarted && status === 'Chưa xảy ra';
    events[id] = {
      "Ngày tháng": eventDate(a, b), "Tiêu đề": title,
      "Trạng thái": status,
      "Nguyên nhân": o && !clearOrphan ? o['Nguyên nhân'] : '',
      "Hiệu ứng hồ điệp liên quan": o && !clearOrphan ? o['Hiệu ứng hồ điệp liên quan'] : [],
    };
  }
  g['Màn'] = loc['Tên chỉ dẫn'];
  g['Nguồn gốc'] = loc['Nguồn gốc'];
  g['Sự kiện'] = events;
  if (loc['Khóa màn']) g['Khóa màn'] = loc['Khóa màn'];
  else delete g['Khóa màn'];
  if (!sameAct || !g['Sự kiện hiện tại'] || !events[g['Sự kiện hiện tại']]) {
    const first = Object.entries(events).find(([, e]) => e['Trạng thái'] === 'Chưa xảy ra');
    g['Sự kiện hiện tại'] = first ? first[0] : null;
  }
}

// ───────── Dẫn xuất nhân vật ─────────
const ARMOR_FLOOR = 99;
const MECH_ACTIVE = /lái|điều khiển|xuất chiến|khởi động|kích hoạt|tác chiến|đang dùng|trang bị/iu;
const AUTO_KIND = Object.freeze({
  "Khải giáp Cấm Thủ": /Khải giáp Cấm Thủ/iu, "Thần trang cơ giáp": /Thần trang cơ giáp/iu, "Song Giáp Cấm Thủ": /Song Giáp Cấm Thủ/iu, "Cấm Thủ Hóa": /Chân Thân/iu, "Dung hợp kỹ": /Dung hợp kỹ/iu, "Cạn kiệt Ma lực": /Cạn kiệt Ma lực|Ma lực cạn kiệt/iu, "Long hạch nứt tổn": /Long hạch.*(?:nứt|tổn|vỡ)/iu,
});

function armorEffect(a, refLv) {
  if (!a || a['Trạng thái'] !== 'Đang trang bị') return null;
  const core = /Hạch tâm|Cốt lõi/iu.test(a['Hình thái']);
  const n = a['Số chữ'];
  const mul = calcArmorMul(a, refLv);
  const pct = Math.max(1, Math.round((mul - 1) * 100));
  const tag = core ? 'Bộ phận cốt lõi' : 'Hoàn chỉnh';
  const fitTxt = isNum(a['Độ ăn ý']) ? `, độ ăn ý ${a['Độ ăn ý']}%` : '';
  return { "Loại hình": 'Gia thành', "Mức độ": null, "Trị số": pct, "Còn lại": 'Đang trang bị', "Nguồn gốc": `Khải giáp Cấm Thủ ${n} chữ·${a['Tên gọi'] || 'Khải giáp Cấm Thủ'} (${tag}${fitTxt}, Chiến lực ×${mul.toFixed(2)})` };
}
function mechEffect(m) {
  if (!m || !MECH_ACTIVE.test(m['Trạng thái']) || !MECH_POWER_FLOOR[m['Màu sắc']]) return null;
  return { "Loại hình": 'Bảo đáy', "Mức độ": null, "Trị số": 0, "Còn lại": m['Trạng thái'], "Nguồn gốc": `Thần trang cơ giáp cấp ${m['Màu sắc']} ${m['Tên gọi']} (bảo đáy ${fmtPower(MECH_POWER_FLOOR[m['Màu sắc']])})` };
}

function autoEffects(p, refLv) {
  const manual = {};
  for (const [k, e] of entriesOf(p['Trạng thái hiệu lực'])) if (!e['Tự động']) manual[k] = { ...e };
  const auto = {};
  const add = (name, e) => { if (e) auto[name] = { ...e, "Tự động": true }; };
  const g = p['Trang bị'] || {};
  const ae = armorEffect(g['Khải giáp Cấm Thủ'], refLv), me = mechEffect(g['Thần trang cơ giáp']);
  if (ae && me) {
    add('Song Giáp Cấm Thủ', { "Loại hình": 'Gia thành', "Mức độ": null, "Trị số": Math.round((ae['Trị số'] || 0) + 18), "Còn lại": 'Khải giáp Cấm Thủ và Thần trang cơ giáp cùng trên thân', "Nguồn gốc": `${ae['Nguồn gốc']}＋${me['Nguồn gốc']}, Song Giáp Cấm Thủ hiệp đồng ×1.18` });
  } else {
    add('Khải giáp Cấm Thủ·' + (g['Khải giáp Cấm Thủ'] && g['Khải giáp Cấm Thủ']['Tên gọi'] || 'Khải giáp Cấm Thủ'), ae);
    add('Thần trang cơ giáp·' + (g['Thần trang cơ giáp'] && g['Thần trang cơ giáp']['Tên gọi'] || 'Thần trang cơ giáp'), me);
  }
  for (const [n, d] of entriesOf(p['Lĩnh vực'])) {
    if (!d || d['Trạng thái'] !== 'Đang triển khai') continue;
    const pct = clampN(Number(d['Phần trăm gia thành']) || 0, 0, 200);
    const dg = Math.round(((d['Tầng bậc'] === 'Thần cấp' ? 0.60 : 0.22) + (pct / 100) * 0.35) * 100);
    add(n + '·Triển khai', { "Loại hình": 'Gia thành', "Mức độ": null, "Trị số": dg, "Còn lại": 'Đang triển khai', "Nguồn gốc": `${n}${pct ? ` (${pct}%)` : ''}, Chiến lực +${dg}%` });
  }
  for (const [n, w] of entriesOf(p['Thần Khí'])) {
    if (w && w['Cấm Thủ Hóa'] === 'Đang triển khai') {
      const vg = w['Phẩm chất'] === 'Siêu Thần cấp' ? 48 : w['Phẩm chất'] === 'Thần cấp' ? 40 : 32;
      add('Cấm Thủ Hóa·' + n, { "Loại hình": 'Gia thành', "Mức độ": null, "Trị số": vg, "Còn lại": 'Đang triển khai', "Nguồn gốc": `Chân thân ${n}, Chiến lực +${vg}%` });
    }
  }
  for (const [fn, fu] of entriesOf(p['Dung hợp kỹ'])) {
    if (fu && fu['Trạng thái'] === 'Đang thi triển') {
      const tier = inferFusionTier(fn, fu['Phẩm cấp'], fu['Hiệu quả']);
      add('Dung hợp kỹ·' + fn, { "Loại hình": 'Gia thành', "Mức độ": null, "Trị số": 100, "Còn lại": 'Đang thi triển', "Nguồn gốc": `Kỹ năng dung hợp ${tier} "${fn}" hợp toán bộc phát` });
    }
  }
  if (p['Tài nguyên'] && p['Tài nguyên']['Ma lực'] <= 0) {
    add('Cạn kiệt Ma lực', { "Loại hình": 'Hạn chế', "Mức độ": 'Pháp tắc phong cấm', "Trị số": 76, "Còn lại": 'Trước khi hồi phục Ma lực', "Nguồn gốc": 'Ma lực cạn kiệt, không thể thi triển Thức kỹ & Lĩnh vực (Chiến lực ×0.24)' });
  }
  if (coreListOf(p).some((c) => isObj(c) && /Nứt|Tổn thương|Vỡ/iu.test(String(c['Giai đoạn'] || '')))) {
    add('Long hạch nứt tổn', { "Loại hình": 'Hạn chế', "Mức độ": 'Bị hạn chế nhẹ', "Trị số": 15, "Còn lại": 'Trước khi sửa chữa Long hạch', "Nguồn gốc": 'Long hạch nứt tổn, vận chuyển bị cản trở' });
  }
  const kinds = new Set();
  for (const k of Object.keys(auto)) for (const [kind, re] of Object.entries(AUTO_KIND)) if (re.test(k)) kinds.add(kind);
  const domains = Object.keys(auto).filter((k) => k.endsWith('·Triển khai')).map((k) => k.slice(0, -11));
  for (const [k, e] of Object.entries(manual)) {
    const text = k + ' ' + (e['Nguồn gốc'] || '');
    const dup = [...kinds].some((kind) => AUTO_KIND[kind].test(text)) || domains.some((d) => text.includes(d) && /Triển khai/iu.test(text));
    if (dup) { delete manual[k]; continue; }
    if (e['Loại hình'] === 'Hạn chế' && e['Trị số'] < 0) e['Trị số'] = -e['Trị số'];
    if (e['Loại hình'] === 'Gia thành' && !/tạc hoàn|炸环/iu.test(text)) e['Trị số'] = clampN(e['Trị số'], 0, 35);
    else if (e['Loại hình'] === 'Gia thành') e['Trị số'] = clampN(e['Trị số'], 0, 75);
  }
  return { ...manual, ...auto };
}

function enforceRings(p) {
  for (const [, w] of entriesOf(p['Thần Khí'])) {
    let plain = 0;
    for (const r of w['Ấn thức tỉnh']) {
      if (!r['Thần cấp']) { plain += 1; if (plain > 9) r['Thần cấp'] = true; }
      r['Màu sắc'] = r['Màu đặc biệt'] || ringColor(r);
      r['Vân vàng'] = goldLines(r, ringColor(r));
    }
  }
  // Khi chỉ có một Thần Khí thì mặc định nó đang sử dụng; khi nhiều cái đều đánh dấu đang sử dụng thì chỉ giữ cái đầu tiên
  const souls = entriesOf(p['Thần Khí']).filter(([, w]) => w['Hình thái'] !== 'Huyết mạch');
  const on = souls.filter(([, w]) => w['Đang sử dụng']);
  if (!on.length && souls.length) souls[0][1]['Đang sử dụng'] = true;
  else on.slice(1).forEach(([, w]) => { w['Đang sử dụng'] = false; });
}

function enforceLevel(p, part, isHero) {
  if (!isNum(p['Cấp bậc Ma lực'])) {
    if (isHero) p['Tiến độ tu vi'] = null;
    return;
  }
  // v1.4: Không ép cứng trần cấp Ma lực theo số Ấn thức tỉnh (chỉ nhắc nhở bình cảnh ở Ngưỡng tiếp theo để tránh kẹt cấp khi chưa ghi đủ hoàn)
  if (!isTrueGod(p)) p['Cấp bậc Ma lực'] = Math.min(p['Cấp bậc Ma lực'], 99);
  if (!isHero) return;
  if (isTrueGod(p)) { p['Tiến độ tu vi'] = null; return; }
  let L = p['Cấp bậc Ma lực'];
  let prog = isNum(p['Tiến độ tu vi']) ? Math.max(0, Math.round(p['Tiến độ tu vi'])) : 0;
  if (L >= 99) {
    p['Tiến độ tu vi'] = 100;
    return;
  }
  // Khi đã có Tu Hành Bạ (v2.1+), việc cộng dồn >=100 và cuộn lên cấp do settleTraining / xlCash đảm nhiệm, không pre-roll trong Schema.parse
  if (isObj(p['Tu Hành Bạ'])) return;
  const cap = heroBottleneck(p);
  if (prog >= 100 && L < cap) {
    const gain = Math.min(Math.floor(prog / 100), cap - L);
    L += gain;
    prog -= gain * 100;
    p['Cấp bậc Ma lực'] = L;
  }
  if (L >= 99) {
    p['Tiến độ tu vi'] = 100;
  } else if (L >= cap) {
    // Đang chạm bình cảnh (10, 20... 90): cho phép nén bình cảnh tối đa 300%, hấp thụ Ấn thức tỉnh mới sẽ tự xả lên cấp
    p['Tiến độ tu vi'] = clampN(prog, 0, 300);
  } else {
    p['Tiến độ tu vi'] = clampN(prog, 0, 99);
  }
}

const BAD_CALL_PREFIX = /^(?:cậu|tớ|mình|tôi|ta|ngươi|hắn|gã|mụ|nàng|chàng|cô|chú|bác|dì|dượng|mợ|thím|ông|bà|anh|chị|em|bé|ả|thầy|bạn|cha|mẹ|bố|má|con|vợ|chồng|lão sư|sư phụ|sư tôn|sư mẫu|sư bá|sư thúc|sư tổ|sư huynh|sư tỷ|sư đệ|sư muội|đại sư huynh|đại sư tỷ|nhị sư huynh|nhị sư tỷ|tam sư huynh|tam sư tỷ|tiểu sư đệ|tiểu sư muội|huynh trưởng|tiền bối|hậu bối|vãn bối|tiểu bối|lão nhân|lão giả|lão đầu|lão phu|lão hủ|lão gia|lão thái|đại thúc|đại thẩm|thúc thúc|bá phụ|bá mẫu|phụ thân|mẫu thân|dưỡng phụ|dưỡng mẫu|nghĩa phụ|nghĩa mẫu|nhi tử|nữ nhi|phu quân|thê tử|nương tử|trượng phu|chủ thượng|chủ nhân|điện hạ|bệ hạ|giáo viên|thầy giáo|cô giáo|giảng viên|chủ nhiệm|lớp trưởng|đồng học|bạn học|học sinh|học viên|tân sinh|thiếu niên|thiếu nữ|thanh niên|cậu bé|cô bé|đứa bé|đứa trẻ|nhóc|nha đầu|tiểu nha đầu|tiểu cô nương|tiểu gia hỏa|tiểu quái vật)(?=$|[\s,./|()\-–—:;=])/iu;
const BAD_CALL_EXACT = /^(?:y|ba|lão|nhỏ|huynh|đệ|tỷ|muội|ca|ca ca|đại ca|nhị ca|tam ca|tứ ca|tỷ tỷ|đại tỷ|nhị tỷ|tam tỷ|đệ đệ|tiểu đệ|muội muội|tiểu muội|thúc|bá|con trai|con gái|con nuôi|cha nuôi|mẹ nuôi|thái tử|hoàng tử|công chúa|giáo hoàng|tông chủ|môn chủ|viện trưởng|phó viện trưởng|trưởng lão|cung phụng|đội trưởng|phó đội trưởng|đoàn trưởng|tháp chủ|phó tháp chủ|điện chủ|thành chủ|các chủ)$/iu;
const BAD_CALL_SUFFIX = /\s+(?:lão sư|sư phụ|sư tôn|sư huynh|sư tỷ|sư đệ|sư muội|tiền bối|thúc thúc|đại thúc|đại thẩm|ca ca|tỷ tỷ|đệ đệ|muội muội|phụ thân|mẫu thân|giáo viên|chủ nhiệm|ca|đệ|muội|huynh|thúc)$/iu;
function cleanCallName(call, fullName) {
  const s = String(call == null ? '' : call).trim();
  if (!s) return null;
  if (fullName && s.toLowerCase() === String(fullName).trim().toLowerCase()) return null;
  if (/[\/|↔→←]|(?:\s+-\s+)/u.test(s)) return null;
  if (BAD_CALL_PREFIX.test(s) || BAD_CALL_EXACT.test(s) || BAD_CALL_SUFFIX.test(s)) return null;
  return s;
}

function finishSpirits(p) {
  const souls = entriesOf(p['Thần Khí']);
  const known = (name) => souls.some(([, w]) => isObj(w['Khế ước linh']) && w['Khế ước linh'][name]);
  for (const [, w] of souls) {
    if (!isObj(w['Khế ước linh'])) w['Khế ước linh'] = {};
    for (const r of w['Ấn thức tỉnh'] || []) {
      const name = r['Khế ước linh'] && typeof r['Khế ước linh']['Tên gọi'] === 'string' ? r['Khế ước linh']['Tên gọi'].trim() : '';
      if (!name || known(name)) continue;
      w['Khế ước linh'][name] = { "Niên hạn": r['Niên hạn'], "Chủng tộc": '', "Cổ Long Vương": !!r['Cổ Long Vương'], "Nguồn gốc": 'Khác', "Có ý thức": null, "Trạng thái": 'Bình thường', "Năng lực thiên phú": '', "Cung cấp Ấn thức tỉnh": [], "Chiến lực bản thể": null, "Kỹ năng": [] };
    }
  }
  for (const [, w] of souls) {
    for (const [name, sp] of Object.entries(w['Khế ước linh'])) {
      const rings = [];
      (w['Ấn thức tỉnh'] || []).forEach((r, i) => { if (r['Khế ước linh'] && String(r['Khế ước linh']['Tên gọi'] || '').trim() === name) rings.push(String(i + 1)); });
      if (rings.length) sp['Cung cấp Ấn thức tỉnh'] = rings;
      if (sp['Có ý thức'] == null) sp['Có ý thức'] = sp['Nguồn gốc'] !== 'Nhân tạo';
    }
  }
}
const SELF_CAP = Object.freeze({ "Nhân vật chính": 12, "NPC": 6 });
function selfTaken(p) {
  const taken = new Set();
  const put = (n) => { if (typeof n === 'string' && n.trim()) taken.add(n.trim()); };
  for (const [, w] of entriesOf(p['Thần Khí'])) for (const r of (w && w['Ấn thức tỉnh']) || []) for (const k of (r && r['Thức kỹ']) || []) put(k && k['Tên gọi']);
  for (const [, b] of entriesOf(p['Quân Cờ Ác Quỷ'])) for (const k of (b && b['Kỹ năng']) || []) put(k && k['Tên gọi']);
  for (const box of [p['Bí pháp'], p['Lĩnh vực'], p['Dung hợp kỹ']]) for (const [n] of entriesOf(box)) put(n);
  return taken;
}
function finishSelfSkills(p, isHero) {
  const taken = selfTaken(p);
  const cap = isHero ? SELF_CAP['Nhân vật chính'] : SELF_CAP['NPC'], out = {};
  for (const [n, x] of entriesOf(p['Tuyệt kỹ tự sáng'])) {
    if (taken.has(n) || Object.keys(out).length >= cap) continue;
    if (x['Người sáng tạo'] && (x['Người sáng tạo'] === p['Họ tên'] || /^(?:Bản thân|Tự sáng tạo|Chính mình|本人|自己|自创|自身)$/iu.test(x['Người sáng tạo']))) x['Người sáng tạo'] = null; // 名称
    out[n] = x;
  }
  p['Tuyệt kỹ tự sáng'] = out;
}

function finishPerson(p, part, isHero, nameKey, today) {
  if (!DL_PARSE_CTX.skipGodGuard) guardGodSoul(p, p['Họ tên'] || (isHero ? 'Nhân vật chính' : 'Nhân vật'));
  for (const [, w] of entriesOf(p['Thần Khí'])) {
    if (!w) continue;
    if (!w['Giới thiệu'] || !String(w['Giới thiệu']).trim()) delete w['Giới thiệu'];
  }
  if (isHero) {
    for (const k of ['Tính cách', 'Gia thế', 'Quan hệ ban đầu']) if (!p[k] || !String(p[k]).trim()) delete p[k];
  }
  if ('Xưng hô' in p) p['Xưng hô'] = cleanCallName(p['Xưng hô'], p['Họ tên']);
  enforceRings(p);
  enforceLevel(p, part, isHero);
  finishSpirits(p);
  finishSelfSkills(p, isHero);
  fillCanonMoves(p, nameKey || p['Họ tên'], part, today, isHero, isHero ? SELF_CAP['Nhân vật chính'] : SELF_CAP['NPC'], selfTaken(p));
  if (p['Cấp bậc Ma lực'] !== 99 || isTrueGod(p)) p['Cực hạn giai vị'] = null;
  const a = p['Trang bị']['Khải giáp Cấm Thủ'];
  if (a) a['Số chữ'] = Math.min(a['Số chữ'], part === 'DxD Sau' || isTrueGod(p) || (isNum(p['Cấp bậc Ma lực']) && p['Cấp bậc Ma lực'] >= 100) ? 6 : 4);
  const maxSp = maxSoulPower(p, part);
  const hadMax = isNum(p['Tài nguyên']['Ma lực tối đa']);
  if (!hadMax && p['Tài nguyên']['Ma lực'] <= 100) {
    p['Tài nguyên']['Ma lực'] = Math.round(clampN(p['Tài nguyên']['Ma lực'], 0, 100) / 100 * maxSp);
  } else {
    p['Tài nguyên']['Ma lực'] = clampN(Math.round(p['Tài nguyên']['Ma lực']), 0, maxSp);
  }
  p['Tài nguyên']['Ma lực tối đa'] = maxSp;
  p['Tinh thần lực']['Cảnh giới'] = p['Tinh thần lực']['Thần thức'] ? null : spiritRealm(p['Tinh thần lực']['Điểm số'], part);
  if (p['Thần đồ'] && isObj(p['Thần đồ']['Thần binh'])) {
    for (const [an, art] of entriesOf(p['Thần đồ']['Thần binh'])) if (art) art['Phẩm cấp'] = inferArtifactTier(an, art['Phẩm cấp'], art['Giải thích']);
  }
  if (isObj(p['Dung hợp kỹ'])) {
    for (const [fn, fu] of entriesOf(p['Dung hợp kỹ'])) if (fu) fu['Phẩm cấp'] = inferFusionTier(fn, fu['Phẩm cấp'], fu['Hiệu quả']);
  }
  const refLv = realmLvOfPower(calcBasePower(p, part));
  p['Trạng thái hiệu lực'] = autoEffects(p, refLv);
  p['Chiến lực'] = calcPersonPower(p, part);
  p['Danh hiệu'] = titleOf(p, part);
  p['Ngưỡng tiếp theo'] = nextHurdle(p, part, isHero);
  const auto = [];
  if (p['Tài nguyên']['Ma lực'] <= 0) auto.push('Cạn kiệt Ma lực');
  if (p['Tài nguyên']['Tinh thần'] <= 0) auto.push('Tinh thần suy sụp');
  if (p['Tài nguyên']['Khí huyết'] <= 0) auto.push('Hấp hối');
  p['Trạng thái tự động'] = auto;
}

// ───────── Khí vận (phần không trạng thái; đối chiếu trước/sau nằm trong guardLuck bên dưới) ─────────
const LUCK_MAX = 9, RAINBOW_MAX = 2;
const LUCK_BAD = (e) => !!e && (e['Phẩm cấp'] === 'Ách' || e['Phẩm cấp'] === 'Tuyệt');
function finishLuck(L, today) {
  if (!L || !isObj(L['Từ khóa'])) return;
  for (const e of Object.values(L['Từ khóa'])) {
    const bad = LUCK_BAD(e);
    if (bad || e['Phẩm cấp'] === 'Thải' || e['Nguồn gốc'] === 'Tấn giai') e['Tấn giai'] = null;
    if (!bad) e['Hóa giải'] = null;
    if (e['Phẩm cấp'] !== 'Tuyệt') e['Tử kiếp'] = null;
    else if (!e['Tử kiếp']) e['Tử kiếp'] = { "Điều kiện": 'Điều kiện chưa rõ', "Triệu chứng": 'Chưa hiện', "Thời hạn": null };
    const end = e['Tử kiếp'] ? fullDateKey(e['Tử kiếp']['Thời hạn']) : null;
    e['Đếm ngược'] = end != null && today != null ? dayNo(end) - dayNo(today) : null;
  }
}

// ───────── Chiến đấu ─────────
function finishBattle(b, r, hero, part) {
  b['Định mức sát thương'] = b['Đang giao chiến'] ? DAMAGE_MODE[r['Thời không']['Tầng thời gian']] || 'Chân thực' : null;
  if (!b['Đang giao chiến']) {
    b['Hiệp'] = 0;
    b['Tích thế'] = 0;
  }
  const info = {};
  for (const [oppName, o] of entriesOf(b['Đối thủ'])) {
    const linked = o['Hồ sơ'] && r['Nhân vật'][o['Hồ sơ']];
    if (linked) {
      o['Chiến lực'] = { ...linked['Chiến lực'], "Vùng nhân": { ...linked['Chiến lực']['Vùng nhân'], "Chi tiết": [...(linked['Chiến lực']['Vùng nhân']['Chi tiết'] || [])] } };
      o['So sánh'] = linked['So sánh'];
      info[oppName] = { "Bậc thường thái": realmLvOfPower(linked['Chiến lực']['Thường thái']), "Thần vị": isTrueGod(linked) };
      continue;
    }
    const eff = {};
    for (const [k, e] of entriesOf(o['Trạng thái hiệu lực'])) eff[k] = e['Loại hình'] === 'Hạn chế' && e['Trị số'] < 0 ? { ...e, "Trị số": -e['Trị số'] } : e;
    o['Trạng thái hiệu lực'] = eff;
    const oppGod = !!(o['Thần vị'] || (o['Thần giai'] && GOD_LEVEL[o['Thần giai']] >= 100) || (part === 'DxD Sau' && isNum(o['Cấp bậc Ma lực']) && o['Cấp bậc Ma lực'] >= 100));
    const synth = {
      "Họ tên": oppName, "Xuất thân": o['Xuất thân'], "Cấp bậc Ma lực": o['Cấp bậc Ma lực'], "Niên hạn tu vi": o['Niên hạn tu vi'], "Cổ Long Vương": o['Cổ Long Vương'],
      "Thần giai": o['Thần giai'] || (oppGod ? 'Thần Linh Hạ Vị' : null),
      "Thần đồ": oppGod ? { "Thần vị": { "Thần giai": o['Thần giai'] || 'Thần Linh Hạ Vị' } } : {},
      "Tài nguyên": { "Khí huyết": o['Tài nguyên'] ? o['Tài nguyên']['Khí huyết'] : 100, "Ma lực": 100 },
      "Trạng thái hiệu lực": eff, "Huyết mạch": o['Huyết mạch'], "Giải thích": o['Giải thích'],
    };
    o['Chiến lực'] = calcPersonPower(synth, part);
    o['So sánh'] = comparePower(hero['Chiến lực']['Thực chiến'], o['Chiến lực']['Thực chiến']);
    info[oppName] = { "Bậc thường thái": realmLvOfPower(o['Chiến lực']['Thường thái']), "Thần vị": oppGod };
  }
  return info;
}

// ───────── Gốc ─────────
function finishRoot(r) {
  SBC_NOTES.length = 0;
  const t = r['Thời không'], g = r['Chỉ dẫn nguyên tác'];
  const key = fullDateKey(t['Ngày giới ngoại']);
  const hint = { "Phần hiện tại": t['Phần hiện tại'], "Màn": g['Màn'], "Tầng thời gian": t['Tầng thời gian'], "Khóa màn": g['Khóa màn'] };
  const part = (key != null || g['Khóa màn']) ? contentPart(ACT_INDEX, key, hint) : t['Phần hiện tại'];
  const loc = locateAct(ACT_INDEX, key, { "Màn": g['Màn'], "Sự kiện": g['Sự kiện'], "Khóa màn": g['Khóa màn'] }, hint, { lockAct: DL_PARSE_CTX.lockAct });
  t['Phần hiện tại'] = part || t['Phần hiện tại'] || null;
  t['Thiên hiện tại'] = loc['Thiên'];
  t['Màn hiện tại'] = loc['Màn'];
  t['Màn tiếp theo'] = loc['Màn tiếp theo'];
  rebuildGuide(g, loc, { keepUnstarted: DL_PARSE_CTX.lockAct });
  if (key == null && !g['Khóa màn']) g['Nguồn gốc'] = 'Không';

  const P = part || 'Tiền Truyện';
  const hero = r['Nhân vật chính'];
  hero['Huyết mạch'] = finishBloods(hero['Huyết mạch'], hero['Họ tên'] || 'Nhân vật chính');
  finishLuck(hero['Khí vận'], key);
  finishPerson(hero, P, true, hero['Họ tên'], key);
  xlFinish(hero, true, false);
  if (hero['Họ tên'] && r['Nhân vật'][hero['Họ tên']]) delete r['Nhân vật'][hero['Họ tên']];

  for (const [n, p] of entriesOf(r['Nhân vật'])) {
    if (!p['Họ tên']) p['Họ tên'] = n;
    if (!Object.keys(p['Huyết mạch']).length) p['Huyết mạch'] = canonBloods(n, P, key) || (p['Xuất thân'] === 'Sinh vật thần thoại' ? speciesBloods(p['Chủng tộc']) : null) || {};
    p['Huyết mạch'] = finishBloods(p['Huyết mạch'], n);
    fillCanonCoreSpirit(p, n, P, key);
    finishPerson(p, P, false, n, key);
    xlFinish(p, false);
    p['Giai đoạn hảo cảm'] = affectionStage(p['Độ hảo cảm']);
  }
  applyActiveFusions(r, P);

  for (const [, p] of entriesOf(r['Nhân vật'])) {
    p['So sánh'] = comparePower(hero['Chiến lực']['Thực chiến'], p['Chiến lực']['Thực chiến']);
  }
  for (const [n, o] of entriesOf(r['Chiến đấu']['Đối thủ'])) o['Huyết mạch'] = finishBloods(o['Huyết mạch'], n);
  const info = finishBattle(r['Chiến đấu'], r, hero, P);
  if (applyBloodRelations(r, P, info)) {
    for (const [, p] of entriesOf(r['Nhân vật'])) p['So sánh'] = comparePower(hero['Chiến lực']['Thực chiến'], p['Chiến lực']['Thực chiến']);
    for (const [, o] of entriesOf(r['Chiến đấu']['Đối thủ'])) {
      const linked = o['Hồ sơ'] && r['Nhân vật'][o['Hồ sơ']];
      if (linked) { o['Chiến lực'] = linked['Chiến lực']; o['So sánh'] = linked['So sánh']; }
      else o['So sánh'] = comparePower(hero['Chiến lực']['Thực chiến'], o['Chiến lực']['Thực chiến']);
    }
  }
  for (const [n, it] of entriesOf(r['Hành trang'])) if (it['Số lượng'] <= 0) delete r['Hành trang'][n];
  r['Ví tiền'] = normalizeWallet(r['Ví tiền'], part);
  r['Quyến thuộc'] = finishSect(r['Quyến thuộc'], r, P, key);
  if (r['Nâng cấp tự sự'] !== true) delete r['Nâng cấp tự sự'];
  return r;
}

// ───────── Kiểm soát Khí vận (chạy trong sự kiện kết thúc cập nhật MVU, đối chiếu dữ liệu trước và sau) ─────────
const OMEN_NO = Object.freeze({ "Chưa hiện": 0, "Sắp tới": 1, "Giáng lâm": 2 });
function guardLuck(prev, next) {
  const N = next && isObj(next['Nhân vật chính']) ? next['Nhân vật chính']['Khí vận'] : null;
  if (!isObj(N) || !isObj(N['Từ khóa'])) return null;
  const P = prev && isObj(prev['Nhân vật chính']) && isObj(prev['Nhân vật chính']['Khí vận']) ? prev['Nhân vật chính']['Khí vận'] : {};
  const pe = isObj(P['Từ khóa']) ? P['Từ khóa'] : {};
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const log = [];
  if (isObj(P['Kết cục']) && P['Kết cục']['Đã kết thúc'] && !same(N['Kết cục'], P['Kết cục'])) {
    N['Kết cục'] = copy(P['Kết cục']);
    log.push('Kết cục đã ghi, không thể rút lại hay sửa đổi');
  }

  const ne = N['Từ khóa'];
  for (const [k, e] of Object.entries(ne)) {
    const o = pe[k];
    if (!LUCK_BAD(o)) continue;
    if (!same(e['Hóa giải'], o['Hóa giải'])) { e['Hóa giải'] = copy(o['Hóa giải']); log.push(`${k}: Điều kiện hóa giải đã khóa, khôi phục lại`); }
    if (!o['Tử kiếp']) continue;
    if (!e['Tử kiếp'] || (e['Tử kiếp']['Điều kiện'] === 'Điều kiện chưa rõ' && o['Tử kiếp']['Điều kiện'] !== 'Điều kiện chưa rõ')) {
      e['Tử kiếp'] = copy(o['Tử kiếp']);
      log.push(`${k}: Tử kiếp không thể bị xóa, khôi phục lại`);
      continue;
    }
    if (e['Tử kiếp']['Điều kiện'] !== o['Tử kiếp']['Điều kiện']) {
      e['Tử kiếp']['Điều kiện'] = o['Tử kiếp']['Điều kiện'];
      log.push(`${k}: Điều kiện tử kiếp đã khóa, khôi phục lại`);
    }
    const a = OMEN_NO[o['Tử kiếp']['Triệu chứng']], b = OMEN_NO[e['Tử kiếp']['Triệu chứng']];
    if (b < a && !(b === 0 && e['Trạng thái'] === 'Áp chế')) {
      e['Tử kiếp']['Triệu chứng'] = o['Tử kiếp']['Triệu chứng'];
      log.push(`${k}: Triệu chứng chỉ đi tới, muốn lùi về Chưa hiện phải Áp chế thành công trước, khôi phục về ${o['Tử kiếp']['Triệu chứng']}`);
    }
  }

  const back = {};
  const fresh = Object.keys(ne).filter((k) => ne[k]['Phẩm cấp'] === 'Thải' && !(pe[k] && pe[k]['Phẩm cấp'] === 'Thải'));
  let rainbow = Object.values(ne).filter((e) => e['Phẩm cấp'] === 'Thải').length;
  for (let i = fresh.length - 1; i >= 0 && rainbow > RAINBOW_MAX; i -= 1) {
    const y = fresh[i];
    delete ne[y];
    rainbow -= 1;
    const gone = (k) => !(k in ne) && !(k in back) && pe[k] && pe[k]['Phẩm cấp'] === 'Kim' && pe[k]['Tấn giai'];
    let x = pe[y] && pe[y]['Phẩm cấp'] === 'Kim' ? y : null;
    if (!x) x = Object.keys(pe).find((k) => gone(k) && pe[k]['Tấn giai']['Tên sau tấn giai'] === y) || null;
    if (!x) x = Object.keys(pe).find((k) => gone(k) && !pe[k]['Tấn giai']['Tên sau tấn giai']) || null;
    if (x) {
      back[x] = copy(pe[x]);
      back[x]['Tấn giai']['Tiến độ'] = 'Đã đầy suất Thải';
      log.push(`Bậc Thải đã đủ ${RAINBOW_MAX} từ khóa: thu hồi “${y}”, “${x}” dừng ở bậc Kim`);
    } else log.push(`Bậc Thải đã đủ ${RAINBOW_MAX} từ khóa: thu hồi “${y}” mới thêm`);
  }

  const merged = { ...ne, ...back };
  const order = [...Object.keys(pe).filter((k) => k in merged), ...Object.keys(merged).filter((k) => !(k in pe))];
  const out = {};
  for (const k of order) {
    if (Object.keys(out).length >= LUCK_MAX) { log.push(`Từ khóa đã đủ ${LUCK_MAX} mục: thu hồi “${k}”`); continue; }
    out[k] = merged[k];
  }
  N['Từ khóa'] = out;
  finishLuck(N, next['Thời không'] ? fullDateKey(next['Thời không']['Ngày giới ngoại']) : null);
  return log.length ? log : null;
}

// Hậu xử lý chuyển màn sau khi toàn bộ JSONPatch của lượt đã chạy xong:
// Nếu trong lượt này đã đổi từ màn cũ sang màn mới, mọi thao tác patch Sự kiện / Sự kiện hiện tại
// chạy sau lệnh đổi ngày vốn nhắm vào màn cũ nên không được rò sang màn mới.
function reconcileActTransition(prev, next) {
  if (!isObj(prev) || !isObj(next)) return false;
  const pg = prev['Chỉ dẫn nguyên tác'], ng = next['Chỉ dẫn nguyên tác'];
  if (!isObj(pg) || !isObj(ng)) return false;
  const beforeAct = pg['Màn'];
  const afterAct = ng['Màn'];
  if (!beforeAct || !afterAct || beforeAct === afterAct) return false;
  const t = next['Thời không'];
  const key = t ? fullDateKey(t['Ngày giới ngoại']) : null;
  const loc = locateAct(ACT_INDEX, key, { "Màn": afterAct, "Sự kiện": {} });
  if (t) {
    t['Thiên hiện tại'] = loc['Thiên'];
    t['Màn hiện tại'] = loc['Màn'];
    t['Màn tiếp theo'] = loc['Màn tiếp theo'];
  }
  ng['Màn'] = null;
  ng['Sự kiện'] = {};
  ng['Sự kiện hiện tại'] = null;
  rebuildGuide(ng, loc);
  if (key == null) ng['Nguồn gốc'] = 'Không';
  return true;
}

// ───────── Bảo vệ Tiếng lòng nhân vật không có mặt (thanh trạng thái chỉ hiện Tiếng lòng nhân vật có mặt; cấm cập nhật Tiếng lòng nhân vật vắng mặt hoặc rời sân) ─────────
function guardOffSceneMind(prev, next, opts) {
  if (opts && opts.externalRepair) return null;
  const np = next && isObj(next['Nhân vật']) ? next['Nhân vật'] : null;
  if (!np) return null;
  const pp = prev && isObj(prev['Nhân vật']) ? prev['Nhân vật'] : {};
  const log = [];
  for (const [name, p] of Object.entries(np)) {
    if (!isObj(p) || p['Có mặt']) continue;
    const oldP = isObj(pp[name]) ? pp[name] : null;
    const want = oldP && typeof oldP['Tiếng lòng'] === 'string' ? oldP['Tiếng lòng'] : '';
    if ((p['Tiếng lòng'] || '') !== want) {
      p['Tiếng lòng'] = want;
      log.push(name);
    }
  }
  return log.length ? log : null;
}

// ───────── Chuyển cảnh xuyên phần (chạy trong sự kiện kết thúc cập nhật MVU, cần dữ liệu trước và sau cập nhật) ─────────
// Trả về giải thích thay đổi (dùng cho kiểm thử và nhật ký); sửa trực tiếp next
function crossPart(prev, next) {
  const before = prev && prev['Thời không'] ? fullDateKey(prev['Thời không']['Ngày giới ngoại']) : null;
  const after = next && next['Thời không'] ? fullDateKey(next['Thời không']['Ngày giới ngoại']) : null;
  if (before == null || after == null) return null;
  const from = contentPart(ACT_INDEX, before, prev['Thời không']), to = contentPart(ACT_INDEX, after, next['Thời không']);
  if (partNo(to) <= partNo(from)) return null;
  const log = { "Từ": from, "Đến": to, "Lưu trữ": [], "Thu hẹp": [], "Xóa sạch": [] };
  const oldPeople = (prev['Nhân vật'] && Object.keys(prev['Nhân vật'])) || [];
  next['Lưu trữ nhân vật'] = isObj(next['Lưu trữ nhân vật']) ? next['Lưu trữ nhân vật'] : {};
  for (const name of oldPeople) {
    const p = next['Nhân vật'] && next['Nhân vật'][name];
    if (!p || p['Thủ đoạn trường tồn']) continue;
    if (!next['Lưu trữ nhân vật'][name]) {
      const labels = Array.isArray(p['Nhãn quan hệ']) && p['Nhãn quan hệ'].length ? p['Nhãn quan hệ'].join('、') : affectionStage(p['Độ hảo cảm']);
      next['Lưu trữ nhân vật'][name] = { "Kết cục": `Kết cục sau khi kết thúc ${from} chưa viết rõ`, "Quan hệ": labels };
    }
    delete next['Nhân vật'][name];
    log['Lưu trữ'].push(name);
  }
  // Hiệu ứng hồ điệp còn đang diễn ra thu hẹp thành Viết lại vĩnh viễn xuyên phần
  next['Viết lại vĩnh viễn'] = isObj(next['Viết lại vĩnh viễn']) ? next['Viết lại vĩnh viễn'] : {};
  for (const [id, b] of entriesOf(next['Hiệu ứng hồ điệp'])) {
    let n = 1;
    while (next['Viết lại vĩnh viễn']['P' + n]) n += 1;
    next['Viết lại vĩnh viễn']['P' + n] = { "Nội dung": `${b['Tên gọi'] || id}: ${b['Hướng đi thực tế'] || '(Hướng đi thực tế chưa viết)'}`, "Phạm vi ảnh hưởng": 'Xuyên phần' };
    log['Thu hẹp'].push(id);
  }
  next['Hiệu ứng hồ điệp'] = {};
  for (const [id, m] of entriesOf(next['Viết lại vĩnh viễn'])) {
    if (m['Phạm vi ảnh hưởng'] !== 'Xuyên phần') { delete next['Viết lại vĩnh viễn'][id]; log['Xóa sạch'].push(id); }
  }
  // Sắp xếp lại mã số thành P1, P2……
  next['Viết lại vĩnh viễn'] = Object.fromEntries(Object.values(next['Viết lại vĩnh viễn']).map((m, i) => ['P' + (i + 1), m]));
  if (next['Chiến đấu']) next['Chiến đấu'] = { ...next['Chiến đấu'], "Đang giao chiến": false, "Hiệp": 0, "Đối thủ": {}, "Phe ta": [], "Tích thế": 0, "Chiến thuật": null, "Phán quyết": null, "Cục diện": null, "Địa điểm": null, "Định mức sát thương": null };
  if (prev && isObj(prev['Quyến thuộc']) && prev['Quyến thuộc']['Tên gọi'] && isObj(next['Quyến thuộc']) && next['Quyến thuộc']['Tên gọi'] && typeof syncCrossPartVault === 'function') {
    const cpFrom = sectCoinPart(prev['Quyến thuộc'], before, from);
    const cpTo = sectCoinPart(next['Quyến thuộc'], after, to);
    if (cpFrom !== cpTo && syncCrossPartVault(prev['Quyến thuộc'], next['Quyến thuộc'], cpFrom, cpTo)) {
      finishSect(next['Quyến thuộc'], next, to, after);
    }
  }
  return log;
}

function yearOfDate(s) {
  if (typeof s !== 'string' || !s.trim()) return null;
  const p = parseViDate(s);
  if (!p || !isNum(p.y)) return null;
  return (p.bc ? -1 : 1) * p.y;
}

// Tự động cộng Tuổi (và Niên hạn tu vi của Sinh vật thần thoại thân thú) khi Ngày giới ngoại sang năm mới;
// chỉ cộng cho nhân vật đã tồn tại từ lượt trước và AI chưa tự sửa trường đó trong lượt này để tránh cộng đúp.
function advanceAges(prev, next, opts = {}) {
  if (!isObj(prev) || !isObj(next)) return { delta: 0, aged: [], refresh: false };
  const y0 = isObj(prev['Thời không']) ? yearOfDate(prev['Thời không']['Ngày giới ngoại']) : null;
  const y1 = isObj(next['Thời không']) ? yearOfDate(next['Thời không']['Ngày giới ngoại']) : null;
  if (y0 == null || y1 == null) return { delta: 0, aged: [], refresh: false };
  const delta = (y0 < 0 && y1 > 0) ? (y1 - y0 - 1) : (y1 - y0);
  if (delta <= 0) return { delta: 0, aged: [], refresh: false };
  const heir = !!(opts && opts.heir);
  const aged = [];
  let refresh = false;

  const bumpAge = (po, no, label) => {
    if (!isObj(po) || !isObj(no)) return;
    if (isNum(po['Tuổi']) && isNum(no['Tuổi']) && no['Tuổi'] === po['Tuổi']) {
      no['Tuổi'] = clampN(Math.round(no['Tuổi'] + delta), 0, 1e7);
      aged.push(label);
    }
  };
  const bumpBeastYears = (po, no, isBeastForm) => {
    if (!isBeastForm || !isObj(po) || !isObj(no)) return;
    if (isNum(po['Niên hạn tu vi']) && isNum(no['Niên hạn tu vi']) && no['Niên hạn tu vi'] === po['Niên hạn tu vi']) {
      no['Niên hạn tu vi'] = clampN(Math.round(no['Niên hạn tu vi'] + delta), 0, 1e8);
      refresh = true;
    }
  };

  const ph = prev['Nhân vật chính'], nh = next['Nhân vật chính'];
  if (!heir && isObj(ph) && isObj(nh) && ph['Họ tên'] === nh['Họ tên']) {
    bumpAge(ph, nh, nh['Họ tên'] || 'Nhân vật chính');
    bumpBeastYears(ph, nh, nh['Xuất thân'] === 'Sinh vật thần thoại' && nh['Hình thái'] === 'Thân thú');
  }

  const prevPeople = isObj(prev['Nhân vật']) ? prev['Nhân vật'] : {};
  for (const [name, np] of entriesOf(next['Nhân vật'])) {
    const pp = prevPeople[name];
    if (!isObj(pp)) continue;
    bumpAge(pp, np, name);
    bumpBeastYears(pp, np, np['Xuất thân'] === 'Sinh vật thần thoại' && np['Hình thái'] === 'Thân thú');
  }

  const ps = prev['Quyến thuộc'], ns = next['Quyến thuộc'];
  if (!heir && isObj(ps) && isObj(ns) && ps['Tên gọi'] && ps['Tên gọi'] === ns['Tên gọi']) {
    const prevMem = isObj(ps['Môn nhân']) ? ps['Môn nhân'] : {};
    for (const [name, nm] of entriesOf(ns['Môn nhân'])) {
      const pm = prevMem[name];
      if (!isObj(pm)) continue;
      if (nm['Trạng thái'] === 'Ngã xuống' || nm['Trạng thái'] === 'Vẫn lạc') continue;
      bumpAge(pm, nm, 'Môn nhân·' + name);
      bumpBeastYears(pm, nm, nm['Xuất thân'] === 'Long tộc');
    }
  }

  return { delta, aged, refresh };
}

const DL_PARSE_CTX = { lockAct: false, skipGodGuard: false };

function buildExternalSchema(z, mainSchema, opts) {
  const getExt = opts && typeof opts.getExtSchemas === 'function' ? opts.getExtSchemas : () => null;
  const isExtRepair = opts && typeof opts.isExternalRepair === 'function' ? opts.isExternalRepair : () => false;
  const forwardIssues = (ctx, err, prefix) => {
    const list = err && Array.isArray(err.issues) ? err.issues : [];
    for (const iss of list) {
      ctx.addIssue({
        code: 'custom',
        message: iss.message || 'Trường không hợp lệ',
        path: prefix.concat(Array.isArray(iss.path) ? iss.path : []),
      });
    }
  };
  return z.any().transform((input, ctx) => {
    const raw = isObj(input) ? input : {};
    const prevSkip = DL_PARSE_CTX.skipGodGuard;
    const prevLock = DL_PARSE_CTX.lockAct;
    let mainRes = null;
    try {
      DL_PARSE_CTX.skipGodGuard = !!isExtRepair();
      DL_PARSE_CTX.lockAct = false;
      mainRes = mainSchema.safeParse(raw);
    } finally {
      DL_PARSE_CTX.skipGodGuard = prevSkip;
      DL_PARSE_CTX.lockAct = prevLock;
    }
    if (!mainRes || !mainRes.success) {
      forwardIssues(ctx, mainRes && mainRes.error, []);
      return z.NEVER;
    }
    const out = { ...raw, ...(isObj(mainRes.data) ? mainRes.data : {}) };
    const reg = (() => { try { return getExt(); } catch (_) { return null; } })();
    let extFailed = false;
    if (isObj(raw['Cốt lõi tự sự'])) {
      const cName = raw['Cốt lõi tự sự']['Cốt lõi'];
      const cSc = reg && isObj(reg.core) && cName ? reg.core[cName] : null;
      if (cSc && typeof cSc.safeParse === 'function') {
        const cr = cSc.safeParse(raw['Cốt lõi tự sự']);
        if (cr.success) out['Cốt lõi tự sự'] = cr.data;
        else { forwardIssues(ctx, cr.error, ['Cốt lõi tự sự']); extFailed = true; }
      } else {
        out['Cốt lõi tự sự'] = raw['Cốt lõi tự sự'];
      }
    }
    if (isObj(raw['Bàn tay vàng'])) {
      const gName = raw['Bàn tay vàng']['Loại hình'];
      const gSc = reg && isObj(reg.gf) && gName ? reg.gf[gName] : null;
      if (gSc && typeof gSc.safeParse === 'function') {
        const gr = gSc.safeParse(raw['Bàn tay vàng']);
        if (gr.success) out['Bàn tay vàng'] = gr.data;
        else { forwardIssues(ctx, gr.error, ['Bàn tay vàng']); extFailed = true; }
      } else {
        out['Bàn tay vàng'] = raw['Bàn tay vàng'];
      }
    }
    return extFailed ? z.NEVER : out;
  });
}

const installDLExt = (() => {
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

// ── Khí vận · Hằng số, kiểm định & trộn gói Xưởng Sáng Tạo ──
const LUCK_TIERS = Object.freeze(['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng', 'Ách', 'Tuyệt']);
const LUCK_POS_TIERS = Object.freeze(['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng']);
const LUCK_TYPES = Object.freeze(['Dị năng giả', 'Sinh vật thần thoại', 'Thần minh']);
const LUCK_CATS = Object.freeze(['Mệnh cách', 'Thể chất', 'Huyết mạch', 'Cơ duyên', 'Tâm tính']);
const LUCK_FITS = Object.freeze(['Dùng chung', 'Dị năng giả', 'Sinh vật thần thoại', 'Thần minh']);
const LUCK_WORKSHOP_VAR = 'DxD Xưởng Khí Vận';
const LUCK_WORKSHOP_VAR_CN = '斗罗工坊气运';
const LUCK_WORKSHOP_LS = 'dl-workshop-luck:v1';
const LUCK_BUILTIN_PACK = 'Bản gốc';
const LUCK_OPEN = Object.freeze({ "Cơ bản": 3, "Ác vận": 3, "Thải": 1, "Kim": 2 });
const LUCK_WEIGHT = Object.freeze({ "Thải": 1, "Kim": 3, "Đỏ": 6, "Tím": 10, "Vàng": 12, "Trắng": 12 });

const LUCK_FIT_ALIAS = Object.freeze({
  '通用': 'Dùng chung', '人类魂师': 'Dị năng giả', '魂兽': 'Sinh vật thần thoại', '神祇': 'Thần minh',
});
const LUCK_RULE_TYPE_ALIAS = Object.freeze({
  '年龄': 'Tuổi', '开局后': 'Sau khai cuộc',
});

const isLuckBad = (e) => !!e && ((e['Phẩm cấp'] === 'Ách' || e['Phẩm cấp'] === 'Tuyệt') || (e['品阶'] === '厄' || e['品阶'] === '绝'));
const luckFits = (e, type) => {
  const list = e && (e['Phù hợp'] || e['适用']);
  return Array.isArray(list) && (list.includes('Dùng chung') || list.includes(type) || list.includes('通用'));
};
const luckTierRank = (t) => {
  const norm = aliasOf(ALIAS['Phẩm cấp khí vận'], t);
  const i = LUCK_TIERS.indexOf(norm);
  return i < 0 ? LUCK_TIERS.length : i;
};
const luckCharLen = (s) => [...String(s || '')].length;

function luckHostWin(win) {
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

/** Chuẩn hóa cả từ khóa Khí vận tiếng Việt lẫn gói tiếng Trung từ Xưởng */
function normalizeLuckRaw(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const g = (vn, cn) => (raw[vn] !== undefined ? raw[vn] : raw[cn]);
  const tierRaw = String(g('Phẩm cấp', '品阶') || '').trim();
  const catRaw = String(g('Hạng mục', '类别') || '').trim();
  const fitsRaw = g('Phù hợp', '适用');
  const fits = Array.isArray(fitsRaw) ? fitsRaw.map((x) => {
    const s = String(x || '').trim();
    return LUCK_FIT_ALIAS[s] || s;
  }) : fitsRaw;

  let promo = g('Tấn giai', '晋阶');
  if (promo && typeof promo === 'object' && !Array.isArray(promo)) {
    promo = {
      "Điều kiện": promo['Điều kiện'] !== undefined ? promo['Điều kiện'] : promo['条件'],
      "Tên sau tấn giai": promo['Tên sau tấn giai'] !== undefined ? promo['Tên sau tấn giai'] : promo['晋阶后名称'],
      "Hiệu quả sau tấn giai": promo['Hiệu quả sau tấn giai'] !== undefined ? promo['Hiệu quả sau tấn giai'] : promo['晋阶后效果'],
    };
  }
  let resolve = g('Hóa giải', '化解');
  if (resolve && typeof resolve === 'object' && !Array.isArray(resolve)) {
    resolve = { "Điều kiện": resolve['Điều kiện'] !== undefined ? resolve['Điều kiện'] : resolve['条件'] };
  }
  let doom = g('Tử kiếp', '死劫');
  if (doom && typeof doom === 'object' && !Array.isArray(doom)) {
    let rr = doom['Quy tắc thời hạn'] !== undefined ? doom['Quy tắc thời hạn'] : doom['期限规则'];
    if (rr && typeof rr === 'object' && !Array.isArray(rr)) {
      const rtRaw = String(rr['Loại hình'] !== undefined ? rr['Loại hình'] : rr['类型'] || '').trim();
      rr = {
        "Loại hình": LUCK_RULE_TYPE_ALIAS[rtRaw] || rtRaw,
        "Giá trị": rr['Giá trị'] !== undefined ? rr['Giá trị'] : rr['值'],
      };
    }
    doom = {
      "Điều kiện": doom['Điều kiện'] !== undefined ? doom['Điều kiện'] : doom['条件'],
      "Cảnh báo": doom['Cảnh báo'] !== undefined ? doom['Cảnh báo'] : doom['预警'],
      "Quy tắc thời hạn": rr,
    };
  }
  return {
    "Tên gọi": g('Tên gọi', '名称'),
    "Phẩm cấp": ALIAS['Phẩm cấp khí vận'][tierRaw] || tierRaw,
    "Hạng mục": ALIAS['Hạng mục từ khóa'][catRaw] || catRaw,
    "Phù hợp": fits,
    "Giới thiệu": g('Giới thiệu', '简介'),
    "Hiệu quả": g('Hiệu quả', '效果'),
    "Cái giá": g('Cái giá', '代价'),
    "Tấn giai": promo,
    "Hóa giải": resolve,
    "Tử kiếp": doom,
    "Tương khắc": g('Tương khắc', '互斥'),
    "Văn phong": g('Văn phong', '风味'),
  };
}

/** Kiểm định 1 từ khóa Khí vận của Xưởng Sáng Tạo (hỗ trợ cả bản tiếng Việt & gói tiếng Trung) */
function validateLuckItem(input, builtinNames) {
  const raw = normalizeLuckRaw(input);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: 'Từ khóa phải là một đối tượng' };
  const name = typeof raw['Tên gọi'] === 'string' ? raw['Tên gọi'].trim() : '';
  const nLen = luckCharLen(name);
  if (!nLen || nLen > 40 || /[\/\r\n]/u.test(name)) return { ok: false, why: 'Tên từ khóa phải dài 1~40 ký tự và không chứa dấu / hoặc xuống dòng' };
  if ((builtinNames && builtinNames.has(name)) || CN_BUILTIN_LUCK_NAMES.has(name)) {
    return { ok: false, why: `Từ khóa “${name}” trùng tên với từ khóa bản gốc` };
  }

  const tier = typeof raw['Phẩm cấp'] === 'string' ? raw['Phẩm cấp'].trim() : '';
  if (!LUCK_TIERS.includes(tier)) return { ok: false, why: `“${name}” phẩm cấp không hợp lệ: ${tier}` };

  const cat = typeof raw['Hạng mục'] === 'string' ? raw['Hạng mục'].trim() : '';
  if (!LUCK_CATS.includes(cat)) return { ok: false, why: `“${name}” hạng mục không hợp lệ: ${cat}` };

  if (!Array.isArray(raw['Phù hợp']) || !raw['Phù hợp'].length) return { ok: false, why: `“${name}” Phù hợp phải là mảng không rỗng` };
  const fits = [];
  for (const x of raw['Phù hợp']) {
    const s = typeof x === 'string' ? x.trim() : '';
    if (!LUCK_FITS.includes(s)) return { ok: false, why: `“${name}” mục Phù hợp không hợp lệ: ${s}` };
    if (!fits.includes(s)) fits.push(s);
  }

  const brief = typeof raw['Giới thiệu'] === 'string' ? raw['Giới thiệu'].trim() : '';
  if (!brief || luckCharLen(brief) > 140) return { ok: false, why: `“${name}” Giới thiệu phải dài 1~140 ký tự` };

  const eff = typeof raw['Hiệu quả'] === 'string' ? raw['Hiệu quả'].trim() : '';
  if (!eff || luckCharLen(eff) > 420) return { ok: false, why: `“${name}” Hiệu quả phải dài 1~420 ký tự` };

  const bad = tier === 'Ách' || tier === 'Tuyệt';
  let cost = null;
  if (raw['Cái giá'] != null && raw['Cái giá'] !== '') {
    if (typeof raw['Cái giá'] !== 'string') return { ok: false, why: `“${name}” Cái giá phải là chuỗi hoặc null` };
    const c = raw['Cái giá'].trim();
    if (!c || luckCharLen(c) > 300) return { ok: false, why: `“${name}” Cái giá phải dài 1~300 ký tự` };
    cost = c;
  }
  if (bad && !cost) return { ok: false, why: `“${name}” thuộc bậc Ách/Tuyệt nên bắt buộc điền Cái giá` };

  let promo = null;
  if (raw['Tấn giai'] != null) {
    if (bad || tier === 'Thải') return { ok: false, why: `“${name}” (bậc ${tier}) thì Tấn giai phải là null` };
    if (typeof raw['Tấn giai'] !== 'object' || Array.isArray(raw['Tấn giai'])) return { ok: false, why: `“${name}” Tấn giai phải là đối tượng hoặc null` };
    const cond = typeof raw['Tấn giai']['Điều kiện'] === 'string' ? raw['Tấn giai']['Điều kiện'].trim() : '';
    const nextEff = typeof raw['Tấn giai']['Hiệu quả sau tấn giai'] === 'string' ? raw['Tấn giai']['Hiệu quả sau tấn giai'].trim() : '';
    let nextName = null;
    if (raw['Tấn giai']['Tên sau tấn giai'] != null && raw['Tấn giai']['Tên sau tấn giai'] !== '') {
      if (typeof raw['Tấn giai']['Tên sau tấn giai'] !== 'string') return { ok: false, why: `“${name}” Tên sau tấn giai phải là chuỗi hoặc null` };
      nextName = raw['Tấn giai']['Tên sau tấn giai'].trim();
      if (!nextName || luckCharLen(nextName) > 40 || /[\/\r\n]/u.test(nextName)) return { ok: false, why: `“${name}” Tên sau tấn giai phải dài 1~40 ký tự` };
    }
    if (!cond || luckCharLen(cond) > 220) return { ok: false, why: `“${name}” Điều kiện tấn giai phải dài 1~220 ký tự` };
    if (!nextEff || luckCharLen(nextEff) > 420) return { ok: false, why: `“${name}” Hiệu quả sau tấn giai phải dài 1~420 ký tự` };
    promo = { "Điều kiện": cond, "Tên sau tấn giai": nextName, "Hiệu quả sau tấn giai": nextEff };
  }

  let resolve = null;
  if (bad) {
    if (!raw['Hóa giải'] || typeof raw['Hóa giải'] !== 'object' || Array.isArray(raw['Hóa giải'])) return { ok: false, why: `“${name}” bắt buộc điền điều kiện Hóa giải` };
    const cond = typeof raw['Hóa giải']['Điều kiện'] === 'string' ? raw['Hóa giải']['Điều kiện'].trim() : '';
    if (!cond || luckCharLen(cond) > 220) return { ok: false, why: `“${name}” Điều kiện hóa giải phải dài 1~220 ký tự` };
    resolve = { "Điều kiện": cond };
  } else if (raw['Hóa giải'] != null) {
    return { ok: false, why: `“${name}” là từ khóa chính diện, Hóa giải phải là null` };
  }

  let doom = null;
  if (tier === 'Tuyệt') {
    if (!raw['Tử kiếp'] || typeof raw['Tử kiếp'] !== 'object' || Array.isArray(raw['Tử kiếp'])) return { ok: false, why: `“${name}” bậc Tuyệt bắt buộc có Tử kiếp` };
    const cond = typeof raw['Tử kiếp']['Điều kiện'] === 'string' ? raw['Tử kiếp']['Điều kiện'].trim() : '';
    if (!cond || luckCharLen(cond) > 220) return { ok: false, why: `“${name}” Điều kiện tử kiếp phải dài 1~220 ký tự` };
    if (!Array.isArray(raw['Tử kiếp']['Cảnh báo']) || raw['Tử kiếp']['Cảnh báo'].length !== 3) return { ok: false, why: `“${name}” Cảnh báo tử kiếp phải gồm đúng 3 đoạn chữ` };
    const warns = [];
    for (const w of raw['Tử kiếp']['Cảnh báo']) {
      const ws = typeof w === 'string' ? w.trim() : '';
      if (!ws || luckCharLen(ws) > 220) return { ok: false, why: `“${name}” mỗi đoạn Cảnh báo phải dài 1~220 ký tự` };
      warns.push(ws);
    }
    let rule = null;
    if (raw['Tử kiếp']['Quy tắc thời hạn'] != null) {
      const rr = raw['Tử kiếp']['Quy tắc thời hạn'];
      if (typeof rr !== 'object' || Array.isArray(rr)) return { ok: false, why: `“${name}” Quy tắc thời hạn phải là đối tượng hoặc null` };
      if (rr['Loại hình'] !== 'Tuổi' && rr['Loại hình'] !== 'Sau khai cuộc') return { ok: false, why: `“${name}” Loại hình thời hạn không hợp lệ` };
      const val = Number(rr['Giá trị']);
      if (!Number.isInteger(val) || val <= 0) return { ok: false, why: `“${name}” Giá trị thời hạn phải là số nguyên dương` };
      rule = { "Loại hình": rr['Loại hình'], "Giá trị": val };
    }
    doom = { "Điều kiện": cond, "Cảnh báo": warns, "Quy tắc thời hạn": rule };
  } else if (raw['Tử kiếp'] != null) {
    return { ok: false, why: `“${name}” không phải bậc Tuyệt nên Tử kiếp phải là null` };
  }

  const clash = [];
  if (raw['Tương khắc'] != null) {
    if (!Array.isArray(raw['Tương khắc']) || raw['Tương khắc'].length > 8) return { ok: false, why: `“${name}” Tương khắc tối đa 8 mục` };
    for (const x of raw['Tương khắc']) {
      const s = typeof x === 'string' ? x.trim() : '';
      if (!s || luckCharLen(s) > 40) return { ok: false, why: `“${name}” tên mục Tương khắc phải dài 1~40 ký tự` };
      if (s !== name && !clash.includes(s)) clash.push(s);
    }
  }

  let flavor = '';
  if (raw['Văn phong'] != null && raw['Văn phong'] !== '') {
    if (typeof raw['Văn phong'] !== 'string') return { ok: false, why: `“${name}” Văn phong phải là chuỗi` };
    flavor = raw['Văn phong'].trim();
    if (luckCharLen(flavor) > 180) return { ok: false, why: `“${name}” Văn phong tối đa 180 ký tự` };
  }

  const item = {
    "Tên gọi": name, "Phẩm cấp": tier, "Hạng mục": cat, "Phù hợp": fits,
    "Giới thiệu": brief, "Hiệu quả": eff, "Cái giá": cost,
    "Tấn giai": promo, "Hóa giải": resolve, "Tử kiếp": doom, "Tương khắc": clash,
  };
  if (flavor) item['Văn phong'] = flavor;
  return { ok: true, item };
}

/** Kiểm định một gói từ khóa Khí vận của Xưởng */
function validateLuckPack(raw, builtinNames) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: 'Gói Khí vận phải là đối tượng', errors: ['Gói Khí vận phải là đối tượng'] };
  const rawPackName = raw['Tên gói'] || raw['Tên tác phẩm'] || raw['包名'] || raw['作品名'] || raw.key || '';
  const packName = [...String(rawPackName).trim()].slice(0, 48).join('');
  if (!packName || packName === LUCK_BUILTIN_PACK || packName === 'Tất cả' || packName === '原版' || packName === '全部') {
    return { ok: false, why: 'Tên gói không hợp lệ hoặc trùng tên bảo lưu', errors: ['Tên gói không hợp lệ hoặc trùng tên bảo lưu'] };
  }
  const rawList = Array.isArray(raw['Từ khóa']) ? raw['Từ khóa'] : (Array.isArray(raw['词条']) ? raw['词条'] : null);
  if (!rawList || !rawList.length) {
    return { ok: false, why: `Gói “${packName}” chưa có từ khóa nào`, errors: [`Gói “${packName}” chưa có từ khóa nào`] };
  }
  const items = [], errors = [], seen = new Set();
  for (const it of rawList) {
    const r = validateLuckItem(it, builtinNames);
    if (!r.ok) { errors.push(r.why); continue; }
    if (seen.has(r.item['Tên gọi'])) { errors.push(`“${r.item['Tên gọi']}” bị lặp trong cùng một gói`); continue; }
    seen.add(r.item['Tên gọi']);
    items.push(r.item);
  }
  if (!items.length) return { ok: false, why: errors[0] || `Gói “${packName}” không có từ khóa hợp lệ`, errors };
  const roleStr = raw['Nhân vật'] != null ? raw['Nhân vật'] : raw['角色'];
  return {
    ok: true,
    pack: {
      key: String(raw.key || packName).trim(),
      "Tên gói": packName,
      "Từ khóa": items,
      "Tác phẩm": raw['Tác phẩm'] || raw['作品'] || null,
      "Tên tác phẩm": raw['Tên tác phẩm'] || raw['作品名'] || packName,
      "Phiên bản": raw['Phiên bản'] || raw['版本'] || 1,
      "Nhân vật": roleStr ? String(roleStr).trim() : '',
    },
    errors,
  };
}

function luckCurrentCharCandidates(win) {
  const W = luckHostWin(win);
  const out = new Set();
  const add = (v) => { if (v != null && String(v).trim()) out.add(String(v).trim()); };
  try { if (typeof getCurrentCharacterName === 'function') add(getCurrentCharacterName()); } catch (_) { /* ignore */ }
  try { if (W && typeof W.getCurrentCharacterName === 'function') add(W.getCurrentCharacterName()); } catch (_) { /* ignore */ }
  try {
    const c = W && W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? W.SillyTavern.getContext() : null;
    if (c) {
      add(c.name2);
      if (c.characterId != null) {
        add(c.characterId);
        const ch = Array.isArray(c.characters) ? c.characters[c.characterId] : null;
        if (ch) { add(ch.name); add(ch.avatar); }
      }
    }
  } catch (_) { /* ignore */ }
  return out;
}

function readWorkshopLuckRows(win) {
  const W = luckHostWin(win);
  let rows = null;
  const pickRows = (v) => {
    if (!v) return null;
    if (Array.isArray(v[LUCK_WORKSHOP_VAR]) && v[LUCK_WORKSHOP_VAR].length) return v[LUCK_WORKSHOP_VAR];
    if (Array.isArray(v[LUCK_WORKSHOP_VAR_CN]) && v[LUCK_WORKSHOP_VAR_CN].length) return v[LUCK_WORKSHOP_VAR_CN];
    return Array.isArray(v[LUCK_WORKSHOP_VAR]) ? v[LUCK_WORKSHOP_VAR] : Array.isArray(v[LUCK_WORKSHOP_VAR_CN]) ? v[LUCK_WORKSHOP_VAR_CN] : null;
  };
  const tryGet = (fn) => {
    if (typeof fn !== 'function') return null;
    try { return pickRows(fn({ type: 'global' })); } catch (_) { return null; }
  };
  rows = tryGet(typeof getVariables === 'function' ? getVariables : null)
    || tryGet(W && W.getVariables)
    || (W && W.Mvu && typeof W.Mvu.getMvuData === 'function' ? (() => {
      try { return pickRows(W.Mvu.getMvuData({ type: 'global' })); } catch (_) { return null; }
    })() : null);

  if ((!rows || !rows.length) && W && W.localStorage) {
    try {
      const raw = W.localStorage.getItem(LUCK_WORKSHOP_LS);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) rows = parsed;
      else if (parsed && Array.isArray(parsed.packs)) rows = parsed.packs;
    } catch (_) { /* ignore */ }
  }

  const list = Array.isArray(rows) ? rows.slice() : [];
  const extLuck = W && W.__DL_EXT__ && W.__DL_EXT__.luck;
  if (extLuck && typeof extLuck.values === 'function') {
    for (const rec of extLuck.values()) {
      if (rec && !rec.destroyed && rec.pack) list.push(rec.pack);
    }
  }

  const chars = luckCurrentCharCandidates(W);
  return list.filter((r) => {
    if (!r || typeof r !== 'object') return false;
    const roleRaw = r['Nhân vật'] != null ? r['Nhân vật'] : r['角色'];
    const role = roleRaw != null ? String(roleRaw).trim() : '';
    if (role && chars.size && !chars.has(role)) return false;
    return true;
  });
}

function mergeWorkshopLuck(baseLib, rawRows, baseNotes) {
  const baseItems = (baseLib && Array.isArray(baseLib['Từ khóa'])) ? baseLib['Từ khóa'] : [];
  const builtinNames = new Set(baseItems.map((e) => e['Tên gọi']));
  const notes = Object.assign({}, baseNotes || {});
  for (const e of baseItems) {
    if (!notes[e['Tên gọi']]) {
      notes[e['Tên gọi']] = e['Tử kiếp']
        ? { "Giới thiệu": e['Giới thiệu'], "Cảnh báo": e['Tử kiếp']['Cảnh báo'] }
        : { "Giới thiệu": e['Giới thiệu'] };
    }
  }
  const rows = Array.isArray(rawRows) ? rawRows : [];
  if (!rows.length) {
    return {
      lib: baseLib,
      notes,
      packs: [{ key: LUCK_BUILTIN_PACK, "Tên gói": LUCK_BUILTIN_PACK, count: baseItems.length, builtin: true }],
      packOf: new Map(baseItems.map((e) => [e['Tên gọi'], LUCK_BUILTIN_PACK])),
      errors: [],
    };
  }

  const taken = new Set(builtinNames);
  const packOf = new Map(baseItems.map((e) => [e['Tên gọi'], LUCK_BUILTIN_PACK]));
  const merged = baseItems.slice();
  const packs = [{ key: LUCK_BUILTIN_PACK, "Tên gói": LUCK_BUILTIN_PACK, count: baseItems.length, builtin: true }];
  const packIndex = new Map();
  const errors = [];

  for (const raw of rows) {
    const v = validateLuckPack(raw, builtinNames);
    if (!v.ok) { errors.push(...v.errors); continue; }
    if (v.errors.length) errors.push(...v.errors);
    const pName = v.pack['Tên gói'];
    let added = 0;
    for (const it of v.pack['Từ khóa']) {
      if (taken.has(it['Tên gọi'])) { errors.push(`“${it['Tên gọi']}” trùng tên với gói khác, đã bỏ qua`); continue; }
      taken.add(it['Tên gọi']);
      const copy = { ...it };
      Object.defineProperty(copy, '_pack', { value: pName, enumerable: false });
      merged.push(copy);
      packOf.set(it['Tên gọi'], pName);
      notes[it['Tên gọi']] = it['Tử kiếp']
        ? { "Giới thiệu": it['Giới thiệu'], "Cảnh báo": it['Tử kiếp']['Cảnh báo'], "Tên gói": pName }
        : { "Giới thiệu": it['Giới thiệu'], "Tên gói": pName };
      added += 1;
    }
    if (added > 0) {
      if (packIndex.has(pName)) {
        packs[packIndex.get(pName)].count += added;
      } else {
        packIndex.set(pName, packs.length);
        packs.push({ key: v.pack.key || pName, "Tên gói": pName, count: added, builtin: false });
      }
    }
  }

  if (merged.length === baseItems.length) {
    return { lib: baseLib, notes, packs, packOf, errors };
  }
  const lib = { ...baseLib, "Từ khóa": merged };
  Object.defineProperty(lib, '_packOf', { value: packOf, enumerable: false });
  Object.defineProperty(lib, '_packs', { value: packs, enumerable: false });
  return { lib, notes, packs, packOf, errors };
}

function luckPackOf(lib, name) {
  if (lib && lib._packOf && typeof lib._packOf.get === 'function') return lib._packOf.get(name) || LUCK_BUILTIN_PACK;
  return LUCK_BUILTIN_PACK;
}

function getLuckLib(baseLib, win) {
  const W = luckHostWin(win);
  if (!baseLib) {
    return W && W.__DL_LUCK__ && typeof W.__DL_LUCK__.lib === 'function' ? W.__DL_LUCK__.lib() : null;
  }
  if (W && W.__DL_LUCK__ && W.__DL_LUCK__._base === baseLib && typeof W.__DL_LUCK__.lib === 'function') {
    return W.__DL_LUCK__.lib();
  }
  const rows = readWorkshopLuckRows(W);
  if (!rows.length) return baseLib;
  return mergeWorkshopLuck(baseLib, rows).lib;
}

function installLuckRuntime(win, baseLib, baseNotes) {
  const W = luckHostWin(win);
  if (!W || !baseLib) return null;
  if (W.__DL_LUCK__ && typeof W.__DL_LUCK__.detach === 'function') {
    try { W.__DL_LUCK__.detach(); } catch (_) { /* ignore */ }
  }
  let state = mergeWorkshopLuck(baseLib, readWorkshopLuckRows(W), baseNotes);
  function rebuild(opts) {
    state = mergeWorkshopLuck(baseLib, readWorkshopLuckRows(W), baseNotes);
    if (!opts || opts.emit !== false) {
      try {
        const Ev = W.CustomEvent || W.Event;
        if (typeof W.dispatchEvent === 'function' && typeof Ev === 'function') {
          W.dispatchEvent(new Ev('dl-luck-changed'));
        }
      } catch (_) { /* ignore */ }
    }
    return state.lib;
  }
  const onWs = () => rebuild({ emit: true });
  try { if (typeof W.addEventListener === 'function') W.addEventListener('dl-workshop-changed', onWs); } catch (_) { /* ignore */ }
  const api = {
    _base: baseLib,
    rebuild,
    lib: () => state.lib,
    notes: () => state.notes,
    packs: () => state.packs,
    packOf: (name) => state.packOf.get(name) || LUCK_BUILTIN_PACK,
    errors: () => state.errors.slice(),
    validateItem: validateLuckItem,
    validatePack: validateLuckPack,
    detach() {
      try { if (typeof W.removeEventListener === 'function') W.removeEventListener('dl-workshop-changed', onWs); } catch (_) { /* ignore */ }
    },
  };
  W.__DL_LUCK__ = api;
  W.DLLuckRebuild = rebuild;
  return api;
}

const LUCK_MAPS = new WeakMap();
function luckIndex(lib) {
  let m = LUCK_MAPS.get(lib);
  if (!m) { m = new Map(lib['Từ khóa'].map((e) => [e['Tên gọi'], e])); LUCK_MAPS.set(lib, m); }
  return m;
}
function luckClash(lib, names, e) {
  const by = luckIndex(lib);
  return names.find((n) => n !== e['Tên gọi'] && ((e['Tương khắc'] || []).includes(n) || ((by.get(n) || {})['Tương khắc'] || []).includes(e['Tên gọi']))) || null;
}

// ── Cấu trúc ngoại gắn Cốt lõi tự sự ──
const isPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const isEnded = (x) => isPlainObj(x) && (x['Đã kết thúc'] === true || x['已终结'] === true);

function coreRootSchema(z, core, coreSchema, live) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = isPlainObj(now) ? now : {};
    const c = isPlainObj(input) && isPlainObj(input['Cốt lõi tự sự']) ? input['Cốt lõi tự sự'] : null;
    if (!c || normCoreId(c['Cốt lõi']) !== core) return { ...base };
    if (isPlainObj(now) && JSON.stringify(c) === JSON.stringify(now['Cốt lõi tự sự'])) return { ...base };
    const r = coreSchema.safeParse(c);
    return r.success ? { ...base, "Cốt lõi tự sự": r.data } : { ...base };
  });
}

function guardCore(core, coreSchema, after, before) {
  const was = isPlainObj(before) && isPlainObj(before['Cốt lõi tự sự']) && normCoreId(before['Cốt lõi tự sự']['Cốt lõi']) === core;
  const cur = isPlainObj(after) && isPlainObj(after['Cốt lõi tự sự']) ? after['Cốt lõi tự sự'] : null;
  const is = !!cur && normCoreId(cur['Cốt lõi']) === core;
  if (was && !is) return { value: JSON.parse(JSON.stringify(before['Cốt lõi tự sự'])), note: cur ? `Cốt lõi tự sự.Cốt lõi bị đổi thành “${cur['Cốt lõi']}”, đã thu hồi` : 'Cốt lõi tự sự bị xóa, đã thu hồi' };
  if (!is) return null;
  let clean = dropHoles(cur);
  const endedBefore = was && isEnded(before['Cốt lõi tự sự']['Kết cục']);
  if (endedBefore && !isEnded(clean['Kết cục'])) clean = { ...clean, "Kết cục": JSON.parse(JSON.stringify(before['Cốt lõi tự sự']['Kết cục'])) };
  const r = coreSchema.safeParse(clean);
  if (!r.success) return was ? { value: JSON.parse(JSON.stringify(before['Cốt lõi tự sự'])), note: 'Cốt lõi tự sự bị viết hỏng, đã khôi phục về trước lượt này' } : null;
  return JSON.stringify(r.data) === JSON.stringify(cur) ? null : { value: r.data, note: '' };
}

const TIER = (table, v) => (table.find(([lo]) => v >= lo) || table[table.length - 1])[1];
function coreDateKey(text) {
  const k = dateKey(text);
  return k != null ? k : null;
}
const CORE_ERA = Object.freeze({ "Tiền Truyện": 1, "DxD Đầu": 2, "DxD Sau": 3, "Shin DxD": 4 });

function coreKit(z) {
  const pre = (fn, s) => z.preprocess(fn, s);
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const toNum = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/[^\d.+-]/gu, '')) : NaN);
  const int = (def, lo = 0, hi = 100) => pre((v) => { const n = toNum(v); return Number.isFinite(n) ? clamp(Math.round(n), lo, hi) : def; }, z.number());
  const str = (def = '', max = 0) => pre((v) => {
    if (v == null || typeof v === 'object') return def;
    const s = String(v).trim();
    if (!s) return def;
    return max && [...s].length > max ? [...s].slice(0, max).join('') : s;
  }, z.string()).catch(def);
  const pick = (list, def) => pre((v) => (v == null || v === '' ? def : String(v).trim()), z.enum(list)).catch(def);
  const list = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : isPlainObj(v) ? Object.values(v) : [];
    return a.filter(isPlainObj).slice(-max);
  }, z.array(z.object(shape)));
  const derived = () => pre(() => null, z.any());
  const ending = () => pre((v) => {
    if (!isPlainObj(v)) return null;
    const said = v['Đã kết thúc'] === true || v['Đã kết thúc'] === 'true' || v['已终结'] === true || v['已终结'] === 'true';
    const cause = v['Nguyên nhân tử vong'] !== undefined ? v['Nguyên nhân tử vong'] : v['死因'];
    return said || (cause != null && String(cause).trim()) ? {
      "Đã kết thúc": true,
      "Nguyên nhân tử vong": cause || '',
      "Kẻ ra tay": v['Kẻ ra tay'] !== undefined ? v['Kẻ ra tay'] : (v['下手'] || ''),
      "Ngày tháng": v['Ngày tháng'] !== undefined ? v['Ngày tháng'] : (v['日期'] || ''),
    } : null;
  }, z.object({ "Đã kết thúc": z.literal(true), "Nguyên nhân tử vong": str(), "Kẻ ra tay": str(), "Ngày tháng": str() }).nullable()).catch(null);
  const block = (core, shape, finish) => pre((v) => (isPlainObj(v) ? v : {}), z.object({ "Cốt lõi": z.literal(core).catch(core), ...shape })).transform(finish);
  return { int, str, pick, list, derived, ending, block };
}

function dropHoles(x) {
  if (Array.isArray(x)) return x.filter((v) => v !== undefined && v !== null).map(dropHoles);
  if (isPlainObj(x)) { const o = {}; for (const [k, v] of Object.entries(x)) if (v !== undefined) o[k] = dropHoles(v); return o; }
  return x;
}

function DLC_SHARED(CORE, INFO) {
  const coreOf = (st) => (st && st['Cốt lõi tự sự'] && typeof st['Cốt lõi tự sự'] === 'object' ? st['Cốt lõi tự sự'] : null);
  const mine = (st) => { const c = coreOf(st); return !!c && normCoreId(c['Cốt lõi']) === CORE; };
  const num = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
  const tierOf = (table, v) => { for (let i = 0; i < table.length; i += 1) if (v >= table[i][0]) return { i: table.length - 1 - i, name: table[i][1] }; return { i: 0, name: table[table.length - 1][1] }; };
  const META = /^[ \t]*(Góc nhìn|Nguồn gốc|Nhân vật chính|Lời thoại|Nguyên nhân tử vong|Kẻ ra tay|Thứ đã chém|Loại hình|Cái giá|Thu được|Thần minh|Người phát|Cảnh tượng|Nội dung|Thời hạn|Phần thưởng|Trừng phạt|Trạng thái|Tặng thưởng|Điểm rơi|Nhân vật|Bề ngoài|Mưu đồ|Quân bài|Lợi hại|Tư thế|Kẻ chủ mưu|Mục tiêu|Mặt nạ|Đối tượng|Tiêu đề|Bản nguyên|Bất hòa|Phán định|Mật danh|Chức năng|视角|来源|主角|台词|死因|下手|所斩|类型|代价|所得|神祇|发布者|场面|内容|期限|奖励|惩罚|状态|赏赐|落点|人物|表面|图谋|筹码|利弊|姿态|主谋|目标|面具|对象|标题|本源|违和|判定|代号|职能)[ \t]*[｜|][ \t]*(.*)$/u;
  function parseBlock(inner, inlineTags) {
    const meta = {}, tags = {};
    let text = String(inner == null ? '' : inner);
    for (const t of inlineTags || []) {
      tags[t] = [];
      text = text.replace(new RegExp(`<${t}>([\\s\\S]*?)(?:</${t}>|$)`, 'gu'), (_, x) => { tags[t].push(x.trim()); return ''; });
    }
    const lines = text.replace(/^\n+/u, '').split('\n');
    while (lines.length) {
      const m = META.exec(lines[0]);
      if (!m) { if (!lines[0].trim()) { lines.shift(); continue; } break; }
      if (!(m[1] in meta)) meta[m[1]] = m[2].trim();
      lines.shift();
    }
    return { meta, tags, body: lines.join('\n').trim() };
  }
  function play(kit) {
    const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;
    return t == null ? {} : { 'data-play': true, style: { '--dlc-t': `-${t.toFixed(2)}s` } };
  }
  const part = (st) => (st && st['Thời không'] && st['Thời không']['Phần hiện tại']) || null;
  const date = (st) => String((st && st['Thời không'] && st['Thời không']['Ngày giới ngoại']) || '').replace(/\s*Kỷ nguyên DxD$/u, '');
  const endingOf = (inner) => parseBlock(inner, []);
  const ended = (c) => !!(c && c['Kết cục'] && c['Kết cục']['Đã kết thúc'] === true);
  return { CORE, INFO, coreOf, mine, num, clamp, list, tierOf, parseBlock, play, part, date, endingOf, ended };
}

// ── Khóa kết cục dùng chung qua window.__DL_END_LOCK__ ──
const LOCK_ATTR = 'data-dlc-ended';
const LOCK_BTNS = ['#send_but', '#mes_continue', '#mes_impersonate', '#option_regenerate', '#option_continue', '#option_impersonate', '#chat .last_mes .swipe_right'];
const LOCK_TIP = 'Ván này đã kết thúc. Muốn chơi lại, hãy xóa tầng kết cục trước.';
const LOCK_STYLE = 'dl-end-lock';

function createEndingLock(W, owner, label) {
  const D = W.document;
  let mine = null;
  const table = () => {
    const m = W.__DL_END_LOCK__;
    if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
    return (W.__DL_END_LOCK__ = new W.Map());
  };
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };

  function paint() {
    if (!D || !D.documentElement) return;
    const m = table(), root = D.documentElement, ta = D.getElementById && D.getElementById('send_textarea');
    const first = m.size ? m.keys().next().value : null;
    if (first) {
      if (root.getAttribute(LOCK_ATTR) !== first) root.setAttribute(LOCK_ATTR, first);
      let st = D.getElementById(LOCK_STYLE);
      if (!st && D.head) { st = D.createElement('style'); st.id = LOCK_STYLE; D.head.appendChild(st); }
      const css = `html[${LOCK_ATTR}] :is(${LOCK_BTNS.join(',')}){display:none !important}`;
      if (st && st.textContent !== css) st.textContent = css;
      if (ta && !('dlcPlaceholder' in ta.dataset)) { ta.dataset.dlcPlaceholder = ta.placeholder || ''; ta.placeholder = LOCK_TIP; ta.readOnly = true; }
      return;
    }
    root.removeAttribute(LOCK_ATTR);
    const st = D.getElementById(LOCK_STYLE);
    if (st) st.remove();
    if (ta && 'dlcPlaceholder' in ta.dataset) { ta.placeholder = ta.dataset.dlcPlaceholder; delete ta.dataset.dlcPlaceholder; ta.readOnly = false; }
  }
  function set(ending) {
    const m = table();
    if (ending) { mine = { "Nguyên nhân tử vong": ending['Nguyên nhân tử vong'] || ending['死因'] || '' }; m.set(owner, mine); }
    else { mine = null; m.delete(owner); }
    paint();
  }
  function note() {
    try {
      const why = mine && mine['Nguyên nhân tử vong'] ? ` (${String(mine['Nguyên nhân tử vong']).slice(0, 60)})` : '';
      if (W.toastr && W.toastr.warning) W.toastr.warning(`Ván này đã kết thúc${why}, trò chuyện sẽ không tiếp tục tiến lên nữa. Muốn chơi lại, hãy xóa tầng kết cục trước.`, label, { preventDuplicates: true, timeOut: 6000 });
    } catch (_) { /* không có toastr */ }
  }
  function blockKeys(e) {
    if (!mine || e.key !== 'Enter' || e.isComposing) return;
    const ta = D && D.getElementById && D.getElementById('send_textarea');
    if (e.ctrlKey && D && D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done')) {
      const btn = D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done');
      if (btn && btn.offsetParent) return;
    }
    if (e.ctrlKey || e.altKey || (ta && D.activeElement === ta && !e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); note(); }
  }
  function blockClicks(e) {
    if (!mine || !e.target || !e.target.closest) return;
    if (e.target.closest(LOCK_BTNS.join(','))) { e.preventDefault(); e.stopImmediatePropagation(); note(); }
  }
  const stopper = (isEndedFn) => (type, _opt, dry) => {
    if (dry || type === 'quiet' || !isEndedFn()) return;
    try { const c = ctx(); if (c && typeof c.stopGeneration === 'function') c.stopGeneration(); } catch (e) { console.warn(`[${label}] Không thể dừng lượt tạo`, e); }
    note();
  };
  let attached = false;
  function attach(listen, isEndedFn) {
    listen(((typeof window !== 'undefined' && window.tavern_events) || (W && W.tavern_events) || {}).GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS', stopper(isEndedFn));
    if (typeof W.addEventListener === 'function') W.addEventListener('keydown', blockKeys, true);
    if (D && typeof D.addEventListener === 'function') D.addEventListener('click', blockClicks, true);
    attached = true;
  }
  function detach() {
    if (attached) {
      if (typeof W.removeEventListener === 'function') W.removeEventListener('keydown', blockKeys, true);
      if (D && typeof D.removeEventListener === 'function') D.removeEventListener('click', blockClicks, true);
      attached = false;
    }
    try { set(null); } catch (_) { /* trang chính đã đóng */ }
  }
  return { set, attach, detach, locked: () => !!mine };
}

// ── Cấu trúc ngoại gắn Bàn tay vàng ──
const gfIsPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
function gfDropHoles(x) {
  if (Array.isArray(x)) return x.filter((v) => v !== undefined && v !== null).map(gfDropHoles);
  if (gfIsPlainObj(x)) {
    const o = {};
    for (const [k, v] of Object.entries(x)) if (v !== undefined) o[k] = gfDropHoles(v);
    return o;
  }
  return x;
}

function gfRootSchema(z, gfType, gfSchema, live) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = gfIsPlainObj(now) ? now : {};
    const g = gfIsPlainObj(input) && gfIsPlainObj(input['Bàn tay vàng']) ? input['Bàn tay vàng'] : null;
    if (!g || normGfId(g['Loại hình']) !== gfType) return { ...base };
    if (gfIsPlainObj(now) && JSON.stringify(g) === JSON.stringify(now['Bàn tay vàng'])) return { ...base };
    const r = gfSchema.safeParse(g);
    return r.success ? { ...base, "Bàn tay vàng": r.data } : { ...base };
  });
}

function guardGf(gfType, gfSchema, after, before) {
  const was = gfIsPlainObj(before) && gfIsPlainObj(before['Bàn tay vàng']) && normGfId(before['Bàn tay vàng']['Loại hình']) === gfType;
  const cur = gfIsPlainObj(after) && gfIsPlainObj(after['Bàn tay vàng']) ? after['Bàn tay vàng'] : null;
  const is = !!cur && normGfId(cur['Loại hình']) === gfType;
  if (was && !is) {
    return {
      value: JSON.parse(JSON.stringify(before['Bàn tay vàng'])),
      note: cur ? `Bàn tay vàng.Loại hình bị đổi thành “${cur['Loại hình']}”, đã thu hồi` : 'Bàn tay vàng bị xóa, đã thu hồi',
    };
  }
  if (!is) return null;
  const clean = gfDropHoles(cur);
  const r = gfSchema.safeParse(clean);
  if (!r.success) return was ? { value: JSON.parse(JSON.stringify(before['Bàn tay vàng'])), note: 'Bàn tay vàng bị viết hỏng, đã khôi phục về trước lượt này' } : null;
  return JSON.stringify(r.data) === JSON.stringify(cur) ? null : { value: r.data, note: '' };
}

function gfKit(z) {
  const pre = (fn, s) => z.preprocess(fn, s);
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const toNum = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/[^\d.+-]/gu, '')) : NaN);
  const clipStr = (s, max) => (max && [...s].length > max ? [...s].slice(0, max).join('') : s);
  const int = (def, lo = 0, hi = 99999) => pre((v) => { const n = toNum(v); return Number.isFinite(n) ? clamp(Math.round(n), lo, hi) : def; }, z.number());
  const num = (def, lo = 0, hi = 100, dec = 2) => pre((v) => {
    const n = toNum(v);
    if (!Number.isFinite(n)) return def;
    const f = Math.pow(10, dec);
    return Math.round(clamp(n, lo, hi) * f) / f;
  }, z.number());
  const bool = (def = false) => pre((v) => (v === true || v === 'true' ? true : v === false || v === 'false' ? false : def), z.boolean());
  const str = (def = '', max = 0) => pre((v) => {
    if (v == null || typeof v === 'object') return def;
    const s = String(v).trim();
    return s ? clipStr(s, max) : def;
  }, z.string()).catch(def);
  const strNull = (def = null, max = 0) => pre((v) => {
    if (v == null || v === '' || typeof v === 'object') return def;
    const s = String(v).trim();
    return s ? clipStr(s, max) : def;
  }, z.string().nullable()).catch(def);
  const pick = (list, def, aliasMap) => pre((v) => {
    if (v == null || v === '') return def;
    const s = String(v).trim();
    return (aliasMap && aliasMap[s]) || s;
  }, z.enum(list)).catch(def);
  const pickNull = (list, def = null, aliasMap) => pre((v) => {
    if (v == null || v === '') return def;
    const raw = String(v).trim();
    const s = (aliasMap && aliasMap[raw]) || raw;
    return list.includes(s) ? s : def;
  }, z.enum(list).nullable()).catch(def);
  const list = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : gfIsPlainObj(v) ? Object.values(v) : [];
    return a.filter(gfIsPlainObj).slice(-max);
  }, z.array(typeof shape.parse === 'function' ? shape : z.object(shape)));
  const headList = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : gfIsPlainObj(v) ? Object.values(v) : [];
    return a.filter(gfIsPlainObj).slice(0, max);
  }, z.array(typeof shape.parse === 'function' ? shape : z.object(shape)));
  const strList = (max, itemMax = 48) => pre((v) => {
    const a = Array.isArray(v) ? v : [];
    const seen = new Set();
    const out = [];
    for (const x of a) {
      if (x == null || typeof x === 'object') continue;
      const s = clipStr(String(x).trim(), itemMax);
      if (s && !seen.has(s)) { seen.add(s); out.push(s); }
    }
    return out.slice(0, max);
  }, z.array(z.string()));
  const derived = () => pre(() => null, z.any());
  return { pre, int, num, bool, str, strNull, pick, pickNull, list, headList, strList, derived, clipStr };
}

function gfRewardSchema(z, K) {
  const promoShape = z.object({
    "Điều kiện": K.str('', 240),
    "Tiến độ": K.str('', 100),
    "Tên sau tấn giai": K.strNull(null, 45),
    "Hiệu quả sau tấn giai": K.str('', 450),
  }).nullable().catch(null);
  const fixShape = z.object({ "Điều kiện": K.str('', 240) }).nullable().catch(null);
  const doomShape = z.object({
    "Điều kiện": K.str('', 240),
    "Triệu chứng": K.pick(['Chưa hiện', 'Sắp tới', 'Giáng lâm'], 'Chưa hiện', ALIAS['Triệu chứng']),
    "Thời hạn": K.strNull(null, 60),
  }).nullable().catch(null);
  const luckObj = z.object({
    "Phẩm cấp": K.pick(LUCK_TIERS, 'Tím', ALIAS['Phẩm cấp khí vận']),
    "Hạng mục": K.pick(LUCK_CATS, 'Cơ duyên', ALIAS['Hạng mục từ khóa']),
    "Hiệu quả": K.str('', 450),
    "Cái giá": K.strNull(null, 320),
    "Trạng thái": K.pick(['Đang hiệu lực', 'Áp chế'], 'Đang hiệu lực', ALIAS['Trạng thái từ khóa']),
    "Tấn giai": promoShape,
    "Hóa giải": fixShape,
    "Tử kiếp": doomShape,
  });
  return z.object({
    "Tên gọi": K.str('Phần thưởng chưa rõ', 80),
    "Phẩm cấp": K.pickNull(GF_REWARD_TIERS, null, ALIAS['Phẩm cấp khí vận']),
    "Nguồn gốc": K.pick(GF_REWARD_SOURCES, 'Nhiệm vụ', GF_SOURCE_ALIAS),
    "Xuất xứ": K.str('DxD', 40),
    "Giải thích": K.str('', 320),
    "Điểm rơi": K.pick(GF_DROP_TARGETS, 'Khác', GF_DROP_ALIAS),
    "Ngày tháng": K.str('', 60),
    "Trạng thái": K.pick(['Chờ nhập sổ', 'Đã nhập sổ'], 'Chờ nhập sổ', { '待入账': 'Chờ nhập sổ', '已入账': 'Đã nhập sổ' }),
    "Số lượng": K.int(1, 1, 9999).optional(),
    "Hạng mục": K.str('', 40).optional(),
    "Từ khóa": K.pre((v) => (gfIsPlainObj(v) ? normalizeLuckRaw(v) : undefined), luckObj.optional()).catch(undefined),
  }).transform((r) => {
    const o = { ...r };
    if (!o['Từ khóa']) delete o['Từ khóa'];
    if (!o['Số lượng'] || o['Số lượng'] <= 1) delete o['Số lượng'];
    if (!o['Hạng mục']) delete o['Hạng mục'];
    return o;
  });
}

function gfCommonShape(z, K, gfType, tones, opts) {
  const win = opts && opts.win;
  const defTone = gfDefaultTone(gfType, tones, win);
  const seesLuck = opts && typeof opts['Khí vận tri tình'] === 'boolean' ? opts['Khí vận tri tình'] : gfSeesLuck(gfType, null, win);
  const toneSchema = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
    "Tên gọi": K.str(defTone['Tên gọi'], 40),
    "Xưng hô": K.str(defTone['Xưng hô'], 40),
    "Thiết lập": K.strNull(null, 40),
    "Mô tả": K.str(defTone['Mô tả'], 300),
  }));
  const taskSchema = z.object({
    "Tiêu đề": K.str('Nhiệm vụ chưa đặt tên', 60),
    "Hạng mục": K.pick(GF_TASK_CATS, 'Thường nhật', GF_TASK_CAT_ALIAS),
    "Nội dung": K.str('', 240),
    "Thời hạn": K.str('Không hạn', 60),
    "Phần thưởng": K.str('', 160),
    "Thất bại": K.str('Không', 160),
    "Trạng thái": K.pick(GF_TASK_STATES, 'Đang tiến hành', GF_TASK_STATE_ALIAS),
  });
  const logSchema = z.object({
    "Tên gọi": K.str('', 80),
    "Điểm rơi": K.pick(GF_DROP_TARGETS, 'Khác', GF_DROP_ALIAS),
    "Ngày tháng": K.str('', 60),
  });
  return {
    "Loại hình": z.literal(gfType).catch(gfType),
    "Khí vận tri tình": K.bool(seesLuck),
    "Nhắc nhở": K.str('', 320),
    "Khẩu vị": toneSchema,
    "Nhiệm vụ": K.list(taskSchema, 8),
    "Chờ nhập sổ": K.list(gfRewardSchema(z, K), 999),
    "Nhật ký nhập sổ": K.headList(logSchema, 50),
    "Tóm tắt nhập thẳng": K.strList(120, 96),
  };
}

function gfBlockSchema(z, gfType, extraShape, finish, tones, opts) {
  const K = gfKit(z);
  const base = K.pre(
    (v) => (gfIsPlainObj(v) ? v : {}),
    z.object({ ...gfCommonShape(z, K, gfType, tones, opts), ...extraShape }),
  );
  return typeof finish === 'function' ? base.transform(finish) : base;
}

function gfHeroEq(stat) {
  const h = stat && stat['Nhân vật chính'];
  if (!h || typeof h !== 'object') return 1;
  if (h['Chiến lực'] && typeof h['Chiến lực'] === 'object' && Number.isFinite(h['Chiến lực']['Thường thái']) && typeof realmLvOfPower === 'function') {
    return Math.max(1, Math.round(realmLvOfPower(h['Chiến lực']['Thường thái'])));
  }
  return Number.isFinite(h['Cấp bậc Ma lực']) ? Math.max(1, h['Cấp bậc Ma lực']) : 1;
}

function gfHeroType(stat) {
  const h = stat && stat['Nhân vật chính'];
  if (!h || typeof h !== 'object') return 'Dị năng giả';
  if (h['Xuất thân'] === 'Sinh vật thần thoại') return 'Sinh vật thần thoại';
  if ((h['Thần đồ'] && h['Thần đồ']['Thần vị']) || h['Thần giai'] || (Number(h['Cấp bậc Ma lực']) >= 100)) return 'Thần minh';
  return 'Dị năng giả';
}

function gfFixDropTarget(target, part) {
  if (target === 'Ví tiền' && part === 'DxD Sau') return 'Hành trang';
  return target;
}

const GF_AI_PENDING_CAP = 12;

function gfPushPending(G, reward, part) {
  const drop = gfFixDropTarget(reward['Điểm rơi'] || 'Khác', part);
  const item = { ...reward, "Điểm rơi": drop, "Trạng thái": 'Chờ nhập sổ' };
  const qty = Math.max(1, Math.round(Number(item['Số lượng']) || 1));
  const list = Array.isArray(G['Chờ nhập sổ']) ? G['Chờ nhập sổ'].slice() : [];
  if ((drop === 'Hành trang' || drop === 'Ví tiền') && !item['Từ khóa']) {
    const idx = list.findIndex((x) => x && x['Trạng thái'] === 'Chờ nhập sổ' && x['Tên gọi'] === item['Tên gọi'] && x['Điểm rơi'] === drop && !x['Từ khóa']);
    if (idx >= 0) {
      const prev = list[idx];
      list[idx] = { ...prev, "Số lượng": Math.min(9999, Math.max(1, Math.round(Number(prev['Số lượng']) || 1) + qty)) };
      G['Chờ nhập sổ'] = list.slice(-999);
      return list[idx];
    }
  }
  if (qty > 1) item['Số lượng'] = qty;
  else delete item['Số lượng'];
  list.push(item);
  G['Chờ nhập sổ'] = list.slice(-999);
  return item;
}

const GF_WALLET_TIER_VAL = Object.freeze({ 'Trắng': 100, 'Vàng': 500, 'Tím': 2500, 'Đỏ': 12000, 'Kim': 60000, 'Thải': 300000 });

function gfParseViMoneyVal(rawText, tier, coin) {
  const clean = String(rawText || '').replace(/(?<=\d)\.(?=\d{3}(?:\D|$))/g, '');
  const coinPat = coin === 'Yên Nhật' ? 'Liên\\s*Bang\\s*Tệ' : '(?:Kim\\s*Hồn\\s*Tệ|Đấu\\s*La\\s*Tệ|Tinh\\s*La\\s*Tệ)';
  const unitMul = (u) => {
    const s = String(u || '').toLowerCase();
    if (s === 'tỷ') return 1e9;
    if (s === 'triệu') return 1e6;
    if (s === 'vạn') return 1e4;
    if (s === 'nghìn' || s === 'ngàn') return 1e3;
    return 1;
  };
  const mDig = new RegExp('(\\d+)\\s*(nghìn|ngàn|vạn|triệu|tỷ)?\\s*' + coinPat, 'iu').exec(clean);
  if (mDig) return Number(mDig[1]) * unitMul(mDig[2]);
  const wordNum = { không: 0, linh: 0, lẻ: 0, một: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, tư: 4, năm: 5, lăm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9 };
  const parseGroup = (toks) => {
    let val = 0, cur = 0, used = false;
    for (let i = 0; i < toks.length; i += 1) {
      const w = toks[i];
      if (w === 'trăm') { val += (cur || 1) * 100; cur = 0; used = true; }
      else if (w === 'mươi') { val += (cur || 1) * 10; cur = 0; used = true; }
      else if (w === 'mười') { val += 10; cur = 0; used = true; }
      else if (Object.prototype.hasOwnProperty.call(wordNum, w)) { cur = wordNum[w]; used = true; }
    }
    return used ? val + cur : 0;
  };
  const mTxt = new RegExp('([a-zà-ỹ\\s]{2,60}?)\\s*(?:đồng\\s+)?' + coinPat, 'iu').exec(clean.toLowerCase());
  if (mTxt) {
    const toks = mTxt[1].trim().split(/\s+/u);
    let total = 0, buf = [];
    for (const tk of toks) {
      if (tk === 'tỷ' || tk === 'triệu' || tk === 'vạn' || tk === 'nghìn' || tk === 'ngàn') {
        const g = parseGroup(buf) || 1;
        total += g * unitMul(tk);
        buf = [];
      } else if (tk === 'trăm' || tk === 'mươi' || tk === 'mười' || Object.prototype.hasOwnProperty.call(wordNum, tk)) {
        buf.push(tk);
      } else {
        buf = []; total = 0;
      }
    }
    if (buf.length) total += parseGroup(buf);
    if (total > 0) return total;
  }
  const mult = coin === 'Yên Nhật' ? 50 : 1;
  return (GF_WALLET_TIER_VAL[tier] || 200) * mult;
}

/** Khi số mục Chờ nhập sổ vượt ngưỡng (12 mục), các mục thường quy xác định sẵn
 *  (Hành trang / Ví tiền / Khí vận kèm Từ khóa) được kịch bản tự động nhập thẳng vào biến chính,
 *  giữ <= 12 mục bậc cao/phức tạp cho AI đối chiếu, đảm bảo quay nhiều không bao giờ mất đồ. */
function gfAutoSettleBulk(stat, cap = GF_AI_PENDING_CAP) {
  const G = stat && stat['Bàn tay vàng'];
  if (!G || !Array.isArray(G['Chờ nhập sổ'])) return [];
  const pend = G['Chờ nhập sổ'].filter((r) => r && r['Trạng thái'] === 'Chờ nhập sổ');
  if (pend.length <= cap) return [];
  const part = (stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || 'Tiền Truyện';
  const today = (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const tierRank = (t) => { const i = GF_TIER_UP.indexOf(t); return i < 0 ? -1 : i; };

  const canAuto = (r) => {
    const drop = gfFixDropTarget(r['Điểm rơi'] || 'Khác', part);
    if (drop === 'Hành trang' || drop === 'Ví tiền') return true;
    if (drop === 'Khí vận' && gfIsPlainObj(r['Từ khóa'])) {
      const hero = stat['Nhân vật chính'] || (stat['Nhân vật chính'] = {});
      const luck = hero['Khí vận'] && gfIsPlainObj(hero['Khí vận']) ? hero['Khí vận'] : (hero['Khí vận'] = { "Từ khóa": {}, "Kết cục": null });
      const bag = gfIsPlainObj(luck['Từ khóa']) ? luck['Từ khóa'] : (luck['Từ khóa'] = {});
      if (bag[r['Tên gọi']] || Object.keys(bag).length >= 9) return false;
      if (r['Phẩm cấp'] === 'Thải' && Object.values(bag).filter((x) => x && x['Phẩm cấp'] === 'Thải').length >= 2) return false;
      return true;
    }
    return false;
  };

  const indexed = G['Chờ nhập sổ'].map((r, idx) => ({ r, idx }));
  const autoCands = indexed
    .filter(({ r }) => r && r['Trạng thái'] === 'Chờ nhập sổ' && canAuto(r))
    .sort((a, b) => tierRank(a.r['Phẩm cấp']) - tierRank(b.r['Phẩm cấp']) || a.idx - b.idx);

  let needSettle = pend.length - cap;
  const settledIdx = new Set();
  const summaries = Array.isArray(G['Tóm tắt nhập thẳng']) ? G['Tóm tắt nhập thẳng'].slice() : [];
  const log = Array.isArray(G['Nhật ký nhập sổ']) ? G['Nhật ký nhập sổ'].slice() : [];

  for (const { r, idx } of autoCands) {
    if (needSettle <= 0) break;
    const drop = gfFixDropTarget(r['Điểm rơi'] || 'Khác', part);
    const qty = Math.max(1, Math.round(Number(r['Số lượng']) || 1));
    if (drop === 'Hành trang') {
      if (!gfIsPlainObj(stat['Hành trang'])) stat['Hành trang'] = {};
      const ex = gfIsPlainObj(stat['Hành trang'][r['Tên gọi']]) ? stat['Hành trang'][r['Tên gọi']] : null;
      if (ex) {
        ex['Số lượng'] = Math.min(1e9, Math.max(1, Number(ex['Số lượng']) || 1) + qty);
      } else {
        stat['Hành trang'][r['Tên gọi']] = {
          "Hạng mục": r['Hạng mục'] || 'Kỳ trân',
          "Số lượng": qty,
          "Giải thích": r['Giải thích'] || `${r['Xuất xứ'] && r['Xuất xứ'] !== 'DxD' ? `Xuyên giới (${r['Xuất xứ']}) · ` : ''}Phần thưởng bậc ${r['Phẩm cấp'] || ''}`,
          ...(r['Phẩm cấp'] ? { "Phẩm cấp": `Bậc ${r['Phẩm cấp']}` } : {}),
        };
      }
    } else if (drop === 'Ví tiền') {
      if (!gfIsPlainObj(stat['Ví tiền'])) stat['Ví tiền'] = {};
      const coin = part === 'Shin DxD' ? 'Yên Nhật' : 'Ma Kim';
      const unitVal = gfParseViMoneyVal(String(r['Giải thích'] || '') + ' ' + String(r['Tên gọi'] || ''), r['Phẩm cấp'], coin);
      stat['Ví tiền'][coin] = Math.max(0, Number(stat['Ví tiền'][coin]) || 0) + unitVal * qty;
    } else if (drop === 'Khí vận' && gfIsPlainObj(r['Từ khóa'])) {
      const bag = stat['Nhân vật chính']['Khí vận']['Từ khóa'];
      if (bag[r['Tên gọi']] || Object.keys(bag).length >= 9) continue;
      if (r['Phẩm cấp'] === 'Thải' && Object.values(bag).filter((x) => x && x['Phẩm cấp'] === 'Thải').length >= 2) continue;
      bag[r['Tên gọi']] = { ...JSON.parse(JSON.stringify(r['Từ khóa'])), "Nguồn gốc": r['Nguồn gốc'] || 'Quay thưởng', "Ngày nhận": r['Ngày tháng'] || today };
    } else {
      continue;
    }
    settledIdx.add(idx);
    needSettle -= 1;
    const label = qty > 1 ? `${r['Tên gọi']}×${qty}` : r['Tên gọi'];
    log.unshift({ "Tên gọi": String(label).slice(0, 76), "Điểm rơi": drop, "Ngày tháng": r['Ngày tháng'] || today });
    summaries.push(`${label} (${r['Phẩm cấp'] ? 'Bậc ' + r['Phẩm cấp'] + '→' : '→'}${drop})`.slice(0, 92));
  }

  if (!settledIdx.size) return [];
  G['Chờ nhập sổ'] = G['Chờ nhập sổ'].filter((_, i) => !settledIdx.has(i));
  G['Nhật ký nhập sổ'] = log.slice(0, 50);
  G['Tóm tắt nhập thẳng'] = [...new Set(summaries)].slice(-120);
  return [...settledIdx];
}

function gfOnUpdatedCommon(gfType, after, before) {
  const G = after && after['Bàn tay vàng'];
  if (!G || normGfId(G['Loại hình']) !== gfType) return;
  const prevG = before && gfIsPlainObj(before['Bàn tay vàng']) && normGfId(before['Bàn tay vàng']['Loại hình']) === gfType ? before['Bàn tay vàng'] : null;
  const part = (after['Thời không'] && after['Thời không']['Phần hiện tại']) || null;
  const todayStr = (after['Thời không'] && after['Thời không']['Ngày giới ngoại']) || '';
  const todayKey = dateKey(todayStr);

  if (prevG && gfIsPlainObj(prevG['Khẩu vị'])) G['Khẩu vị'] = JSON.parse(JSON.stringify(prevG['Khẩu vị']));
  if (prevG && typeof prevG['Khí vận tri tình'] === 'boolean') G['Khí vận tri tình'] = prevG['Khí vận tri tình'];
  const log = prevG && Array.isArray(prevG['Nhật ký nhập sổ']) ? JSON.parse(JSON.stringify(prevG['Nhật ký nhập sổ'])) : (Array.isArray(G['Nhật ký nhập sổ']) ? G['Nhật ký nhập sổ'].slice() : []);

  const prevActive = new Set((prevG && Array.isArray(prevG['Nhiệm vụ']) ? prevG['Nhiệm vụ'] : []).filter((t) => t['Trạng thái'] === 'Đang tiến hành').map((t) => t['Tiêu đề']));
  const rawTasks = Array.isArray(G['Nhiệm vụ']) ? G['Nhiệm vụ'] : [];
  let activeCount = 0;
  const keepFlags = rawTasks.map((t) => {
    if (t['Trạng thái'] !== 'Đang tiến hành') return true;
    if (prevActive.has(t['Tiêu đề'])) { activeCount += 1; return activeCount <= 3; }
    return null;
  });
  const tasks = [];
  for (let i = 0; i < rawTasks.length; i += 1) {
    let keep = keepFlags[i];
    if (keep === null) {
      if (activeCount < 3) { activeCount += 1; keep = true; }
      else keep = false;
    }
    if (!keep) continue;
    const t = { ...rawTasks[i] };
    if (t['Trạng thái'] === 'Đang tiến hành' && t['Thời hạn'] && t['Thời hạn'] !== 'Không hạn' && t['Thời hạn'] !== '不限' && todayKey != null) {
      const dueKey = dateKey(t['Thời hạn']);
      if (dueKey != null && todayKey > dueKey) t['Trạng thái'] = 'Đã thất bại';
    }
    tasks.push(t);
  }
  G['Nhiệm vụ'] = tasks.slice(-8);

  const pending = [];
  for (const r of (Array.isArray(G['Chờ nhập sổ']) ? G['Chờ nhập sổ'] : [])) {
    const fixed = { ...r, "Điểm rơi": gfFixDropTarget(r['Điểm rơi'], part) };
    if (fixed['Trạng thái'] === 'Đã nhập sổ') {
      const q = Math.max(1, Math.round(Number(fixed['Số lượng']) || 1));
      const nm = q > 1 ? `${fixed['Tên gọi']}×${q}` : fixed['Tên gọi'];
      log.unshift({ "Tên gọi": String(nm).slice(0, 76), "Điểm rơi": fixed['Điểm rơi'], "Ngày tháng": fixed['Ngày tháng'] || todayStr });
    } else {
      pending.push(fixed);
    }
  }
  G['Chờ nhập sổ'] = pending.slice(-999);
  G['Nhật ký nhập sổ'] = log.slice(0, 50);
  G['Tóm tắt nhập thẳng'] = [];
}

function gfPickLuckReward(lib, stat, tier, source, today, rand = Math.random) {
  if (!lib || !Array.isArray(lib['Từ khóa'])) return null;
  const ownedObj = (stat && stat['Nhân vật chính'] && stat['Nhân vật chính']['Khí vận'] && stat['Nhân vật chính']['Khí vận']['Từ khóa']) || {};
  const pendingLuck = ((stat && stat['Bàn tay vàng'] && stat['Bàn tay vàng']['Chờ nhập sổ']) || [])
    .filter((r) => r && r['Trạng thái'] === 'Chờ nhập sổ' && r['Điểm rơi'] === 'Khí vận' && r['Từ khóa']);
  const ownedNames = [...new Set(Object.keys(ownedObj).concat(pendingLuck.map((r) => r['Tên gọi'])))];
  if (ownedNames.length >= 9) return null;
  if (tier === 'Thải') {
    const rb = Object.values(ownedObj).filter((x) => x && x['Phẩm cấp'] === 'Thải').length
      + pendingLuck.filter((r) => r['Phẩm cấp'] === 'Thải').length;
    if (rb >= 2) return null;
  }
  const heroType = gfHeroType(stat);
  const cand = lib['Từ khóa'].filter((e) => e['Phẩm cấp'] === tier && !isLuckBad(e) && luckFits(e, heroType) && !ownedNames.includes(e['Tên gọi']) && !luckClash(lib, ownedNames, e));
  if (!cand.length) return null;
  const e = cand[Math.floor(rand() * cand.length)];
  const entry = {
    "Phẩm cấp": e['Phẩm cấp'],
    "Hạng mục": e['Hạng mục'],
    "Hiệu quả": e['Hiệu quả'],
    "Cái giá": e['Cái giá'] || null,
    "Trạng thái": 'Đang hiệu lực',
    "Tấn giai": e['Phẩm cấp'] !== 'Thải' && e['Tấn giai'] ? {
      "Điều kiện": e['Tấn giai']['Điều kiện'],
      "Tiến độ": '',
      "Tên sau tấn giai": e['Tấn giai']['Tên sau tấn giai'] || null,
      "Hiệu quả sau tấn giai": e['Tấn giai']['Hiệu quả sau tấn giai'],
    } : null,
    "Hóa giải": null,
    "Tử kiếp": null,
  };
  return {
    "Tên gọi": e['Tên gọi'],
    "Phẩm cấp": e['Phẩm cấp'],
    "Nguồn gốc": source,
    "Xuất xứ": 'DxD',
    "Giải thích": e['Giới thiệu'],
    "Điểm rơi": 'Khí vận',
    "Ngày tháng": today || '',
    "Trạng thái": 'Chờ nhập sổ',
    "Từ khóa": entry,
  };
}

function gfPrizeCategory(x) {
  if (!x) return 'Khác';
  if (x['Điểm rơi'] === 'Bí pháp') return 'Bí pháp';
  if (x['Loại hình'] || x['Hạng mục']) return x['Loại hình'] || x['Hạng mục'];
  const n = String(x['Tên gọi'] || '') + ' ' + String(x['Giải thích'] || '');
  if (/ký ức|tâm đắc|thủ trác|thể ngộ|chiến ức|cảm ngộ/iu.test(n)) return 'Ký ức tu hành';
  if (/đan|thang|hoàn|tán|dịch|lộ|tửu|mì|quả|thảo|chi|liên|sâm|hoa/iu.test(n)) return 'Đan dược linh thực';
  if (/công|quyết|kinh|pháp|thuật|kiếm ý|hô hấp|bộ|đồng/iu.test(n)) return 'Bí pháp';
  if (/tinh huyết|huyết mạch|cốt|tủy|ấn thức tỉnh|thú hồn/iu.test(n) || x['Điểm rơi'] === 'Quân Cờ Ác Quỷ' || x['Điểm rơi'] === 'Ấn thức tỉnh') return 'Huyết mạch cốt hoàn';
  if (/đồ|phương|quyển|phổ|trận/iu.test(n)) return 'Bí quyển đồ phổ';
  if (/kiếm|đao|thương|chùy|thuẫn|giáp|châm|pháo|kính|tháp|đỉnh|chung|ấn|xích|nhận/iu.test(n)) return 'Pháp bảo khí vật';
  return x['Điểm rơi'] || 'Kỳ vật';
}

const GF_ART_BASE_WEIGHT = 0.40;

function gfOwnedArtNames(stat) {
  const out = new Set();
  const arts = stat && stat['Nhân vật chính'] && stat['Nhân vật chính']['Bí pháp'];
  if (arts && typeof arts === 'object' && !Array.isArray(arts)) {
    for (const k of Object.keys(arts)) if (k && k.trim()) out.add(k.trim());
  }
  const pend = (stat && stat['Bàn tay vàng'] && Array.isArray(stat['Bàn tay vàng']['Chờ nhập sổ'])) ? stat['Bàn tay vàng']['Chờ nhập sổ'] : [];
  for (const r of pend) {
    if (r && r['Trạng thái'] === 'Chờ nhập sổ' && r['Điểm rơi'] === 'Bí pháp' && r['Tên gọi']) out.add(String(r['Tên gọi']).trim());
  }
  return out;
}

function gfRollPoolReward({ pool, luckLib: lib, stat, gfType, tier, source, rand = Math.random, luckChance = 0.1, seen = null, batch = null }) {
  const part = (stat && stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || null;
  const today = (stat && stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const band = gfStrengthBand(gfHeroEq(stat));
  const rawList = Array.isArray(pool) ? pool : (pool && (pool['Phần thưởng'] || pool['奖品'])) || [];
  const items = rawList.filter((x) => x && x['Phẩm cấp'] === tier && !(gfType !== 'Thâm Lam Cộng Điểm' && x['Điểm rơi'] === 'Bảng'));
  let cand = items.filter((x) => Array.isArray(x['Khoảng cường độ']) && x['Khoảng cường độ'].includes(band));
  if (!cand.length && items.length) {
    let bestDist = Infinity;
    for (const x of items) {
      const segs = Array.isArray(x['Khoảng cường độ']) && x['Khoảng cường độ'].length ? x['Khoảng cường độ'] : [band];
      const dist = Math.min(...segs.map((s) => Math.abs(s - band)));
      if (dist < bestDist) { bestDist = dist; cand = [x]; }
      else if (dist === bestDist) cand.push(x);
    }
  }

  const ownedArts = gfOwnedArtNames(stat);
  if (ownedArts.size && cand.length > 1) {
    const filtered = cand.filter((x) => !(x['Điểm rơi'] === 'Bí pháp' && ownedArts.has(String(x['Tên gọi'] || '').trim())));
    if (filtered.length) cand = filtered;
  }

  let picked = null;
  if (cand.length === 1) {
    picked = cand[0];
  } else if (cand.length > 1) {
    if (batch && !batch.drops) batch.drops = new Map();
    const seenSet = seen && typeof seen.has === 'function' ? seen : null;
    const hasArt = cand.some((x) => x['Điểm rơi'] === 'Bí pháp');
    const hasCustomWeight = hasArt || !!(seenSet && seenSet.size) || !!batch;
    if (!hasCustomWeight) {
      picked = cand[Math.floor(rand() * cand.length)];
    } else {
      let totalW = 0;
      const weights = cand.map((x) => {
        let w = 1;
        if (x['Điểm rơi'] === 'Bí pháp') {
          w *= GF_ART_BASE_WEIGHT;
          if (batch && batch.drops) {
            const artCnt = batch.drops.get('Bí pháp') || 0;
            if (artCnt >= 2) w *= 0.06;
            else if (artCnt >= 1) w *= 0.22;
          }
        }
        if (batch && batch.names && batch.names.has(x['Tên gọi'])) w *= 0.001;
        else if (seenSet && seenSet.has(x['Tên gọi'])) w *= 0.05;
        if (batch && batch.sources) {
          const src = x['Xuất xứ'] || 'DxD';
          const cnt = batch.sources.get(src) || 0;
          const lim = src === 'DxD' ? 2 : 1;
          if (cnt >= lim) w *= 0.15;
        }
        if (batch && batch.cats) {
          const cat = gfPrizeCategory(x);
          if ((batch.cats.get(cat) || 0) >= 2) w *= 0.25;
        }
        totalW += w;
        return w;
      });
      if (!(totalW > 0)) {
        picked = cand[Math.floor(rand() * cand.length)];
      } else {
        let roll = rand() * totalW;
        picked = cand[cand.length - 1];
        for (let i = 0; i < cand.length; i += 1) {
          roll -= weights[i];
          if (roll < 0) { picked = cand[i]; break; }
        }
      }
    }
    if (picked && picked['Điểm rơi'] === 'Bí pháp' && ownedArts.has(String(picked['Tên gọi'] || '').trim())) {
      const nonArts = cand.filter((x) => x['Điểm rơi'] !== 'Bí pháp');
      if (nonArts.length) picked = nonArts[Math.floor(rand() * nonArts.length)];
    }
  }

  const highTier = GF_TIER_UP.indexOf(tier) >= GF_TIER_UP.indexOf('Tím');
  if (highTier && (!picked || picked['Điểm rơi'] !== 'Khí vận') && rand() < luckChance) {
    const lr = gfPickLuckReward(lib, stat, tier, source, today, rand);
    if (lr) {
      if (batch) {
        if (batch.names) batch.names.add(lr['Tên gọi']);
        if (batch.cats) batch.cats.set('Khí vận', (batch.cats.get('Khí vận') || 0) + 1);
        if (batch.drops) batch.drops.set('Khí vận', (batch.drops.get('Khí vận') || 0) + 1);
      }
      return lr;
    }
  }
  if (!picked) {
    return {
      "Tên gọi": `Kỳ trân bậc ${tier}`,
      "Phẩm cấp": tier,
      "Nguồn gốc": source,
      "Xuất xứ": 'DxD',
      "Giải thích": 'Một phần cơ duyên tiếp tế phù hợp tu vi hiện tại.',
      "Điểm rơi": 'Hành trang',
      "Ngày tháng": today,
      "Trạng thái": 'Chờ nhập sổ',
    };
  }
  if (batch) {
    const src = picked['Xuất xứ'] || 'DxD';
    const cat = gfPrizeCategory(picked);
    const drop = picked['Điểm rơi'] || 'Hành trang';
    if (batch.names) batch.names.add(picked['Tên gọi']);
    if (batch.sources) batch.sources.set(src, (batch.sources.get(src) || 0) + 1);
    if (batch.cats) batch.cats.set(cat, (batch.cats.get(cat) || 0) + 1);
    if (batch.drops) batch.drops.set(drop, (batch.drops.get(drop) || 0) + 1);
  }
  const out = {
    "Tên gọi": picked['Tên gọi'],
    "Phẩm cấp": picked['Phẩm cấp'],
    "Nguồn gốc": source,
    "Xuất xứ": picked['Xuất xứ'] || 'DxD',
    "Giải thích": picked['Giải thích'] || '',
    "Điểm rơi": gfFixDropTarget(picked['Điểm rơi'], picked['Xuất xứ'], part),
    "Ngày tháng": today,
    "Trạng thái": 'Chờ nhập sổ',
  };
  if (picked['Phục sinh']) out['Phục sinh'] = true;
  if (picked['Điểm rơi'] === 'Tiền tệ' && picked['Số lượng']) out['Số lượng'] = picked['Số lượng'];
  return out;
}

function gfApplyTone(G, gfType, payload, win) {
  if (!G || !payload || typeof payload !== 'object') return { ok: false, why: 'Nội dung khẩu vị chưa đầy đủ' };
  const clip = (s, max) => { const t = String(s == null ? '' : s).trim(); return max && [...t].length > max ? [...t].slice(0, max).join('') : t; };
  const info = gfInfoOf(gfType, win) || {};
  const oldTone = G['Khẩu vị'] || {};
  const name = clip(payload['Tên gọi'] || payload['名字'], 40) || oldTone['Tên gọi'] || info['Tên mặc định'] || 'Hệ thống';
  const call = clip(payload['Xưng hô'] || payload['称呼'], 40) || oldTone['Xưng hô'] || info['Xưng hô mặc định'] || 'Ký chủ';
  const preset = clip(payload['Thiết lập'] || payload['预设'], 40) || null;
  const desc = clip(payload['Mô tả'] || payload['描述'], 300);
  G['Khẩu vị'] = { "Tên gọi": name, "Xưng hô": call, "Thiết lập": preset, "Mô tả": desc };
  return { ok: true, "Khẩu vị": G['Khẩu vị'] };
}

function gfDiscardPending(G, payload = {}) {
  if (!G || !Array.isArray(G['Chờ nhập sổ'])) return { ok: false, why: 'Không tìm thấy danh sách chờ nhập sổ' };
  const idx = Number.isInteger(payload.idx) ? payload.idx : -1;
  const wantName = typeof payload['Tên gọi'] === 'string' ? payload['Tên gọi'].trim() : (typeof payload['名称'] === 'string' ? payload['名称'].trim() : '');
  let hit = -1;
  if (idx >= 0 && idx < G['Chờ nhập sổ'].length) {
    const item = G['Chờ nhập sổ'][idx];
    if (item && item['Trạng thái'] === 'Chờ nhập sổ' && (!wantName || item['Tên gọi'] === wantName)) hit = idx;
  }
  if (hit < 0 && wantName) {
    for (let i = G['Chờ nhập sổ'].length - 1; i >= 0; i -= 1) {
      const item = G['Chờ nhập sổ'][i];
      if (item && item['Trạng thái'] === 'Chờ nhập sổ' && item['Tên gọi'] === wantName) { hit = i; break; }
    }
  }
  if (hit < 0) return { ok: false, why: 'Mục chờ nhập sổ này đã không còn trong danh sách' };
  const [removed] = G['Chờ nhập sổ'].splice(hit, 1);
  return { ok: true, "Tên gọi": removed['Tên gọi'], "Điểm rơi": removed['Điểm rơi'] || 'Khác' };
}

function gfRecentProse(env, maxMsgs = 4, maxChars = 1800) {
  const list = env && typeof env.chat === 'function' ? (env.chat() || []) : [];
  if (!Array.isArray(list) || !list.length) return '(Chưa có chính văn)';
  const tail = list.filter((m) => m && !m.is_hidden && !m.is_system).slice(-maxMsgs);
  const cleaned = tail.map((m) => {
    const raw = String(m.mes != null ? m.mes : (m.message != null ? m.message : ''));
    return raw
      .replace(/<(UpdateVariable|update|thinking|think|core_review|thẩm_tra_cốt_lõi|核心审查|status|StatusPlaceHolderImpl)[^>]*>[\s\S]*?<\/\1>/giu, '')
      .replace(/```[\s\S]*?```/gu, '')
      .replace(/<[^>]+>/gu, '')
      .replace(/\n{2,}/gu, '\n')
      .trim();
  }).filter(Boolean).join('\n…\n');
  if (!cleaned) return '(Chưa có chính văn)';
  return cleaned.length > maxChars ? cleaned.slice(-maxChars) : cleaned;
}

function gfPromptContext(stat, env) {
  const h = (stat && stat['Nhân vật chính']) || {};
  const t = (stat && stat['Thời không']) || {};
  const G = (stat && stat['Bàn tay vàng']) || {};
  const pwObj = h['Chiến lực'];
  const pwStr = pwObj && typeof pwObj === 'object' && pwObj['Văn bản thực chiến'] ? `${pwObj['Văn bản thực chiến']}${pwObj['Cảnh giới quy đổi'] ? ` (${pwObj['Cảnh giới quy đổi']})` : ''}` : null;
  const souls = h['Thần Khí'] && typeof h['Thần Khí'] === 'object' ? Object.keys(h['Thần Khí']).join(', ') : '';
  const present = stat && stat['Nhân vật'] && typeof stat['Nhân vật'] === 'object'
    ? Object.entries(stat['Nhân vật']).filter(([, p]) => p && p['Có mặt']).map(([k]) => k)
    : [];
  const heroBits = [
    h['Họ tên'] ? `Họ tên: ${h['Họ tên']}` : '',
    t['Phần hiện tại'] ? `Phần: ${t['Phần hiện tại']}` : '',
    t['Ngày giới ngoại'] ? `Ngày giới ngoại: ${t['Ngày giới ngoại']}` : '',
    t['Địa điểm'] ? `Địa điểm: ${t['Địa điểm']}` : '',
    h['Xuất thân'] ? `Xuất thân: ${h['Xuất thân']}` : '',
    pwStr ? `Chiến lực: ${pwStr}` : '',
    h['Cấp bậc Ma lực'] != null ? `Ma lực: cấp ${h['Cấp bậc Ma lực']}` : '',
    souls ? `Thần Khí: ${souls}` : '',
    h['Thương thế'] && String(h['Thương thế']) !== 'Không' ? `Thương thế: ${h['Thương thế']}` : '',
    present.length ? `Có mặt: ${present.join(', ')}` : '',
  ].filter(Boolean);

  const g0 = stat && stat['Chỉ dẫn nguyên tác'];
  const guideBits = [];
  if (t['Màn hiện tại']) guideBits.push(`Màn hiện tại: ${t['Màn hiện tại']}`);
  if (g0 && typeof g0 === 'object') {
    if (g0['Sự kiện hiện tại']) guideBits.push(`Sự kiện hiện tại: ${g0['Sự kiện hiện tại']}`);
  } else if (typeof g0 === 'string' && g0.trim()) {
    guideBits.push(g0.trim());
  }

  const nc = stat && stat['Cốt lõi tự sự'];
  const coreText = nc && typeof nc === 'object' && nc['Cốt lõi']
    ? `${nc['Cốt lõi']}${nc['Giai đoạn'] ? ` (Giai đoạn: ${nc['Giai đoạn']})` : ''}`
    : 'Không có';

  const luckMap = (h['Khí vận'] && h['Khí vận']['Từ khóa'] && typeof h['Khí vận']['Từ khóa'] === 'object') ? h['Khí vận']['Từ khóa'] : {};
  const luckList = Object.entries(luckMap).map(([nm, e]) => {
    if (!e || typeof e !== 'object') return nm;
    const dj = e['Tử kiếp'] && e['Tử kiếp']['Triệu chứng'] && e['Tử kiếp']['Triệu chứng'] !== 'Chưa hiện'
      ? ` [Tử kiếp: ${e['Tử kiếp']['Triệu chứng']}${e['Tử kiếp']['Thời hạn'] ? ', hạn ' + e['Tử kiếp']['Thời hạn'] : ''}]`
      : '';
    return `${nm} (${e['Phẩm cấp'] || ''} · ${e['Trạng thái'] || 'Đang hiệu lực'}): ${e['Hiệu quả'] || ''}${dj}`;
  });

  const tone = (G['Khẩu vị'] && typeof G['Khẩu vị'] === 'object') ? G['Khẩu vị'] : {};
  const toneText = `Tên gọi: ${tone['Tên gọi'] || 'Hệ thống'}; Xưng hô: ${tone['Xưng hô'] || 'Ký chủ'}${tone['Thiết lập'] ? `; Thiết lập: ${tone['Thiết lập']}` : ''}${tone['Mô tả'] ? `; Phong cách: ${tone['Mô tả']}` : ''}`;

  return {
    "Tóm tắt nhân vật chính": heroBits.join('; ') || '(Không)',
    "Chính văn gần đây": gfRecentProse(env),
    "Chỉ dẫn nguyên tác": guideBits.join('; ') || '(Không có mốc nguyên tác cụ thể)',
    "Cốt lõi tự sự": coreText,
    "Khí vận": luckList.length ? luckList.join('; ') : 'Không có',
    "Khẩu vị": toneText,
  };
}

function gfParseJsonObject(raw) {
  let s = String(raw == null ? '' : raw).replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/giu, '').trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/iu.exec(s);
  if (fenced) s = fenced[1].trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    const obj = JSON.parse(s.slice(a, b + 1));
    return gfIsPlainObj(obj) ? obj : null;
  } catch (_) { return null; }
}

// ── Dùng chung giao diện Bàn tay vàng trên Thanh trạng thái & Chính văn ──
function DLGF_SHARED(GF, INFO, BRIDGE) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TIER = ['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng'];
  const SYS_KEY = {
    'Mô Phỏng Tương Lai': 'sim', 'Thâm Lam Cộng Điểm': 'pts', 'Chư Thiên Đánh Thuê': 'hero',
    'Điểm Danh Check-in': 'sign', 'Quay Thưởng': 'gacha', 'Nhóm Chat Xuyên Thời Đại': 'chat', 'Nhóm Chat Chư Thiên': 'xianxia',
  };
  const gfOf = (st) => (st && st['Bàn tay vàng'] && typeof st['Bàn tay vàng'] === 'object' ? st['Bàn tay vàng'] : null);
  const mine = (st) => { const g = gfOf(st); return !!g && normGfId(g['Loại hình']) === GF; };

  function dayNoText(s) {
    const k = dateKey(s);
    return k == null ? null : dayNo(k);
  }
  const daysTo = (from, to) => { const a = dayNoText(from), b = dayNoText(to); return a == null || b == null ? null : b - a; };
  const short = (s) => { const k = dateKey(s); if (k == null) return '—'; const [, m, d] = splitKey(k); return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}`; };
  const year = (s) => { const k = dateKey(s); if (k == null) return '—'; const [y] = splitKey(k); return y < 0 ? 'Tr.' + -y : String(y); };
  const tierIn = (text) => { const m = /(Thải|Kim|Đỏ|Tím|Vàng|Trắng|彩|金|红|紫|黄|白)/iu.exec(String(text || '')); return m ? m[1] : null; };

  function motionOf(kit) {
    const raw = (kit && kit.motion) || (typeof document !== 'undefined' && document.documentElement && document.documentElement.dataset.dlMotion) || 'full';
    if (raw === 'off') return 'off';
    try { if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'; } catch (_) { /* ignore */ }
    return raw === 'reduced' || raw === 'lite' ? 'lite' : 'full';
  }
  const still = (kit) => motionOf(kit) !== 'full';

  function frag(html) {
    const t = document.createElement('template');
    t.innerHTML = String(html || '').trim();
    return t.content.firstElementChild;
  }

  function typeIn(el, text, kit, speed = 26) {
    if (!el) return;
    if (el._typing) { clearInterval(el._typing); el._typing = null; }
    const s = String(text || '');
    if (still(kit)) { el.innerHTML = `<q>${esc(s)}</q>`; return; }
    let i = 0;
    const q = document.createElement('q');
    const cur = document.createElement('i');
    cur.className = 'cur';
    el.replaceChildren(q, cur);
    el._typing = setInterval(() => {
      if (!el.isConnected) { clearInterval(el._typing); el._typing = null; return; }
      i += 1;
      q.textContent = s.slice(0, i);
      if (i >= s.length) {
        clearInterval(el._typing); el._typing = null;
        setTimeout(() => { if (cur.isConnected) cur.remove(); }, 1600);
      }
    }, speed);
  }

  function roll(el, to, kit, ms = 700) {
    if (!el) return;
    let tn = [...el.childNodes].find((n) => n.nodeType === 3);
    if (!tn) tn = el.insertBefore(document.createTextNode(''), el.firstChild);
    const from = Number(el.dataset.v != null ? el.dataset.v : parseFloat(tn.textContent)) || 0;
    el.dataset.v = String(to);
    if (still(kit) || from === to) { tn.textContent = String(to); return; }
    const t0 = performance.now();
    const step = () => {
      if (!el.isConnected) return;
      const p = Math.min(1, (performance.now() - t0) / ms);
      tn.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) setTimeout(step, 16);
    };
    step();
  }

  function burst(host, x, y, colors, kit, n = 18, spread = 90) {
    if (still(kit) || !host || !host.isConnected) return;
    const cols = colors && colors.length ? colors : ['#fff'];
    for (let i = 0; i < n; i += 1) {
      const s = document.createElement('i');
      s.className = 'jp-spark';
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--c', cols[i % cols.length]);
      host.appendChild(s);
      const a = Math.random() * Math.PI * 2;
      const r = spread * (0.4 + Math.random() * 0.8);
      if (s.animate) {
        s.animate([
          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.2)`, opacity: 0 },
        ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();
      } else {
        setTimeout(() => s.remove(), 400);
      }
    }
  }

  function toast(root, msg) {
    if (!root) return;
    root.querySelectorAll('.jp-toast').forEach((t) => t.remove());
    const t = document.createElement('div');
    t.className = 'jp-toast';
    t.setAttribute('role', 'status');
    t.textContent = String(msg || '');
    root.appendChild(t);
    setTimeout(() => { if (t.isConnected) t.remove(); }, 2700);
  }

  const disabled = (kit) => (BRIDGE && typeof BRIDGE.disabled === 'function' ? BRIDGE.disabled(kit) : '');
  const act = (action, payload, opts) => (BRIDGE && typeof BRIDGE.act === 'function'
    ? BRIDGE.act(action, payload, opts)
    : Promise.resolve({ ok: false, why: 'Cầu ghi Bàn tay vàng chưa sẵn sàng' }));
  const syncBar = () => { if (BRIDGE && typeof BRIDGE.syncBar === 'function') BRIDGE.syncBar(); };

  function lockBanner(reason) {
    return reason ? `<div class="jp-lock" role="note">${esc(reason)}</div>` : '';
  }

  function caveat(extra) {
    const text = extra || 'Thao tác trên bảng sẽ ghi vào tầng AI mới nhất; khi tạo lại hoặc lướt sang phương án khác ở tầng đó, các thao tác điểm danh, quay thưởng, cộng điểm đã làm ở tầng này sẽ hoàn tác cùng lúc.';
    return `<p class="jp-caveat">${esc(text)}</p>`;
  }

  function head(G, o, kit) {
    const tone = (G && G['Khẩu vị']) || {};
    const lock = disabled(kit);
    const nameStr = tone['Tên gọi'] || o['Tên gọi'] || INFO['Tên mặc định'] || 'Hệ thống';
    const presetStr = tone['Thiết lập'] ? ' · ' + esc(tone['Thiết lập']) : ' · Tự đặt khẩu vị';
    return `<header class="jp-hd">
      <div class="jp-mark" aria-hidden="true">${o.mark || ''}</div>
      <div class="jp-nm"><b>${esc(nameStr)}</b><span>${esc(G['Loại hình'])}${presetStr}</span><button type="button" class="jp-tone-btn" data-tone-toggle ${lock ? 'disabled' : ''}>Đổi khẩu vị</button></div>
      <div class="jp-hs">${(o.stats || []).map((s) => `<div><b data-k="${esc(s.k)}">${esc(s.v)}${s.u ? `<small>${esc(s.u)}</small>` : ''}</b><span>${esc(s.label)}</span></div>`).join('')}</div>
      <p class="jp-say" aria-live="polite"></p>
    </header><div class="jp-tone" data-part="tone" hidden></div>`;
  }

  function bindToneEditor(root, G, kit) {
    let curG = G;
    root._syncSharedG = (nextG) => { if (nextG) curG = nextG; };
    const notifyStat = (stat, action, extra) => {
      if (stat && stat['Bàn tay vàng']) curG = stat['Bàn tay vàng'];
      if (typeof root._onStatUpdate === 'function') root._onStatUpdate(stat, { action, ...(extra || {}) });
      try {
        if (typeof CustomEvent === 'function' && root.dispatchEvent) {
          root.dispatchEvent(new CustomEvent('dl-gf-stat', { detail: { action, stat, ...(extra || {}) } }));
        }
      } catch (_) { /* ignore */ }
    };
    if (root && root.classList && root.classList.contains('jp-in')) {
      const kids = root.children ? root.children.length : 0;
      const waitMs = still(kit) ? 0 : (560 + Math.max(0, kids - 1) * 60);
      if (waitMs <= 0) root.classList.remove('jp-in');
      else setTimeout(() => { if (root && root.classList) root.classList.remove('jp-in'); }, waitMs);
    }
    const btn = root.querySelector('[data-tone-toggle]');
    const box = root.querySelector('[data-part="tone"]');
    if (btn && box) {
      const customPresets = INFO && (INFO['Khẩu vị thiết lập'] || INFO['口吻预设']);
      const isChat = (curG && (curG['Loại hình'] === 'Nhóm Chat Xuyên Thời Đại' || curG['Loại hình'] === 'Nhóm Chat Chư Thiên')) || customPresets === 'Bot Quản Nhóm' || customPresets === '群主机器人';
      const rawPresets = Array.isArray(customPresets)
        ? customPresets
        : ((BRIDGE && BRIDGE.tones && (isChat ? (BRIDGE.tones['Bot Quản Nhóm'] || BRIDGE.tones['群主机器人']) : (BRIDGE.tones['Hệ thống'] || BRIDGE.tones['系统']))) || []);
      const presets = normalizeGfToneList(rawPresets, INFO);
      let open = false;
      function renderBox() {
        if (!open) { box.hidden = true; box.replaceChildren(); return; }
        const tone = (curG && curG['Khẩu vị']) || {};
        box.hidden = false;
        box.innerHTML = `<div class="jp-tone-in">
          <div class="jp-tone-row">
            <label><span>${isChat ? 'Tên bot' : 'Tên hệ thống'}</span><input type="text" data-tk="Tên gọi" maxlength="40" value="${esc(tone['Tên gọi'] || '')}"></label>
            <label><span>Xưng hô ${isChat ? 'bạn nhóm' : 'với bạn'}</span><input type="text" data-tk="Xưng hô" maxlength="40" value="${esc(tone['Xưng hô'] || '')}"></label>
          </div>
          ${presets.length ? `<div class="jp-tone-pre">${presets.map((p, i) => `<button type="button" data-tp="${i}" aria-pressed="${String(tone['Thiết lập'] === p['Thiết lập'])}">${esc(p['Thiết lập'])}</button>`).join('')}</div>` : ''}
          <label class="jp-tone-desc"><span>Tính cách & giọng điệu</span><textarea data-tk="Mô tả" maxlength="300" rows="2">${esc(tone['Mô tả'] || '')}</textarea></label>
          <div class="jp-tone-acts">
            <button type="button" class="jp-btn" data-tone-cancel>Hủy</button>
            <button type="button" class="jp-btn pri" data-tone-save>Lưu khẩu vị</button>
          </div>
        </div>`;
        let curPreset = tone['Thiết lập'] || null;
        const nmIn = box.querySelector('[data-tk="Tên gọi"]');
        const callIn = box.querySelector('[data-tk="Xưng hô"]');
        const descIn = box.querySelector('[data-tk="Mô tả"]');
        box.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => {
          const p = presets[Number(b.dataset.tp)];
          if (!p) return;
          curPreset = p['Thiết lập'];
          nmIn.value = (isChat ? p['Tên gọi'] : (p['Tự xưng'] || p['Tên gọi'])) || nmIn.value;
          callIn.value = p['Xưng hô'] || callIn.value;
          descIn.value = p['Mô tả'] || '';
          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        }));
        descIn.addEventListener('input', () => {
          curPreset = null;
          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
        });
        box.querySelector('[data-tone-cancel]').addEventListener('click', () => { open = false; renderBox(); });
        box.querySelector('[data-tone-save]').addEventListener('click', async () => {
          const r = await act('Đổi khẩu vị', { "Tên gọi": nmIn.value, "Xưng hô": callIn.value, "Thiết lập": curPreset, "Mô tả": descIn.value }, { deferRefresh: true });
          if (!r.ok) { toast(root, r.why || 'Chưa lưu được'); return; }
          if (r.stat && r.stat['Bàn tay vàng']) {
            curG = r.stat['Bàn tay vàng'];
            const t2 = curG['Khẩu vị'] || {};
            const nmEl = root.querySelector('.jp-nm b');
            const subEl = root.querySelector('.jp-nm span');
            if (nmEl) nmEl.textContent = t2['Tên gọi'] || INFO['Tên mặc định'] || 'Hệ thống';
            if (subEl) subEl.textContent = `${curG['Loại hình']}${t2['Thiết lập'] ? ' · ' + t2['Thiết lập'] : ' · Tự đặt khẩu vị'}`;
            notifyStat(r.stat, 'Đổi khẩu vị');
          }
          open = false;
          renderBox();
          toast(root, 'Đã cập nhật khẩu vị, có hiệu lực từ lượt chính văn tiếp theo');
        });
      }
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        open = !open;
        renderBox();
      });
    }
    if (!root.__dlLedgerBound) {
      root.__dlLedgerBound = true;
      root.addEventListener('click', async (e) => {
        const dropBtn = e.target && e.target.closest ? e.target.closest('[data-drop-pending]') : null;
        if (!dropBtn || dropBtn.disabled) return;
        const lock = disabled(kit);
        if (lock) { toast(root, lock); return; }
        const rawIdx = Number(dropBtn.dataset.dropIdx);
        const name = dropBtn.dataset.dropName || '';
        dropBtn.disabled = true;
        const r = await act('Bỏ qua chờ nhập sổ', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, "Tên gọi": name }, { deferRefresh: true });
        if (!r.ok) {
          dropBtn.disabled = false;
          toast(root, r.why || 'Bỏ qua thất bại');
          return;
        }
        toast(root, `Đã bỏ qua 「${r['Tên gọi'] || name}」`);
        if (r.stat && r.stat['Bàn tay vàng']) {
          const lim = root._dlLedgerLimit != null ? root._dlLedgerLimit : 30;
          swap(root, 'ledger', ledger(r.stat['Bàn tay vàng'], 0, lim));
          notifyStat(r.stat, 'Bỏ qua chờ nhập sổ', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, "Tên gọi": r['Tên gọi'] || name });
        }
      });
    }
  }

  function tasks(G, S) {
    const list = Array.isArray(G['Nhiệm vụ']) ? G['Nhiệm vụ'] : [];
    const on = list.filter((t) => t['Trạng thái'] === 'Đang tiến hành').length;
    const today = S && S['Thời không'] && S['Thời không']['Ngày giới ngoại'];
    const sysName = (G['Khẩu vị'] && G['Khẩu vị']['Tên gọi']) || 'Hệ thống';
    return `<section class="jp-sec" data-part="tasks"><h5 class="jp-st">Nhiệm vụ<em>Đang tiến hành ${on}/3</em></h5>
      ${list.length ? `<div class="jp-tks">${list.map((t) => {
        const isUnlimited = !t['Thời hạn'] || t['Thời hạn'] === 'Không hạn' || t['Thời hạn'] === '不限';
        const d = isUnlimited ? null : daysTo(today, t['Thời hạn']);
        const due = isUnlimited ? 'Không hạn' : d == null ? short(t['Thời hạn']) : d < 0 ? 'Đã quá hạn' : d === 0 ? 'Hết hạn hôm nay' : `Còn ${d} ngày`;
        const tier = tierIn(t['Phần thưởng']);
        return `<article class="jp-tk" data-c="${esc(t['Hạng mục'])}" data-s="${esc(t['Trạng thái'])}">
          <span class="jp-tk-k">${esc(t['Hạng mục'])}</span>
          <div class="jp-tk-b">
            <div class="jp-tk-t"><b>${esc(t['Tiêu đề'])}</b>${t['Trạng thái'] === 'Đang tiến hành' ? `<time data-k="${d != null && d <= 1 ? 'soon' : ''}">${esc(due)}</time>` : ''}</div>
            <p class="jp-tk-c">${esc(t['Nội dung'])}</p>
            <div class="jp-tk-f"><span class="g"${tier ? ` data-tier="${tier}"` : ''}>${esc(t['Phần thưởng'])}</span>${t['Thất bại'] && t['Thất bại'] !== 'Không' && t['Thất bại'] !== '无' ? `<span class="l">${esc(t['Thất bại'])}</span>` : ''}</div>
          </div>
          ${t['Trạng thái'] !== 'Đang tiến hành' ? `<span class="jp-tk-stamp">${t['Trạng thái'] === 'Đã hoàn thành' ? 'Xong' : 'Hỏng'}</span>` : ''}
        </article>`;
      }).join('')}</div>` : `<p class="jp-none">${esc(sysName)} chưa giao nhiệm vụ.</p>`}
    </section>`;
  }

  function rewardCard(r, cls = '', opts = null) {
    const cross = r['Xuất xứ'] && r['Xuất xứ'] !== 'DxD';
    const canDrop = !!(opts && opts.canDrop && r['Trạng thái'] === 'Chờ nhập sổ');
    const dropLabel = r['Điểm rơi'] === 'Bí pháp' ? 'Không học / Bỏ qua' : 'Bỏ qua';
    return `<article class="jp-rw ${cls}"${r['Phẩm cấp'] ? ` data-tier="${esc(r['Phẩm cấp'])}"` : ''}>
      <div class="jp-rw-h">${r['Phẩm cấp'] ? `<span class="jp-rw-t">${esc(r['Phẩm cấp'])}</span>` : ''}<b>${esc(r['Tên gọi'])}</b>${cross ? `<span class="jp-rw-x">Xuyên giới · ${esc(r['Xuất xứ'])}</span>` : ''}</div>
      ${r['Giải thích'] ? `<p>${esc(r['Giải thích'])}</p>` : ''}
      <div class="jp-rw-f"><span class="to">${esc(r['Điểm rơi'] || 'Khác')}</span><span>${esc(r['Nguồn gốc'] || '')} · ${short(r['Ngày tháng'])}</span>${r['Trạng thái'] === 'Chờ nhập sổ' ? '<span class="wait">Chờ nhập sổ chính văn</span>' : ''}${canDrop ? `<button type="button" class="jp-rw-drop" data-drop-pending="1" data-drop-idx="${opts.rawIdx}" data-drop-name="${esc(r['Tên gọi'])}" title="Xóa trực tiếp khỏi danh sách chờ nhập sổ (không hoàn phiếu, không quy đổi tiền)">${dropLabel}</button>` : ''}</div>
    </article>`;
  }

  function ledger(G, freshCount = 0) {
    const raw = Array.isArray(G['Chờ nhập sổ']) ? G['Chờ nhập sổ'] : [];
    const list = [];
    for (let i = raw.length - 1; i >= 0; i -= 1) {
      if (raw[i] && raw[i]['Trạng thái'] === 'Chờ nhập sổ') list.push({ r: raw[i], rawIdx: i });
    }
    const log = Array.isArray(G['Nhật ký nhập sổ']) ? G['Nhật ký nhập sổ'] : [];
    const autoList = Array.isArray(G['Tóm tắt nhập thẳng']) ? G['Tóm tắt nhập thẳng'] : [];
    return `<section class="jp-sec" data-part="ledger"><h5 class="jp-st">Chờ nhập sổ<em>${list.length} mục chờ xử lý${autoList.length ? ` · Tầng này đã nhập thẳng ${autoList.length} mục` : ' · Sẽ vào sổ ở lượt chính văn tiếp theo'}</em></h5>
      ${autoList.length ? `<p class="jp-none" style="margin-bottom:8px;color:var(--ok)">Đã tự động vào túi (đã hiệu lực ở Hành trang / Ví tiền / Khí vận, lượt chính văn kế tiếp lướt qua): ${esc(autoList.slice(-12).join(', '))}${autoList.length > 12 ? ` và ${autoList.length - 12} mục khác` : ''}</p>` : ''}
      ${list.length ? `<div class="jp-lg">${list.map((it, i) => rewardCard(it.r, i < freshCount ? 'new' : '', { canDrop: true, rawIdx: it.rawIdx })).join('')}</div>` : '<p class="jp-none">Không có phần thưởng đang chờ nhập sổ.</p>'}
      ${log.length ? `<ol class="jp-log">${log.slice(0, 8).map((x) => `<li><b>${esc(x['Tên gọi'])}</b><span>→ ${esc(x['Điểm rơi'])}</span><time>${short(x['Ngày tháng'])}</time></li>`).join('')}</ol>` : ''}
    </section>`;
  }
  function swap(root, part, html) {
    const old = root.querySelector(`[data-part="${part}"]`);
    const nu = frag(html);
    if (nu && typeof nu.setAttribute === 'function') nu.setAttribute('data-swapped', '1');
    if (old && nu) old.replaceWith(nu);
    return nu;
  }

  function dockMark(sys, iconPath, inner, k, title, kit, tab) {
    const el = frag(`<button type="button" class="jp-dk" data-sys="${esc(sys)}" data-k="${esc(k || '')}" title="${esc(title || '')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" aria-hidden="true">${iconPath}</svg>${inner}</button>`);
    if (kit && typeof kit.open === 'function' && tab) el.addEventListener('click', () => kit.open(tab));
    return el;
  }

  const BLOCK_META_KEYS = new Set(['Hạng mục', 'Tiêu đề', 'Nhân vật', 'Xuất xứ', 'Giai đoạn', '类别', '标题', '人物', '出处', '阶段']);
  function parseBlock(inner) {
    const lines = String(inner == null ? '' : inner).replace(/^\n+|\n+$/gu, '').split('\n');
    const meta = {};
    let i = 0;
    for (; i < lines.length; i += 1) {
      const m = /^\s*([^｜|\s]{1,12})[｜|](.*)$/u.exec(lines[i]);
      if (!m || !BLOCK_META_KEYS.has(m[1])) break;
      meta[m[1]] = m[2].trim();
    }
    return { meta, body: lines.slice(i).join('\n').trim() };
  }

  const systemBlock = {
    render(seg, kit) {
      const { meta, body } = parseBlock(seg.inner);
      const st = kit && kit.env && kit.env.stat;
      const G = (st && st['Bàn tay vàng']) || { "Loại hình": GF, "Khẩu vị": { "Tên gọi": INFO['Tên mặc định'] } };
      const key = (INFO && INFO.key) || SYS_KEY[normGfId(G['Loại hình'])] || 'sim';
      const tone = G['Khẩu vị'] || {};
      const cat = meta['Hạng mục'] || meta['类别'] || 'Nhắc nhở';
      const title = meta['Tiêu đề'] || meta['标题'];
      const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;
      const attrs = {
        class: 'sx qt-sx' + (t != null ? ' in' : ''),
        'data-sys': key,
        'data-cat': cat,
        style: t != null ? { '--gf-t': `-${t.toFixed(2)}s` } : null,
      };
      const lines = body ? body.split('\n').filter((l) => l.trim()) : [];
      return kit.h('section', attrs,
        kit.h('div', { class: 'sx-hd' },
          kit.h('span', { class: 'sx-ding', text: key === 'chat' ? 'Thông báo nhóm' : 'Đinh' }),
          kit.h('span', { class: 'sx-nm', text: tone['Tên gọi'] || G['Loại hình'] || 'Hệ thống' }),
          kit.h('span', { class: 'sx-k', text: cat })),
        title ? kit.h('h5', { class: 'qt-sx-t', text: title }) : null,
        lines.map((l) => kit.h('p', { class: 'sx-line' }, kit.sub ? kit.sub(l) : l)));
    },
  };

  const extraSysColor = INFO && INFO.key && !SYS_KEY[GF] && Array.isArray(INFO['Màu'])
    ? `:is(.jp,.jp-dk,.sx)[data-sys="${String(INFO.key).replace(/[^a-z0-9-]/g, '')}"]{--s1:${INFO['Màu'][0] || '#5FE3F0'};--s2:${INFO['Màu'][1] || '#04141c'};--sg:color-mix(in srgb,${INFO['Màu'][0] || '#5FE3F0'} 45%,transparent);--s3:${INFO['Màu'][2] || '#FFD36B'}}`
    : '';

  const CSS = `
@property --qa{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes qyHue{to{--qa:360deg}}
@keyframes qyShine{0%{background-position:130% 0}55%,100%{background-position:-130% 0}}
@keyframes sxBlink{50%{opacity:0}}
@keyframes sxIn{from{opacity:0;transform:translateY(8px)}}
@keyframes sxScan{to{top:110%}}
@keyframes sxGlitch{0%{opacity:0;clip-path:inset(40% 0 52% 0);transform:translateX(-6px)}20%{opacity:1;clip-path:inset(10% 0 70% 0);transform:translateX(5px)}40%{clip-path:inset(60% 0 10% 0);transform:translateX(-3px)}60%{clip-path:inset(0 0 30% 0)}80%,100%{clip-path:inset(0);transform:none}}
@keyframes sxFlowY{to{background-position:0 14px}}
@keyframes sxRoll{from{transform:translateY(70%);opacity:0}}
@keyframes sxTurn{to{transform:rotate(405deg)}}
@keyframes sxStamp{0%{transform:rotate(-10deg) scale(2.4);opacity:0}60%{transform:rotate(-10deg) scale(.92);opacity:1}100%{transform:rotate(-10deg) scale(1)}}
@keyframes sxSweep{40%,100%{transform:translateX(100%)}}
@keyframes jpRise{from{opacity:0;transform:translateY(10px)}}
@keyframes jpPulse{50%{opacity:.2}}
@keyframes jpDrop{0%{opacity:0;transform:translateY(-16px) scale(1.04);filter:brightness(2.2)}60%{opacity:1}100%{filter:none}}
@keyframes jpToast{0%{opacity:0;transform:translate(-50%,10px)}12%,82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}
@keyframes jpSpin{to{transform:rotate(360deg)}}

:is(.jp,.jp-dk,.sx)[data-sys="sim"]{--s1:#5FE3F0;--s2:#04141c;--sg:rgba(95,227,240,.45);--s3:#FF4D6A}
:is(.jp,.jp-dk,.sx)[data-sys="pts"]{--s1:#4C9BFF;--s2:#030b1c;--sg:rgba(76,155,255,.45);--s3:#9FF3FF}
:is(.jp,.jp-dk,.sx)[data-sys="hero"]{--s1:#B994FF;--s2:#0b0718;--sg:rgba(185,148,255,.45);--s3:#FFD36B}
:is(.jp,.jp-dk,.sx)[data-sys="sign"]{--s1:#E6B562;--s2:#140c04;--sg:rgba(230,181,98,.45);--s3:#FFF0C2}
:is(.jp,.jp-dk,.sx)[data-sys="gacha"]{--s1:#FFB341;--s2:#0d0a12;--sg:rgba(255,179,65,.42);--s3:#D96BFF}
:is(.jp,.jp-dk,.sx)[data-sys="chat"]{--s1:#7CF5C8;--s2:#061412;--sg:rgba(124,245,200,.4);--s3:#D8C39A}
${extraSysColor}

#dl-root .jp :is([data-tier="Trắng"],[data-tier="白"]){--c1:#F4F1EA;--c2:#A9A291;--cg:rgba(244,241,234,.28)}
#dl-root .jp :is([data-tier="Vàng"],[data-tier="黄"]){--c1:#FFF066;--c2:#C9A818;--cg:rgba(255,240,102,.38)}
#dl-root .jp :is([data-tier="Tím"],[data-tier="紫"]){--c1:#C3A2F2;--c2:#4E2585;--cg:rgba(176,138,224,.44)}
#dl-root .jp :is([data-tier="Đỏ"],[data-tier="红"]){--c1:#F0565E;--c2:#7A111B;--cg:rgba(224,71,79,.5)}
#dl-root .jp :is([data-tier="Kim"],[data-tier="金"]){--c1:#FFAE34;--c2:#9E5608;--cg:rgba(255,174,52,.55)}
#dl-root .jp :is([data-tier="Thải"],[data-tier="彩"]){--c1:#7CE8FF;--c2:#C97BFF;--cg:rgba(124,232,255,.48);--rb:linear-gradient(98deg,#FF6B8B 0%,#FFB84D 24%,#5CE6A0 50%,#4DC9FF 76%,#C97BFF 100%);--rb-tx:linear-gradient(95deg,#FF85A1 0%,#FFD166 26%,#6FF2B3 52%,#66D9FF 78%,#D896FF 100%)}
#dl-root .jp :is([data-tier="Kỷ niệm"],[data-tier="纪念"]){--c1:#FF8AD8;--c2:#9B5DE5;--cg:rgba(255,138,216,.42);--rb:linear-gradient(98deg,#FF7EB3 0%,#FFB86C 52%,#C98BFF 100%);--rb-tx:linear-gradient(95deg,#FF94C2 0%,#FFD08A 52%,#D8A6FF 100%)}
#dl-root .jp :is([data-tier="Ách"],[data-tier="厄"]){--c1:#A49FB1;--c2:#0A090D;--cg:rgba(0,0,0,.9)}
#dl-root .jp :is([data-tier="Tuyệt"],[data-tier="绝"]){--c1:#E0263B;--c2:#060509;--cg:rgba(150,10,26,.6)}

#dl-root .jp{--tx:#E8ECF2;--tx2:#A9B0BF;--tx3:#687084;--ln:color-mix(in srgb,var(--s1) 16%,transparent);--ln2:color-mix(in srgb,var(--s1) 32%,transparent);--ok:#7BE0A6;--bad:#FF7A86;--warn:#FFC15A;--serif:"Playfair Display","Noto Serif",Georgia,serif;--sans:"Be Vietnam Pro","Inter",system-ui,-apple-system,sans-serif;--mono:"JetBrains Mono","Cascadia Mono",Consolas,ui-monospace,monospace;--ease:cubic-bezier(.2,.7,.2,1);--snap:cubic-bezier(.7,0,.2,1);container:jp/inline-size;position:relative;isolation:isolate;min-height:100%;color:var(--tx);background:var(--s2);font:13.5px/1.65 var(--sans);overflow-x:clip;border:1px solid var(--ln)}
#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after{box-sizing:border-box}
#dl-root .jp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
#dl-root .jp :focus-visible{outline:1px solid var(--s1);outline-offset:2px}
#dl-root .jp p{margin:0}#dl-root .jp h4,#dl-root .jp h5{margin:0}
#dl-root .jp.jp-in>:not([data-swapped]){animation:jpRise .55s var(--ease) both;animation-delay:calc(var(--i,0) * 60ms)}

#dl-root .jp-lock{padding:8px 16px;font:600 12px/1.5 var(--sans);color:var(--warn);background:rgba(255,193,90,.09);border-bottom:1px solid rgba(255,193,90,.28)}
#dl-root .jp-caveat{padding:10px 20px 14px;font:11.5px/1.55 var(--sans);color:var(--tx3);border-top:1px solid var(--ln)}

#dl-root .jp-hd{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 16px;align-items:center;padding:18px 20px 16px;border-bottom:1px solid var(--ln);overflow:hidden}
#dl-root .jp-hd::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 140% at 0% 0%,color-mix(in srgb,var(--s1) 18%,transparent),transparent 60%)}
#dl-root .jp-mark{grid-row:span 2;width:54px;height:54px;color:var(--s1);filter:drop-shadow(0 0 10px var(--sg))}
#dl-root .jp-mark svg{width:100%;height:100%;overflow:visible}
#dl-root .jp-nm{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}
#dl-root .jp-nm b{font:900 22px/1.1 var(--serif);letter-spacing:.08em;color:#fff;text-shadow:0 0 18px var(--sg)}
#dl-root .jp-nm span{font:600 10.5px/1 var(--mono);letter-spacing:.12em;color:color-mix(in srgb,var(--s1) 75%,#fff)}
#dl-root .jp .jp-tone-btn{padding:2px 8px;font:600 11px/1.5 var(--sans);color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 8%,transparent)}
#dl-root .jp .jp-tone-btn:hover:not([disabled]){border-color:var(--s1)}
#dl-root .jp .jp-tone-btn[disabled]{opacity:.38;cursor:not-allowed}
#dl-root .jp-say{grid-column:2/4;min-height:1.65em;color:var(--tx2);font-size:13px}
#dl-root .jp-say q{quotes:"\u201c" "\u201d";color:var(--tx)}
#dl-root .jp-say .cur{display:inline-block;width:.45em;height:1em;margin-left:2px;vertical-align:-.12em;background:var(--s1);animation:sxBlink 1s steps(1) infinite}
#dl-root .jp-hs{grid-row:1;grid-column:3;display:flex;gap:18px}
#dl-root .jp-hs div{text-align:right}
#dl-root .jp-hs b{display:block;font:700 22px/1 var(--mono);color:var(--s1);text-shadow:0 0 12px var(--sg);font-variant-numeric:tabular-nums}
#dl-root .jp-hs b small{font-size:12px;color:var(--tx3);margin-left:2px}
#dl-root .jp-hs span{font:600 10px/1.9 var(--mono);letter-spacing:.12em;color:var(--tx3)}

#dl-root .jp-tone{padding:12px 20px 14px;background:rgba(0,0,0,.32);border-bottom:1px solid var(--ln)}
#dl-root .jp-tone-in{display:flex;flex-direction:column;gap:10px}
#dl-root .jp-tone-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#dl-root .jp-tone label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx2)}
#dl-root .jp-tone input,#dl-root .jp-tone textarea{width:100%;padding:7px 10px;font:13px/1.5 var(--sans);color:var(--tx);background:#05060a;border:1px solid var(--ln2);outline:none;border-radius:0}
#dl-root .jp-tone input:focus,#dl-root .jp-tone textarea:focus{border-color:var(--s1)}
#dl-root .jp-tone-pre{display:flex;flex-wrap:wrap;gap:6px}
#dl-root .jp .jp-tone-pre button{padding:4px 10px;font:600 12px/1.4 var(--serif);color:var(--tx2);border:1px solid var(--ln2);background:rgba(255,255,255,.02)}
#dl-root .jp .jp-tone-pre button[aria-pressed="true"]{color:var(--s2);background:var(--s1);border-color:var(--s1)}
#dl-root .jp-tone-acts{display:flex;justify-content:flex-end;gap:8px}
#dl-root .jp .jp-tone-acts .jp-btn{min-height:34px;padding:0 14px;font-size:12px}

#dl-root .jp-sec{position:relative;padding:16px 20px}
#dl-root .jp-sec+.jp-sec{border-top:1px solid var(--ln)}
#dl-root .jp-st{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 11px/1 var(--mono);letter-spacing:.18em;color:color-mix(in srgb,var(--s1) 80%,#fff)}
#dl-root .jp-st::before{content:"";width:14px;height:2px;background:var(--s1);box-shadow:0 0 6px var(--s1)}
#dl-root .jp-st::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--ln2),transparent)}
#dl-root .jp-st em{order:2;font-style:normal;font-weight:500;letter-spacing:.08em;color:var(--tx3)}
#dl-root .jp-none{color:var(--tx3);font-size:12.5px}

#dl-root .jp .jp-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 18px;font:700 13px/1 var(--serif);letter-spacing:.12em;color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 6%,transparent);clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);transition:background .25s,border-color .25s,color .25s,transform .15s}
#dl-root .jp .jp-btn:hover:not([disabled]){border-color:var(--s1);background:color-mix(in srgb,var(--s1) 14%,transparent)}
#dl-root .jp .jp-btn:active:not([disabled]){transform:translateY(1px)}
#dl-root .jp .jp-btn.pri{color:var(--s2);background:linear-gradient(100deg,color-mix(in srgb,var(--s1) 80%,#fff),var(--s1));border-color:transparent;box-shadow:0 0 18px var(--sg)}
#dl-root .jp .jp-btn[disabled]{opacity:.38;cursor:not-allowed;filter:saturate(.3)}
#dl-root .jp .jp-btn svg{width:15px;height:15px}
#dl-root .jp .jp-seg{display:inline-flex;border:1px solid var(--ln2)}
#dl-root .jp .jp-seg button{padding:7px 14px;font:600 12px/1 var(--serif);letter-spacing:.1em;color:var(--tx2);transition:background .25s,color .25s}
#dl-root .jp .jp-seg button[aria-pressed="true"]{color:var(--s2);background:var(--s1)}
#dl-root .jp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;font:600 11px/1.5 var(--mono);letter-spacing:.06em;color:var(--tx2);border:1px solid var(--ln2)}
#dl-root .jp-chip[data-tier]{color:var(--c1);border-color:color-mix(in srgb,var(--c1) 45%,transparent);background:color-mix(in srgb,var(--c1) 8%,transparent)}
#dl-root .jp-chip:is([data-tier="Thải"],[data-tier="彩"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,107,139,.15),rgba(255,184,77,.12) 25%,rgba(92,230,160,.12) 50%,rgba(77,201,255,.15) 75%,rgba(201,123,255,.17));color:#8BE9FF;font-weight:700}
#dl-root .jp-chip:is([data-tier="Thải"],[data-tier="彩"])>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
#dl-root .jp-chip:is([data-tier="Kỷ niệm"],[data-tier="纪念"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,126,179,.15),rgba(255,184,108,.12) 52%,rgba(201,139,255,.16));color:#FF94C2;font-weight:700}
#dl-root .jp-chip:is([data-tier="Kỷ niệm"],[data-tier="纪念"])>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}

#dl-root .jp-tks{display:grid;gap:8px}
#dl-root .jp-tk{--kc:var(--tx3);position:relative;display:grid;grid-template-columns:28px minmax(0,1fr);background:rgba(255,255,255,.025);border:1px solid var(--ln);overflow:hidden;transition:border-color .3s,background .3s}
#dl-root .jp-tk:is([data-c="Chính tuyến"],[data-c="主线"]){--kc:var(--s1)}
#dl-root .jp-tk:is([data-c="Đột xuất"],[data-c="突发"]){--kc:#FF9A3D}
#dl-root .jp-tk:hover{border-color:var(--ln2);background:rgba(255,255,255,.04)}
#dl-root .jp-tk-k{display:grid;place-items:center;writing-mode:vertical-rl;font:800 10.5px/1 var(--serif);letter-spacing:.12em;color:var(--s2);background:var(--kc)}
#dl-root .jp-tk:is([data-c="Thường nhật"],[data-c="日常"]) .jp-tk-k{color:var(--tx2);background:rgba(255,255,255,.06)}
#dl-root .jp-tk:is([data-c="Đột xuất"],[data-c="突发"]) .jp-tk-k{background:repeating-linear-gradient(-45deg,#FF9A3D 0 6px,#E07A1C 6px 12px)}
#dl-root .jp-tk-b{padding:9px 12px 10px;min-width:0}
#dl-root .jp-tk-t{display:flex;align-items:baseline;gap:10px}
#dl-root .jp-tk-t b{font:700 14px/1.4 var(--serif);letter-spacing:.04em}
#dl-root .jp-tk-t time{margin-left:auto;flex:none;font:600 11px/1 var(--mono);color:var(--tx3)}
#dl-root .jp-tk-t time[data-k="soon"]{color:var(--warn)}
#dl-root .jp-tk-c{margin-top:3px;color:var(--tx2);font-size:12.5px}
#dl-root .jp-tk-f{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:7px;font-size:11.5px;color:var(--tx3)}
#dl-root .jp-tk-f .g{color:var(--tx)}#dl-root .jp-tk-f .g[data-tier]{color:var(--c1)}#dl-root .jp-tk-f .g:is([data-tier="Thải"],[data-tier="彩"]){display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:700}#dl-root .jp-tk-f .g::before{content:"Thưởng ";color:var(--kc);-webkit-text-fill-color:var(--kc);font-family:var(--mono)}
#dl-root .jp-tk-f .l::before{content:"Phạt ";color:var(--bad);font-family:var(--mono)}
#dl-root .jp-tk:is([data-s="Đã hoàn thành"],[data-s="已完成"],[data-s="Đã thất bại"],[data-s="已失败"]){opacity:.55}
#dl-root .jp-tk:is([data-s="Đã hoàn thành"],[data-s="已完成"]) .jp-tk-t b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}
#dl-root .jp-tk:is([data-s="Đã thất bại"],[data-s="已失败"]) .jp-tk-t b{text-decoration:line-through;text-decoration-color:var(--bad)}
#dl-root .jp-tk-stamp{position:absolute;right:12px;bottom:6px;padding:1px 6px;font:900 13px/1.3 var(--serif);letter-spacing:.15em;border:2px solid;transform:rotate(-8deg);opacity:.9}
#dl-root .jp-tk:is([data-s="Đã hoàn thành"],[data-s="已完成"]) .jp-tk-stamp{color:var(--ok)}
#dl-root .jp-tk:is([data-s="Đã thất bại"],[data-s="已失败"]) .jp-tk-stamp{color:var(--bad)}

#dl-root .jp-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:8px}
#dl-root .jp-rw{position:relative;padding:10px 12px 10px 15px;border:1px solid color-mix(in srgb,var(--c1,#888) 30%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,#888) 13%,transparent),transparent 70%),rgba(0,0,0,.25);overflow:hidden}
#dl-root .jp-rw:is([data-tier="Thải"],[data-tier="彩"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(100deg,rgba(255,107,139,.11),rgba(77,201,255,.10) 42%,rgba(201,123,255,.11) 70%,transparent 88%),rgba(0,0,0,.28)}
#dl-root .jp-rw::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c1,#888);box-shadow:0 0 10px var(--c1,#888)}
#dl-root .jp-rw:is([data-tier="Thải"],[data-tier="彩"])::before{background:linear-gradient(180deg,#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF);box-shadow:0 0 10px rgba(124,232,255,.55)}
#dl-root .jp-rw:is([data-tier="Kim"],[data-tier="金"])::after,#dl-root .jp-rw:is([data-tier="Thải"],[data-tier="彩"])::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,rgba(255,240,190,.16) 50%,transparent 60%);background-size:250% 100%;animation:qyShine 4.4s var(--ease) infinite;pointer-events:none}
#dl-root .jp-rw-h{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap}
#dl-root .jp-rw-h b{font:700 14.5px/1.35 var(--serif);color:#fff;flex:1 1 8em;min-width:0;overflow-wrap:anywhere}
#dl-root .jp-rw-t{flex:none;padding:1px 5px;font:800 10.5px/1.4 var(--mono);color:#0b0c10;background:var(--c1,#888)}
#dl-root :is([data-tier="Thải"],[data-tier="彩"],[data-tier="Kỷ niệm"],[data-tier="纪念"]) .jp-rw-t,#dl-root .jp-rw-t:is([data-tier="Thải"],[data-tier="彩"],[data-tier="Kỷ niệm"],[data-tier="纪念"]){background:var(--rb);color:#0b0c10}
#dl-root .jp-rw-x{margin-left:auto;flex:none;padding:1px 6px;font:700 10.5px/1.4 var(--mono);letter-spacing:.06em;color:var(--s3);border:1px solid color-mix(in srgb,var(--s3) 55%,transparent);text-shadow:0 0 6px var(--s3)}
#dl-root .jp-rw p{margin-top:4px;color:var(--tx2);font-size:12px}
#dl-root .jp-rw-f{display:flex;align-items:center;gap:10px;margin-top:7px;font:600 10.5px/1 var(--mono);color:var(--tx3);letter-spacing:.05em;flex-wrap:wrap}
#dl-root .jp-rw-f .to{color:var(--tx)}#dl-root .jp-rw-f .to::before{content:"→ ";color:var(--c1,#888)}
#dl-root .jp-rw-f .wait{margin-left:auto;display:inline-flex;align-items:center;gap:5px;color:var(--warn)}
#dl-root .jp-rw-f .wait::before{content:"";width:5px;height:5px;background:var(--warn);animation:jpPulse 1.4s ease-in-out infinite}
#dl-root .jp-rw-drop{margin-left:4px;padding:2px 8px;border:1px solid rgba(255,110,120,.42);border-radius:999px;background:rgba(255,90,95,.1);color:#ff9aa2;font:600 10.5px/1.35 var(--mono);cursor:pointer;transition:background .15s,border-color .15s,color .15s}
#dl-root .jp-rw-drop:hover:not([disabled]){background:rgba(255,90,95,.24);border-color:rgba(255,110,120,.78);color:#ffd6da}
#dl-root .jp-rw-drop[disabled]{opacity:.45;cursor:not-allowed}
#dl-root .jp-rw.new{animation:jpDrop .7s var(--snap) both}
#dl-root .jp-log{display:grid;gap:4px;margin-top:10px;padding:0;margin-bottom:0;font-size:12px;color:var(--tx3)}
#dl-root .jp-log li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;list-style:none}
#dl-root .jp-log b{font-weight:500;color:var(--tx2);min-width:0;overflow-wrap:anywhere}#dl-root .jp-log time{margin-left:auto;font-family:var(--mono);white-space:nowrap;flex:none}

#dl-root .jp-toast{position:absolute;left:50%;bottom:14px;z-index:30;max-width:calc(100% - 32px);padding:9px 16px;font:600 13px/1.4 var(--serif);letter-spacing:.04em;color:var(--s2);background:var(--s1);box-shadow:0 0 24px var(--sg);transform:translateX(-50%);animation:jpToast 2.6s var(--ease) both;pointer-events:none}
#dl-root .jp-spark{position:absolute;z-index:25;width:4px;height:4px;background:var(--c,#fff);box-shadow:0 0 6px var(--c,#fff);pointer-events:none}

#dl-root .jp-dk{display:inline-flex;align-items:center;gap:5px;padding:2px 6px;font:700 12px/1 ui-monospace,Consolas,monospace;color:var(--s1);font-variant-numeric:tabular-nums;background:transparent;border:0;cursor:pointer;white-space:nowrap}
#dl-root .jp-dk svg{width:15px;height:15px;flex:none;filter:drop-shadow(0 0 4px var(--sg))}
#dl-root .jp-dk small{font-weight:500;color:var(--dl-ink3,#7a8090)}
#dl-root .jp-dk[data-k="dim"]{color:var(--dl-ink3,#7a8090)}
#dl-root .jp-dk[data-k="hot"] svg{animation:jpPulse 1.6s ease-in-out infinite}
#dl-root .jp-dk .dot{width:6px;height:6px;background:var(--s3);box-shadow:0 0 6px var(--s3)}

[data-dlp-theme] .sx{position:relative;max-width:560px;margin:16px auto;padding:14px 18px 16px;font:14.5px/1.75 var(--dlp-sans,system-ui,sans-serif);color:#E8ECF2;background:var(--s2);border:1px solid color-mix(in srgb,var(--s1) 45%,transparent);isolation:isolate;overflow:hidden;--dlp-on:#E8ECF2;--dlp-on2:#A9B0BF}
[data-dlp-theme] .sx-hd{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:8px}
[data-dlp-theme] .sx-ding{font:900 15px/1 var(--dlp-serif,serif);letter-spacing:.18em;color:var(--s1);white-space:nowrap;flex:none}
[data-dlp-theme] .sx-nm{font:700 13px/1.3 var(--dlp-serif,serif);letter-spacing:.12em;color:#fff;min-width:0;overflow-wrap:anywhere}
[data-dlp-theme] .sx-k{margin-left:auto;padding:4px 8px;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.12em;color:var(--s2);background:var(--s1);white-space:nowrap;flex:none}
[data-dlp-theme] .qt-sx-t{margin:0 0 4px;font:800 15px/1.4 var(--dlp-serif,serif);letter-spacing:.06em;color:#fff}
[data-dlp-theme] .qt-sx:is([data-cat="Cảnh báo"],[data-cat="警告"]) .sx-k{background:#FF7A86!important;color:#1a0508!important}
[data-dlp-theme] .qt-sx:is([data-cat="Nhiệm vụ thất bại"],[data-cat="任务失败"]) .sx-k{background:#6f7689!important;color:#fff!important}
[data-dlp-theme] .sx-line{margin:4px 0 0;min-height:1.5em}
[data-dlp-theme] .sx.in{animation:sxIn .7s var(--gf-t,0s) cubic-bezier(.7,0,.2,1) both}
[data-dlp-theme] .sx[data-sys="sim"]{background:linear-gradient(180deg,rgba(8,40,52,.9),rgba(3,16,22,.94)),var(--s2);border-color:rgba(95,227,240,.55);box-shadow:0 0 24px rgba(95,227,240,.16),inset 0 0 30px rgba(95,227,240,.08)}
[data-dlp-theme] .sx[data-sys="sim"]::before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(95,227,240,.06) 0 1px,transparent 1px 3px)}
[data-dlp-theme] .sx[data-sys="sim"]::after{content:"";position:absolute;left:0;right:0;top:-30%;height:30%;background:linear-gradient(180deg,transparent,rgba(95,227,240,.14),transparent);animation:sxScan 3.2s linear infinite;pointer-events:none}
[data-dlp-theme] .sx[data-sys="sim"] .sx-nm::before{content:"◇ ";color:var(--s1)}
[data-dlp-theme] .sx[data-sys="sim"].in{animation:sxGlitch .6s var(--gf-t,0s) steps(6) both}
[data-dlp-theme] .sx[data-sys="pts"]{padding-left:26px;background:linear-gradient(100deg,rgba(10,36,84,.95),rgba(3,11,28,.96));border-color:rgba(76,155,255,.5);font-family:ui-monospace,Consolas,monospace;font-size:13.5px}
[data-dlp-theme] .sx[data-sys="pts"]::before{content:"";position:absolute;left:9px;top:12px;bottom:12px;width:4px;background:repeating-linear-gradient(180deg,var(--s1) 0 3px,transparent 3px 7px);opacity:.7;animation:sxFlowY 1.2s linear infinite}
[data-dlp-theme] .sx[data-sys="pts"] .sx-ding{font-family:ui-monospace,Consolas,monospace;letter-spacing:.08em}
[data-dlp-theme] .sx[data-sys="hero"]{background:radial-gradient(60% 90% at 85% 0%,rgba(185,148,255,.28),transparent 70%),radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 60%,#fff6,transparent),radial-gradient(1px 1px at 40% 80%,#fff7,transparent),linear-gradient(180deg,#120b26,#07040f);border:1px solid rgba(255,211,107,.45);border-top:2px solid var(--s3)}
[data-dlp-theme] .sx[data-sys="hero"] .sx-ding{color:var(--s3)}
[data-dlp-theme] .sx[data-sys="hero"] .sx-k{background:linear-gradient(90deg,var(--s3),var(--s1))}
[data-dlp-theme] .sx[data-sys="hero"]::after{content:"";position:absolute;right:-40px;top:-40px;width:120px;height:120px;border:1px solid rgba(255,211,107,.25);transform:rotate(45deg);box-shadow:0 0 0 10px rgba(185,148,255,.06),0 0 0 22px rgba(185,148,255,.04);animation:sxTurn 18s linear infinite;z-index:-1}
[data-dlp-theme] .sx[data-sys="sign"]{background:linear-gradient(135deg,rgba(230,181,98,.10),transparent 40%),linear-gradient(180deg,#24160a,#130b04);border:1px solid #8a6328;box-shadow:inset 0 0 0 3px #130b04,inset 0 0 0 4px rgba(230,181,98,.5)}
[data-dlp-theme] .sx[data-sys="sign"] .sx-ding,[data-dlp-theme] .sx[data-sys="sign"] .sx-nm{color:var(--s3)}
[data-dlp-theme] .sx[data-sys="sign"] .sx-k{color:#2a1808;background:linear-gradient(180deg,#F4D28E,#B9852F)}
[data-dlp-theme] .sx[data-sys="sign"]::after{content:"KÝ";position:absolute;right:14px;bottom:10px;z-index:-1;display:grid;place-items:center;width:46px;height:46px;font:900 20px/1 var(--dlp-serif,serif);color:rgba(230,181,98,.22);border:2px solid rgba(230,181,98,.22);transform:rotate(-10deg)}
[data-dlp-theme] .sx[data-sys="sign"].in::after{animation:sxStamp .7s .25s cubic-bezier(.7,0,.2,1) both}
[data-dlp-theme] .sx[data-sys="gacha"]{padding-top:18px;background:linear-gradient(180deg,#1a1222,#0b0810);border-color:rgba(255,179,65,.4)}
[data-dlp-theme] .sx[data-sys="gacha"]::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#FFF066 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#FFAE34 0 83.3%,transparent 0),conic-gradient(from var(--qa,0deg),#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);animation:qyHue 4s linear infinite}
[data-dlp-theme] .sx[data-sys="gacha"]::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,236,190,.12),transparent 65%);transform:translateX(-100%);animation:sxSweep 3.4s cubic-bezier(.2,.7,.2,1) infinite}
[data-dlp-theme] .sx[data-sys="chat"]{background:linear-gradient(180deg,#0c201d,#061210);border-color:rgba(124,245,200,.4);border-left:3px solid var(--s1)}
[data-dlp-theme] .sx[data-sys="chat"] .sx-ding{font-size:13px;letter-spacing:.08em}

@container jp (max-width:560px){
  #dl-root .jp-hd{grid-template-columns:auto minmax(0,1fr);padding:14px 16px 12px}
  #dl-root .jp-hs{grid-column:1/-1;grid-row:auto;justify-content:flex-start;gap:22px;padding-top:6px}
  #dl-root .jp-hs div{text-align:left}
  #dl-root .jp-say{grid-column:1/-1}
  #dl-root .jp-mark{width:44px;height:44px;grid-row:span 1}
  #dl-root .jp-nm b{font-size:19px}
  #dl-root .jp-sec{padding:12px}
  #dl-root .jp-lg{grid-template-columns:1fr}
  #dl-root .jp-st{flex-wrap:wrap;row-gap:5px;white-space:nowrap}
  #dl-root .jp-st em{order:3;flex:1 0 100%;padding-left:24px;font-size:10px;letter-spacing:.06em;white-space:normal}
  #dl-root .jp-tone-row{grid-template-columns:1fr}
}
#dl-root[data-motion="off"] .jp *,#dl-root[data-motion="off"] .jp *::before,#dl-root[data-motion="off"] .jp *::after,#dl-root[data-motion="off"] .jp-dk svg,[data-dlp-motion="off"] .sx,[data-dlp-motion="off"] .sx *,[data-dlp-motion="off"] .sx::before,[data-dlp-motion="off"] .sx::after{animation:none!important;transition:none!important}
#dl-root[data-motion="reduced"] .jp-rw::after,#dl-root[data-motion="reduced"] .jp-say .cur,#dl-root[data-motion="reduced"] .jp-dk[data-k="hot"] svg,[data-dlp-motion="reduced"] .sx::before,[data-dlp-motion="reduced"] .sx::after{animation:none!important}
@media (prefers-reduced-motion:reduce){#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after,#dl-root .jp-dk svg,[data-dlp-theme] .sx,[data-dlp-theme] .sx *,[data-dlp-theme] .sx::before,[data-dlp-theme] .sx::after{animation:none!important;transition:none!important}}
`;
  return {
    GF, INFO, BRIDGE, CSS, TIER, esc, gfOf, mine, dayNo: dayNoText, daysTo, short, year, tierIn,
    motionOf, still, frag, typeIn, roll, burst, toast, disabled, act, syncBar,
    lockBanner, caveat, head, bindToneEditor, tasks, rewardCard, ledger, swap, dockMark,
    parseBlock, systemBlock,
  };
}

// ── Máy chủ mở rộng chính thức (window.DLExt / window.__DL_EXT__ / window.registerDLExt) ──
function createDLExtHost(hostDeps) {
  const {
    hostZ, hostEventOn, hostRegisterMvuSchema, hostWaitGlobalInitialized,
    hostGetVariables, hostReplaceVariables, hostGenerateRaw,
  } = hostDeps;

  const W = (() => {
    try {
      if (typeof window !== 'undefined' && window.parent && window.parent !== window && window.parent.document) return window.parent;
    } catch (_) { /* khác domain */ }
    return typeof window !== 'undefined' ? window : globalThis;
  })();
  const D = W && W.document ? W.document : null;
  const MapCtor = (W && W.Map) || Map;

  const EVENTS = {
    CHAT_CHANGED: 'chat_id_changed', MESSAGE_RECEIVED: 'message_received', MESSAGE_SENT: 'message_sent',
    MESSAGE_SWIPED: 'message_swiped', MESSAGE_EDITED: 'message_edited', MESSAGE_UPDATED: 'message_updated',
    MESSAGE_DELETED: 'message_deleted', GENERATION_STARTED: 'generation_started',
    GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped',
  };
  const OPENING_KEYS = ['Mở đầu DxD', '斗罗开局'];
  const BUILTIN_GF_KEYS = new Set(GFS.map((g) => GF_INFO[g].key));

  function ensureMap(obj, key) {
    const cur = obj && obj[key];
    if (cur && typeof cur.get === 'function' && typeof cur.set === 'function') return cur;
    const m = new MapCtor();
    if (obj) obj[key] = m;
    return m;
  }
  function emit(win, name, detail) {
    if (!win || typeof win.dispatchEvent !== 'function') return;
    try {
      const CEv = win.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
      if (detail !== undefined && typeof CEv === 'function') { win.dispatchEvent(new CEv(name, { detail })); return; }
      const Ev = CEv || win.Event || (typeof Event === 'function' ? Event : null);
      if (typeof Ev === 'function') win.dispatchEvent(new Ev(name));
    } catch (_) { /* trang chính đã đóng */ }
  }
  function registry(key) {
    const m = W && W[key];
    if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
    const created = new MapCtor();
    if (W) W[key] = created;
    return created;
  }
  function sanitizeSvg(raw) {
    const s = typeof raw === 'string' ? raw.trim() : '';
    if (!s) return '';
    return s.replace(/<script[\s\S]*?<\/script>/giu, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/giu, '')
      .replace(/javascript\s*:/giu, '');
  }
  function isFrameDead(sw) {
    if (!sw || sw === W || (typeof window !== 'undefined' && sw === window)) return false;
    try {
      if (sw.closed === true) return true;
      if (sw.frameElement && sw.frameElement.isConnected === false) return true;
    } catch (_) { return true; }
    return false;
  }
  function ctxOf() {
    try { return W && W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; }
  }
  function callGetVars(sw, opt) {
    const fns = [sw && sw.getVariables, hostGetVariables, W && W.getVariables];
    for (const fn of fns) {
      if (typeof fn !== 'function') continue;
      try { return fn(opt); } catch (_) { /* thử tiếp */ }
    }
    return {};
  }
  function openingRecord(sw) {
    try {
      const v = callGetVars(sw, { type: 'chat' });
      for (const k of OPENING_KEYS) {
        if (v && v[k] && typeof v[k] === 'object') return v[k];
      }
      return null;
    } catch (_) { return null; }
  }
  function mvuOf(sw) {
    return (sw && sw.Mvu) || (typeof window !== 'undefined' && window.Mvu) || (W && W.Mvu) || null;
  }
  function latestStatAny(sw) {
    const c = ctxOf(), n = c && Array.isArray(c.chat) ? c.chat.length : 0;
    for (let i = n - 1; i >= 0; i -= 1) {
      try {
        const M = mvuOf(sw);
        const v = M && typeof M.getMvuData === 'function'
          ? M.getMvuData({ type: 'message', message_id: i })
          : callGetVars(sw, { type: 'message', message_id: i });
        if (v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length) return v.stat_data;
      } catch (_) { /* bỏ qua */ }
    }
    return null;
  }
  function latestAiFloor(sw) {
    const c = ctxOf(), list = c && Array.isArray(c.chat) ? c.chat : [];
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const m = list[i];
      if (!m || m.is_user || m.is_system) continue;
      try {
        const M = mvuOf(sw);
        const v = M && typeof M.getMvuData === 'function'
          ? M.getMvuData({ type: 'message', message_id: i })
          : callGetVars(sw, { type: 'message', message_id: i });
        if (v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length) {
          return { floor: i, data: v, stat: v.stat_data };
        }
      } catch (_) { /* bỏ qua */ }
    }
    return null;
  }
  async function writeFloor(sw, floor, data) {
    const M = mvuOf(sw);
    if (M && typeof M.replaceMvuData === 'function') { await M.replaceMvuData(data, { type: 'message', message_id: floor }); return; }
    const rep = (sw && sw.replaceVariables) || hostReplaceVariables || (W && W.replaceVariables);
    if (typeof rep === 'function') { await rep(data, { type: 'message', message_id: floor }); return; }
    throw new Error('Không tìm thấy Mvu.replaceMvuData hoặc replaceVariables');
  }
  async function backgroundGenerate(sw, messages, opts = {}) {
    try {
      const ph = W && W.__DL_PHONE__;
      if (ph && typeof ph.generate === 'function') return await ph.generate(messages, opts);
    } catch (e) { if (e && e.fromPhoneApi) throw e; }
    const gen = (sw && sw.generateRaw) || hostGenerateRaw || (W && W.generateRaw);
    if (typeof gen === 'function') {
      const out = await gen({ ordered_prompts: messages, should_stream: false, ...(opts.max_tokens ? { max_tokens: opts.max_tokens } : {}) });
      return { text: String(out || ''), via: 'tavern' };
    }
    throw new Error('Môi trường hiện tại không có API tạo nền khả dụng (chưa bật Điện Thoại Ma Pháp DxD và không thấy generateRaw)');
  }
  function disabledReason(kit, statHint) {
    if (kit && kit.floor != null) return 'Đang xem bản chụp lịch sử, hãy quay về tầng mới nhất để thao tác';
    try {
      if (W && W.DLStatusBar && W.DLStatusBar.state && W.DLStatusBar.state.floor != null) {
        return 'Đang xem bản chụp lịch sử, hãy quay về tầng mới nhất để thao tác';
      }
    } catch (_) { /* bỏ qua */ }
    if (D && D.body && D.body.dataset && D.body.dataset.generating === 'true') return 'AI đang viết, hãy đợi lượt này xong rồi thao tác';
    if (D && D.documentElement && D.documentElement.hasAttribute && D.documentElement.hasAttribute('data-dlc-ended')) {
      return 'Ván này đã kết thúc, không thể thao tác thêm';
    }
    if (statHint && typeof statHint === 'object') {
      const lEnd = statHint['Nhân vật chính'] && statHint['Nhân vật chính']['Khí vận'] && statHint['Nhân vật chính']['Khí vận']['Kết cục'];
      const cEnd = statHint['Cốt lõi tự sự'] && statHint['Cốt lõi tự sự']['Kết cục'];
      if ((lEnd && lEnd['Đã kết thúc'] === true) || (cEnd && cEnd['Đã kết thúc'] === true)) return 'Ván này đã kết thúc, không thể thao tác thêm';
    }
    return '';
  }
  function syncBar() {
    try { if (W && W.__DL_BAR__ && typeof W.__DL_BAR__.refresh === 'function') W.__DL_BAR__.refresh(0); } catch (_) { /* ignore */ }
  }
  function makeListen(sw, stops, tag) {
    const evOn = (sw && typeof sw.eventOn === 'function') ? sw.eventOn : hostEventOn;
    return function listen(name, fn) {
      if (!name || typeof evOn !== 'function') return;
      try {
        const r = evOn(name, fn);
        stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
      } catch (e) { console.warn(`[${tag}] Lỗi đăng ký lắng nghe ${name}`, e); }
    };
  }
  function registerExtSchema(sw, extRegMvu, buildRoot, tag) {
    const useExtBus = !!(sw && typeof extRegMvu === 'function' && typeof sw.eventOn === 'function');
    const evOn = useExtBus ? sw.eventOn : hostEventOn;
    const regFn = useExtBus ? extRegMvu : hostRegisterMvuSchema;
    if (typeof evOn !== 'function' || typeof regFn !== 'function') return;
    let liveVars = null;
    const rootSchema = buildRoot(() => (liveVars && liveVars.stat_data) || null);
    if (useExtBus) {
      try { sw.registerVariableSchema = undefined; } catch (_) {
        try { Object.defineProperty(sw, 'registerVariableSchema', { value: undefined, configurable: true, writable: true }); } catch (__) { /* ignore */ }
      }
      evOn('mag_variable_initialized', (vars) => { liveVars = vars; });
      evOn('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
      regFn(rootSchema);
      evOn('mag_variable_initialized', () => { liveVars = null; });
      evOn('mag_command_parsed_for_zod', () => { liveVars = null; });
    } else {
      const hostWin = typeof window !== 'undefined' ? window : null;
      const saved = hostWin ? hostWin.registerVariableSchema : undefined;
      try {
        if (hostWin) hostWin.registerVariableSchema = undefined;
        evOn('mag_variable_initialized', (vars) => { liveVars = vars; });
        evOn('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
        regFn(rootSchema);
        evOn('mag_variable_initialized', () => { liveVars = null; });
        evOn('mag_command_parsed_for_zod', () => { liveVars = null; });
      } catch (e) { console.error(`[${tag}] Đăng ký cấu trúc biến thất bại`, e); }
      finally { try { if (hostWin && saved !== undefined) hostWin.registerVariableSchema = saved; } catch (_) { /* ignore */ } }
    }
  }
  function attachAutoUnload(sw, destroy) {
    if (!sw || sw === W || (typeof window !== 'undefined' && sw === window)) return;
    try {
      if (typeof sw.addEventListener === 'function') {
        sw.addEventListener('pagehide', () => destroy(), { once: true });
        sw.addEventListener('unload', () => destroy(), { once: true });
      }
    } catch (_) { /* ignore */ }
  }

  function validateCoreDef(raw) {
    if (!raw || typeof raw !== 'object') return { ok: false, why: 'Định nghĩa Cốt lõi tự sự phải là đối tượng' };
    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    if (!isValidCoreId(id)) return { ok: false, why: `ID Cốt lõi không hợp lệ (dài 1~36 ký tự, không chứa · hay /): ${id}` };
    if (CORES.includes(id)) return { ok: false, why: `Cốt lõi “${id}” trùng tên với 7 cốt lõi gốc` };
    const fullName = String(raw['Tên đầy đủ'] || raw['全名'] || '').trim();
    const quote = String(raw['Dẫn nhập'] || raw['引'] || '').trim();
    const desc = String(raw['Mô tả'] || raw['述'] || '').trim();
    if (!fullName || !quote || !desc) return { ok: false, why: `Cốt lõi “${id}” thiếu Tên đầy đủ / Dẫn nhập / Mô tả` };
    const rawTags = raw['Thẻ'] || raw['签'];
    if (!Array.isArray(rawTags) || rawTags.length < 1 || rawTags.length > 3) {
      return { ok: false, why: `Cốt lõi “${id}” Thẻ phải gồm 1~3 từ ngắn` };
    }
    const tags = rawTags.map((x) => String(x == null ? '' : x).trim()).filter(Boolean);
    if (!tags.length) return { ok: false, why: `Cốt lõi “${id}” Thẻ không được rỗng` };
    const col = raw['Màu'] || raw['色'];
    if (!col || typeof col !== 'object' || !col.k1 || !col.k2 || !col.k3) return { ok: false, why: `Cốt lõi “${id}” Màu phải gồm { k1, k2, k3 }` };
    if (typeof raw.schema !== 'function') return { ok: false, why: `Cốt lõi “${id}” thiếu hàm schema` };
    if (typeof raw.page !== 'function' && (!raw.page || typeof raw.page !== 'object')) {
      return { ok: false, why: `Cốt lõi “${id}” thiếu định nghĩa page` };
    }
    const rawSub = String(raw['Tiêu đề'] || raw['题'] || '').trim();
    const subTitle = rawSub || (fullName.includes('·') ? fullName.split('·').slice(1).join('·').trim() : id);
    const def = {
      ...raw,
      id,
      "Tên đầy đủ": fullName,
      "Tiêu đề": subTitle,
      "Dẫn nhập": quote,
      "Mô tả": desc,
      "Thẻ": tags,
      "Màu": { k1: String(col.k1).trim(), k2: String(col.k2).trim(), k3: String(col.k3).trim() },
      "Hoa văn": sanitizeSvg(raw['Hoa văn'] || raw['纹样']),
      "Xưởng": true,
    };
    return { ok: true, id, def };
  }

  function validateGfDef(raw, existingGfs) {
    if (!raw || typeof raw !== 'object') return { ok: false, why: 'Định nghĩa Bàn tay vàng phải là đối tượng' };
    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    if (!isValidGfId(id)) return { ok: false, why: `ID Bàn tay vàng không hợp lệ (dài 1~40 ký tự, không chứa · hay /): ${id}` };
    if (GFS.includes(id)) return { ok: false, why: `Bàn tay vàng “${id}” trùng tên với 6 hệ thống gốc` };
    const key = typeof raw.key === 'string' ? raw.key.trim() : '';
    if (!GF_KEY_RE.test(key)) return { ok: false, why: `Bàn tay vàng “${id}” key phải khớp /^[a-z0-9-]{2,16}$/` };
    if (BUILTIN_GF_KEYS.has(key)) return { ok: false, why: `Bàn tay vàng “${id}” key “${key}” xung đột với hệ thống gốc` };
    if (existingGfs) {
      for (const [otherId, rec] of existingGfs.entries()) {
        if (otherId !== id && rec && !rec.destroyed && rec.def && rec.def.key === key) {
          return { ok: false, why: `Bàn tay vàng “${id}” key “${key}” xung đột với bản mở rộng “${otherId}”` };
        }
      }
    }
    const plaque = String(raw['Biển'] || raw['匾'] || '').trim();
    const tab = String(raw['Thẻ tab'] || raw['页签'] || '').trim();
    const defName = String(raw['Tên mặc định'] || raw['默认名'] || '').trim();
    const defCall = String(raw['Xưng hô mặc định'] || raw['默认称呼'] || '').trim();
    const motto = String(raw['Lời đề'] || raw['语'] || '').trim();
    const desc = String(raw['Giải thích'] || raw['说明'] || '').trim();
    if (!plaque || !tab || !defName || !defCall || !motto || !desc) {
      return { ok: false, why: `Bàn tay vàng “${id}” thiếu Biển / Thẻ tab / Tên mặc định / Xưng hô mặc định / Lời đề / Giải thích` };
    }
    const sees = raw['Khí vận tri tình'] !== undefined ? raw['Khí vận tri tình'] : raw['气运知情'];
    if (typeof sees !== 'boolean') return { ok: false, why: `Bàn tay vàng “${id}” Khí vận tri tình phải là boolean` };
    const colors = raw['Màu'] || raw['色'];
    if (!Array.isArray(colors) || colors.length < 2 || !colors[0] || !colors[1]) {
      return { ok: false, why: `Bàn tay vàng “${id}” Màu phải là [màu chính, màu nền]` };
    }
    if (typeof raw.schema !== 'function') return { ok: false, why: `Bàn tay vàng “${id}” thiếu hàm schema` };
    if (typeof raw.page !== 'function' && (!raw.page || typeof raw.page !== 'object')) {
      return { ok: false, why: `Bàn tay vàng “${id}” thiếu định nghĩa page` };
    }
    if (raw.phoneApp != null) {
      const pa = raw.phoneApp;
      if (!pa || typeof pa !== 'object' || !pa.id || !pa.name || typeof pa.render !== 'function') {
        return { ok: false, why: `Bàn tay vàng “${id}” phoneApp phải có { id, name, render }` };
      }
    }
    const rawTonePreset = raw['Khẩu vị thiết lập'] !== undefined ? raw['Khẩu vị thiết lập'] : raw['口吻预设'];
    const def = {
      ...raw,
      id,
      key,
      "Biển": plaque,
      "Thẻ tab": tab,
      "Tên mặc định": defName,
      "Xưng hô mặc định": defCall,
      "Lời đề": motto,
      "Giải thích": desc,
      "Khí vận tri tình": sees,
      "Màu": colors.map((x) => String(x).trim()),
      "Khẩu vị thiết lập": Array.isArray(rawTonePreset)
        ? normalizeGfToneList(rawTonePreset, { "Tên mặc định": defName, "Xưng hô mặc định": defCall })
        : (rawTonePreset || 'Hệ thống'),
      "Cánh cửa": sanitizeSvg(raw['Cánh cửa'] || raw['门叶']),
      "Khe cửa": sanitizeSvg(raw['Khe cửa'] || raw['门缝']),
      "Xưởng": true,
    };
    return { ok: true, id, def };
  }

  const extRoot = W.__DL_EXT__ && typeof W.__DL_EXT__ === 'object' ? W.__DL_EXT__ : {};
  extRoot.version = 1;
  ensureMap(extRoot, 'cores');
  ensureMap(extRoot, 'gfs');
  ensureMap(extRoot, 'luck');
  ensureMap(extRoot, 'phoneApps');
  W.__DL_EXT__ = extRoot;

  if (typeof LUCK_LIB !== 'undefined') {
    installLuckRuntime(W, LUCK_LIB, typeof LUCK_NOTES !== 'undefined' ? LUCK_NOTES : {});
  }

  function notifyRegistryChanged(detail) {
    emit(W, 'dl-ext-registry-changed', detail);
    emit(W, 'dl-ext-changed', detail);
    try { if (W.DLOpening && typeof W.DLOpening.refresh === 'function') W.DLOpening.refresh(); } catch (_) { /* ignore */ }
    syncBar();
  }

  function mountCoreInstance(def, opts = {}) {
    const id = def.id;
    const NAME = `DxD Cốt Lõi·${id}`;
    const sw = opts.scriptWin || null;
    const zInst = (sw && sw.z) || hostZ;
    const stops = [];
    const listen = makeListen(sw, stops, NAME);
    const on = (key, fn) => {
      const tev = (sw && sw.tavern_events) || (W && W.tavern_events) || {};
      listen(tev[key] || EVENTS[key], fn);
    };

    const baseCoreKit = coreKit(zInst);
    const K = {
      ...baseCoreKit,
      block: (coreOrShape, maybeShape, maybeFinish) => {
        if (typeof coreOrShape === 'string') {
          const fin = typeof maybeFinish === 'function' ? maybeFinish : (x) => x;
          return baseCoreKit.block(id, maybeShape || {}, fin);
        }
        const fin = typeof maybeShape === 'function' ? maybeShape : (x) => x;
        return baseCoreKit.block(id, coreOrShape || {}, fin);
      },
    };
    const rawCoreSchema = def.schema(zInst, K);
    const coreSchema = zInst.preprocess(
      (v) => (isPlainObj(v) ? v : {}),
      rawCoreSchema,
    ).transform((out) => (isPlainObj(out) ? { ...out, "Cốt lõi": id } : { "Cốt lõi": id }));

    let destroyed = false;
    let mounted = null;
    let timer = 0;
    const lock = D ? createEndingLock(W, id, NAME) : { set() {}, attach() {}, detach() {} };

    registerExtSchema(sw, opts.registerMvuSchema, (live) => {
      const inner = coreRootSchema(zInst, id, coreSchema, live);
      return zInst.any().transform((input) => {
        if (destroyed) {
          let now = null;
          try { now = live(); } catch (_) { now = null; }
          return isPlainObj(now) ? { ...now } : {};
        }
        return inner.parse(input);
      });
    }, NAME);

    function guard(vars, before) {
      if (destroyed) return;
      const after = vars && vars.stat_data;
      if (!after || typeof after !== 'object') return;
      const beforeStat = before && before.stat_data;
      const r = guardCore(id, coreSchema, after, beforeStat);
      if (r) {
        after['Cốt lõi tự sự'] = r.value;
        if (r.note) console.warn(`[${NAME}] ${r.note}`);
      }
      if (typeof def.onUpdated === 'function' && after['Cốt lõi tự sự'] && after['Cốt lõi tự sự']['Cốt lõi'] === id) {
        const keep = JSON.parse(JSON.stringify(after['Cốt lõi tự sự']));
        try {
          const ret = def.onUpdated(after['Cốt lõi tự sự'], after, beforeStat);
          if (isPlainObj(ret)) after['Cốt lõi tự sự'] = { ...ret, "Cốt lõi": id };
          const r2 = coreSchema.safeParse(after['Cốt lõi tự sự']);
          after['Cốt lõi tự sự'] = r2.success ? r2.data : keep;
        } catch (e) {
          after['Cốt lõi tự sự'] = keep;
          console.error(`[${NAME}] Lỗi xử lý cập nhật cốt lõi, giữ nguyên biến số`, e);
        }
      }
    }

    const active = () => !destroyed && chatCore(openingRecord(sw), latestStatAny(sw)) === id;
    const endingOf = (stat) => {
      const c = stat && stat['Cốt lõi tự sự'];
      return c && c['Cốt lõi'] === id && c['Kết cục'] && typeof c['Kết cục'] === 'object' && c['Kết cục']['Đã kết thúc'] === true ? c['Kết cục'] : null;
    };

    function mount() {
      if (!D || mounted || destroyed) return;
      const shared = DLC_SHARED(id, def);
      const spec = (typeof def.page === 'function'
        ? def.page({ W, D, K: shared, shared, CORE: id, INFO: def })
        : def.page) || {};
      const style = D.createElement('style');
      style.id = 'dl-core-style-' + id;
      style.textContent = spec.css || '';
      const old = D.getElementById ? D.getElementById(style.id) : null;
      if (old && typeof old.remove === 'function') old.remove();
      if (D.head && typeof D.head.appendChild === 'function') D.head.appendChild(style);
      const blocks = registry('__DL_PROSE_BLOCKS__');
      const bar = registry('__DL_BAR_EXT__');
      const tags = [];
      for (const [tag, renderer] of Object.entries(spec.blocks || {})) {
        blocks.set(tag, renderer);
        tags.push([tag, renderer]);
      }
      let barSpec = null;
      if (spec.bar && typeof spec.bar === 'object') {
        barSpec = {
          tab: spec.bar.tab || id,
          when: typeof spec.bar.when === 'function' ? spec.bar.when : (st) => !!(st && st['Cốt lõi tự sự'] && normCoreId(st['Cốt lõi tự sự']['Cốt lõi']) === id),
          ...spec.bar,
        };
        if (!barSpec.tab) barSpec.tab = id;
        bar.set('core:' + id, barSpec);
      }
      mounted = { spec, barSpec, tags, style };
      emit(W, 'dl-ext-changed');
    }

    function apply(stat, spec) {
      const sp = spec || (mounted && mounted.spec);
      if (!sp || typeof sp.apply !== 'function') return;
      try { sp.apply(stat, D); } catch (e) { console.error(`[${NAME}] Lỗi cập nhật trạng thái trang`, e); }
    }

    function unmount() {
      if (!mounted) return;
      const { spec, barSpec, tags, style } = mounted;
      mounted = null;
      apply(null, spec);
      try {
        const blocks = W.__DL_PROSE_BLOCKS__;
        const bar = W.__DL_BAR_EXT__;
        for (const [tag, r] of tags) if (blocks && blocks.get(tag) === r) blocks.delete(tag);
        if (bar && barSpec && bar.get('core:' + id) === barSpec) bar.delete('core:' + id);
        if (style && typeof style.remove === 'function') style.remove();
      } catch (_) { /* ignore */ }
      emit(W, 'dl-ext-changed');
    }

    function refreshNow() {
      if (destroyed) return;
      const want = active();
      if (want && !mounted) mount();
      else if (!want && mounted) unmount();
      const stat = mounted ? latestStatAny(sw) : null;
      apply(stat);
      try { lock.set(mounted ? endingOf(stat) : null); } catch (_) { /* ignore */ }
    }

    function refresh(immediate) {
      if (destroyed) return;
      if (immediate || !W || typeof W.setTimeout !== 'function') { refreshNow(); return; }
      if (typeof W.clearTimeout === 'function') W.clearTimeout(timer);
      timer = W.setTimeout(refreshNow, 80);
    }

    function destroy(dOpts = {}) {
      if (destroyed) return;
      destroyed = true;
      if (W && typeof W.clearTimeout === 'function') W.clearTimeout(timer);
      for (const s of stops.splice(0)) { try { s(); } catch (_) { /* ignore */ } }
      try { lock.detach(); } catch (_) { /* ignore */ }
      unmount();
      if (extRoot.cores.get(id) === rec) extRoot.cores.delete(id);
      if (!dOpts.silent) notifyRegistryChanged({ kind: 'core', id });
    }

    for (const k of Object.keys(EVENTS)) {
      if (k === 'GENERATION_STARTED' || k === 'GENERATION_STOPPED') continue;
      on(k, () => refresh(false));
    }
    try {
      if (D && typeof W.addEventListener === 'function') {
        lock.attach(listen, () => !!mounted && !!endingOf(latestStatAny(sw)));
      }
    } catch (_) { /* ignore */ }

    const waitFn = (sw && typeof sw.waitGlobalInitialized === 'function') ? sw.waitGlobalInitialized : hostWaitGlobalInitialized;
    Promise.resolve(typeof waitFn === 'function' ? waitFn('Mvu') : null).then(() => {
      const M = mvuOf(sw);
      if (destroyed || !M || !M.events) return;
      listen(M.events.VARIABLE_UPDATE_ENDED, (vars, before) => { guard(vars, before); refresh(false); });
    }, () => {});

    attachAutoUnload(sw, destroy);

    const rec = {
      type: 'core', id, def, scriptWin: sw,
      get destroyed() { return destroyed; },
      get mounted() { return !!mounted; },
      refresh: () => refresh(true),
      destroy,
    };
    extRoot.cores.set(id, rec);
    refresh(true);
    notifyRegistryChanged({ kind: 'core', id });
    return rec;
  }

  function mountGfInstance(def, opts = {}) {
    const id = def.id;
    const NAME = `DxD Bàn Tay Vàng·${id}`;
    const sw = opts.scriptWin || null;
    const zInst = (sw && sw.z) || hostZ;
    const stops = [];
    const listen = makeListen(sw, stops, NAME);
    const on = (key, fn) => {
      const tev = (sw && sw.tavern_events) || (W && W.tavern_events) || {};
      listen(tev[key] || EVENTS[key], fn);
    };

    const K = gfKit(zInst);
    K.block = (extraShape, finish) => gfBlockSchema(
      zInst, id, extraShape, finish,
      typeof GF_TONES !== 'undefined' ? GF_TONES : null,
      { win: W, "Khí vận tri tình": def['Khí vận tri tình'] },
    );
    const commonSchema = K.pre(
      (v) => (gfIsPlainObj(v) ? v : {}),
      zInst.object(gfCommonShape(zInst, K, id, typeof GF_TONES !== 'undefined' ? GF_TONES : null, { win: W, "Khí vận tri tình": def['Khí vận tri tình'] })),
    );
    const rawExtra = def.schema(zInst, K);
    const extraZod = rawExtra && typeof rawExtra.safeParse === 'function'
      ? K.pre((v) => (gfIsPlainObj(v) ? v : {}), rawExtra)
      : (gfIsPlainObj(rawExtra) ? K.pre((v) => (gfIsPlainObj(v) ? v : {}), zInst.object(rawExtra)) : null);
    const gfSchema = zInst.any().transform((v) => {
      const src = gfIsPlainObj(v) ? v : {};
      const cRes = commonSchema.safeParse(src);
      const cData = cRes.success ? cRes.data : commonSchema.parse({});
      if (!extraZod) return cData;
      const eRes = extraZod.safeParse(src);
      const eData = eRes.success && gfIsPlainObj(eRes.data) ? eRes.data : {};
      return { ...eData, ...cData };
    });

    function syncRemind(stat) {
      if (typeof def.remind !== 'function' || !stat || !gfIsPlainObj(stat['Bàn tay vàng']) || normGfId(stat['Bàn tay vàng']['Loại hình']) !== id) return;
      try {
        const txt = def.remind(stat['Bàn tay vàng'], stat);
        stat['Bàn tay vàng']['Nhắc nhở'] = typeof txt === 'string' ? [...txt.trim()].slice(0, 320).join('') : '';
      } catch (e) { console.warn(`[${NAME}] Lỗi tính nhắc nhở`, e); }
    }

    let destroyed = false;
    let mounted = null;
    let writing = false;
    let timer = 0;

    registerExtSchema(sw, opts.registerMvuSchema, (live) => {
      const inner = gfRootSchema(zInst, id, gfSchema, live);
      return zInst.any().transform((input) => {
        if (destroyed) {
          let now = null;
          try { now = live(); } catch (_) { now = null; }
          return isPlainObj(now) ? { ...now } : {};
        }
        return inner.parse(input);
      });
    }, NAME);

    function guard(vars, before) {
      if (destroyed) return;
      const after = vars && vars.stat_data;
      if (!after || typeof after !== 'object') return;
      const beforeStat = before && before.stat_data;
      const r = guardGf(id, gfSchema, after, beforeStat);
      if (r) {
        after['Bàn tay vàng'] = r.value;
        if (r.note) console.warn(`[${NAME}] ${r.note}`);
      }
      if (after['Bàn tay vàng'] && normGfId(after['Bàn tay vàng']['Loại hình']) === id) {
        const keep = JSON.parse(JSON.stringify(after['Bàn tay vàng']));
        try {
          gfOnUpdatedCommon(id, after, beforeStat);
          if (typeof def.onUpdated === 'function') {
            const ret = def.onUpdated(after['Bàn tay vàng'], after, beforeStat);
            if (gfIsPlainObj(ret)) after['Bàn tay vàng'] = { ...after['Bàn tay vàng'], ...ret, "Loại hình": id };
          }
          syncRemind(after);
          const r2 = gfSchema.safeParse(after['Bàn tay vàng']);
          after['Bàn tay vàng'] = r2.success ? r2.data : keep;
        } catch (e) {
          after['Bàn tay vàng'] = keep;
          console.error(`[${NAME}] Lỗi xử lý cập nhật Bàn tay vàng, giữ nguyên biến số`, e);
        }
      }
    }

    const latestStat = () => {
      const hit = latestAiFloor(sw);
      return hit ? hit.stat : latestStatAny(sw);
    };
    const active = () => !destroyed && chatGf(openingRecord(sw), latestStat()) === id;

    async function act(action, payload, actOpts = {}) {
      if (destroyed) return { ok: false, why: 'Bàn tay vàng mở rộng đã gỡ bỏ' };
      if (!active()) return { ok: false, why: 'Cuộc trò chuyện này không bật Bàn tay vàng này' };
      const hit = latestAiFloor(sw);
      const why = disabledReason(undefined, hit && hit.stat);
      if (why) return { ok: false, why };
      if (writing) return { ok: false, why: 'Thao tác trước vẫn đang ghi, xin chờ một chút' };
      if (!hit || !hit.stat || !hit.stat['Bàn tay vàng'] || normGfId(hit.stat['Bàn tay vàng']['Loại hình']) !== id) {
        return { ok: false, why: 'Không tìm thấy biến số Bàn tay vàng hiện tại ở tầng AI mới nhất' };
      }
      writing = true;
      try {
        const next = JSON.parse(JSON.stringify(hit.data));
        const stat = next.stat_data;
        let res;
        if (action === 'Đổi khẩu vị' || action === '改口吻') {
          res = gfApplyTone(stat['Bàn tay vàng'], id, payload, W);
        } else if (action === 'Bỏ qua chờ nhập sổ' || action === '舍弃待入账') {
          res = gfDiscardPending(stat['Bàn tay vàng'], payload || {});
        } else if (typeof def.act === 'function') {
          const rewardZod = gfRewardSchema(zInst, K);
          const helpers = {
            stat,
            gfData: stat['Bàn tay vàng'],
            getStat: () => stat,
            today: () => (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '',
            updateGf(fnOrPatch) {
              if (typeof fnOrPatch === 'function') {
                const ret = fnOrPatch(stat['Bàn tay vàng'], stat);
                if (gfIsPlainObj(ret)) Object.assign(stat['Bàn tay vàng'], ret, { "Loại hình": id });
              } else if (gfIsPlainObj(fnOrPatch)) {
                Object.assign(stat['Bàn tay vàng'], fnOrPatch, { "Loại hình": id });
              }
              return stat['Bàn tay vàng'];
            },
            addPendingReward(reward) {
              const todayStr = (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
              const part = (stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || null;
              const rawRw = { "Ngày tháng": todayStr, "Trạng thái": 'Chờ nhập sổ', ...(reward || {}) };
              const parsedRw = rewardZod.safeParse(rawRw);
              return gfPushPending(stat['Bàn tay vàng'], parsedRw.success ? parsedRw.data : rawRw, part);
            },
            pickLuckReward(tier, source, rand) {
              const lib = typeof LUCK_LIB !== 'undefined' ? getLuckLib(LUCK_LIB, W) : null;
              const todayStr = (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
              return gfPickLuckReward(lib, stat, tier, source || 'Nhiệm vụ', todayStr, rand || Math.random);
            },
            rollPoolReward(rOpts = {}) {
              const pool = typeof GF_POOL !== 'undefined' ? GF_POOL : [];
              const lib = typeof LUCK_LIB !== 'undefined' ? getLuckLib(LUCK_LIB, W) : null;
              return gfRollPoolReward({ pool, luckLib: lib, stat, gfType: id, ...rOpts });
            },
            backgroundGenerate: (messages, gOpts) => backgroundGenerate(sw, messages, gOpts),
            generate: (messages, gOpts) => backgroundGenerate(sw, messages, gOpts),
            chat: () => { const c = ctxOf(); return c && Array.isArray(c.chat) ? c.chat : []; },
            record: () => openingRecord(sw),
            W, D,
          };
          const rawRes = await def.act(action, payload || {}, helpers);
          if (rawRes && typeof rawRes === 'object' && rawRes.ok === false) return rawRes;
          res = rawRes && typeof rawRes === 'object' ? { ok: true, ...rawRes } : { ok: true };
        } else {
          return { ok: false, why: `Thao tác không được hỗ trợ: ${action}` };
        }
        if (!res || !res.ok) return res || { ok: false, why: 'Thao tác chưa có hiệu lực' };
        syncRemind(stat);
        const parsed = gfSchema.safeParse(stat['Bàn tay vàng']);
        if (!parsed.success) return { ok: false, why: 'Kết quả ghi không vượt qua kiểm định cấu trúc' };
        stat['Bàn tay vàng'] = parsed.data;
        await writeFloor(sw, hit.floor, next);
        if (!actOpts.deferRefresh) syncBar();
        return { ...res, ok: true, stat, floor: hit.floor };
      } catch (e) {
        console.error(`[${NAME}] Thao tác ${action} thất bại`, e);
        return { ok: false, why: `Thao tác thất bại: ${(e && e.message) || e}` };
      } finally {
        writing = false;
      }
    }

    function makeBridge() {
      return {
        act, syncBar,
        disabled: disabledReason,
        tones: typeof GF_TONES !== 'undefined' ? GF_TONES : null,
        openPhone(app, pOpts) {
          try {
            if (W && W.__DL_PHONE__ && typeof W.__DL_PHONE__.openApp === 'function') { W.__DL_PHONE__.openApp(app, pOpts); return true; }
            if (W && W.DLPhone && typeof W.DLPhone.open === 'function') { W.DLPhone.open(); return true; }
          } catch (_) { /* ignore */ }
          return false;
        },
        hasPhoneApi() { return !!(W && W.__DL_PHONE__ && typeof W.__DL_PHONE__.generate === 'function'); },
      };
    }

    function mount() {
      if (mounted || destroyed) return;
      const bridge = makeBridge();
      const shared = DLGF_SHARED(id, def, bridge);
      const spec = (typeof def.page === 'function'
        ? def.page({ W, D, GF: id, INFO: def, BRIDGE: bridge, shared, act, disabledReason, syncBar })
        : def.page) || {};
      let style = null;
      if (D) {
        style = D.createElement('style');
        style.id = 'dl-gf-style-' + id;
        const ownCss = String(spec.css || '');
        style.textContent = ownCss.includes('#dl-root .jp{') ? ownCss : (shared.CSS + '\n' + ownCss);
        const old = D.getElementById ? D.getElementById(style.id) : null;
        if (old && typeof old.remove === 'function') old.remove();
        if (D.head && typeof D.head.appendChild === 'function') D.head.appendChild(style);
      }
      const blocks = registry('__DL_PROSE_BLOCKS__');
      const bar = registry('__DL_BAR_EXT__');
      const tags = [];
      const blockMap = spec.blocks === false
        ? {}
        : { "Hệ thống": shared.systemBlock, ...(spec.blocks || {}) };
      for (const [tag, renderer] of Object.entries(blockMap)) {
        if (!renderer) continue;
        blocks.set(tag, renderer);
        tags.push([tag, renderer]);
      }
      let barSpec = null;
      if (spec.bar && typeof spec.bar === 'object') {
        barSpec = {
          tab: spec.bar.tab || def['Thẻ tab'] || id,
          ...spec.bar,
        };
        bar.set('gf:' + id, barSpec);
      }
      let phoneKey = null;
      if (def.phoneApp && def.phoneApp.id) {
        phoneKey = String(def.phoneApp.id).trim();
        extRoot.phoneApps.set(phoneKey, {
          ...def.phoneApp, id: phoneKey, gf: id, act, disabledReason, latestStat,
        });
      }
      mounted = { spec, barSpec, tags, style, phoneKey };
      emit(W, 'dl-ext-changed');
    }

    function apply(stat, spec) {
      const sp = spec || (mounted && mounted.spec);
      if (sp && typeof sp.apply === 'function') {
        try { sp.apply(stat, D); } catch (e) { console.error(`[${NAME}] Lỗi cập nhật trạng thái trang`, e); }
      }
    }

    function unmount() {
      if (!mounted) return;
      const { spec, barSpec, tags, style, phoneKey } = mounted;
      mounted = null;
      apply(null, spec);
      try {
        const blocks = W && W.__DL_PROSE_BLOCKS__;
        const bar = W && W.__DL_BAR_EXT__;
        for (const [tag, r] of tags) if (blocks && blocks.get(tag) === r) blocks.delete(tag);
        if (bar && barSpec && bar.get('gf:' + id) === barSpec) bar.delete('gf:' + id);
        if (phoneKey && extRoot.phoneApps.get(phoneKey) && extRoot.phoneApps.get(phoneKey).gf === id) {
          extRoot.phoneApps.delete(phoneKey);
        }
        if (style && typeof style.remove === 'function') style.remove();
      } catch (_) { /* ignore */ }
      emit(W, 'dl-ext-changed');
    }

    function refreshNow() {
      if (destroyed) return;
      const want = active();
      if (want && !mounted) mount();
      else if (!want && mounted) unmount();
      const stat = mounted ? latestStat() : null;
      apply(stat);
    }

    function refresh(immediate) {
      if (destroyed) return;
      if (immediate || !W || typeof W.setTimeout !== 'function') { refreshNow(); return; }
      if (typeof W.clearTimeout === 'function') W.clearTimeout(timer);
      timer = W.setTimeout(refreshNow, 80);
    }

    function destroy(dOpts = {}) {
      if (destroyed) return;
      destroyed = true;
      if (W && typeof W.clearTimeout === 'function') W.clearTimeout(timer);
      for (const s of stops.splice(0)) { try { s(); } catch (_) { /* ignore */ } }
      unmount();
      if (extRoot.gfs.get(id) === rec) extRoot.gfs.delete(id);
      if (!dOpts.silent) notifyRegistryChanged({ kind: 'gf', id });
    }

    for (const k of Object.keys(EVENTS)) {
      on(k, () => {
        refresh(false);
        if ((k === 'GENERATION_STARTED' || k === 'GENERATION_STOPPED') && mounted && W && typeof W.setTimeout === 'function') {
          W.setTimeout(() => {
            try {
              const sb = W.DLStatusBar;
              const tabName = (mounted && mounted.barSpec && mounted.barSpec.tab) || def['Thẻ tab'];
              if (sb && sb.state && sb.state.open && sb.state.page === tabName) sb.render();
            } catch (_) { /* ignore */ }
          }, 60);
        }
      });
    }

    const waitFn = (sw && typeof sw.waitGlobalInitialized === 'function') ? sw.waitGlobalInitialized : hostWaitGlobalInitialized;
    Promise.resolve(typeof waitFn === 'function' ? waitFn('Mvu') : null).then(() => {
      const M = mvuOf(sw);
      if (destroyed || !M || !M.events) return;
      listen(M.events.VARIABLE_UPDATE_ENDED, (vars, before) => { guard(vars, before); refresh(false); });
    }, () => {});

    attachAutoUnload(sw, destroy);

    const rec = {
      type: 'gf', id, def, scriptWin: sw, act,
      get destroyed() { return destroyed; },
      get mounted() { return !!mounted; },
      refresh: () => refresh(true),
      destroy,
    };
    extRoot.gfs.set(id, rec);
    refresh(true);
    notifyRegistryChanged({ kind: 'gf', id });
    return rec;
  }

  function mountLuckInstance(rawDef, opts = {}) {
    const builtinNames = typeof LUCK_LIB !== 'undefined' && Array.isArray(LUCK_LIB['Từ khóa'])
      ? new Set(LUCK_LIB['Từ khóa'].map((e) => e['Tên gọi']))
      : new Set();
    const v = validateLuckPack(rawDef, builtinNames);
    if (!v.ok) {
      console.error(`[DLExt] Kiểm định gói Khí vận thất bại: ${v.why}`);
      return { ok: false, why: v.why, errors: v.errors };
    }
    const key = v.pack.key;
    const prev = extRoot.luck.get(key);
    if (prev && typeof prev.destroy === 'function') prev.destroy({ silent: true });
    let destroyed = false;
    const sw = opts.scriptWin || null;
    function destroy(dOpts = {}) {
      if (destroyed) return;
      destroyed = true;
      if (extRoot.luck.get(key) === rec) extRoot.luck.delete(key);
      if (!dOpts.silent) {
        try { if (typeof W.DLLuckRebuild === 'function') W.DLLuckRebuild(); } catch (_) { /* ignore */ }
        notifyRegistryChanged({ kind: 'luck', id: key });
      }
    }
    attachAutoUnload(sw, destroy);
    const rec = {
      ok: true, type: 'luck', id: key, pack: v.pack, scriptWin: sw,
      get destroyed() { return destroyed; },
      destroy,
    };
    extRoot.luck.set(key, rec);
    try { if (typeof W.DLLuckRebuild === 'function') W.DLLuckRebuild(); } catch (_) { /* ignore */ }
    notifyRegistryChanged({ kind: 'luck', id: key });
    return rec;
  }

  function register(typeOrPayload, maybeDef, maybeOpts) {
    let type = typeOrPayload;
    let def = maybeDef;
    let opts = maybeOpts || {};
    if (typeOrPayload && typeof typeOrPayload === 'object') {
      type = typeOrPayload.type;
      def = typeOrPayload.def;
      opts = typeOrPayload;
    }
    if (type === 'core') {
      const v = validateCoreDef(def);
      if (!v.ok) { console.error(`[DLExt] ${v.why}`); return { ok: false, why: v.why }; }
      const prev = extRoot.cores.get(v.id);
      if (prev && typeof prev.destroy === 'function') prev.destroy({ silent: true });
      const rec = mountCoreInstance(v.def, opts);
      return { ok: true, id: v.id, destroy: rec.destroy, instance: rec };
    }
    if (type === 'gf') {
      const v = validateGfDef(def, extRoot.gfs);
      if (!v.ok) { console.error(`[DLExt] ${v.why}`); return { ok: false, why: v.why }; }
      const prev = extRoot.gfs.get(v.id);
      if (prev && typeof prev.destroy === 'function') prev.destroy({ silent: true });
      const rec = mountGfInstance(v.def, opts);
      return { ok: true, id: v.id, destroy: rec.destroy, act: rec.act, instance: rec };
    }
    if (type === 'luck') return mountLuckInstance(def, opts);
    return { ok: false, why: `Loại mở rộng không xác định: ${type}` };
  }

  function unregister(typeOrId, maybeId) {
    if (maybeId !== undefined) {
      const map = typeOrId === 'core' ? extRoot.cores : typeOrId === 'gf' ? extRoot.gfs : typeOrId === 'luck' ? extRoot.luck : null;
      const rec = map && map.get(maybeId);
      if (rec && typeof rec.destroy === 'function') { rec.destroy(); return true; }
      return false;
    }
    let hit = false;
    for (const m of [extRoot.cores, extRoot.gfs, extRoot.luck]) {
      const rec = m.get(typeOrId);
      if (rec && typeof rec.destroy === 'function') { rec.destroy(); hit = true; }
    }
    return hit;
  }

  function prune() {
    let removed = 0;
    for (const m of [extRoot.cores, extRoot.gfs, extRoot.luck]) {
      for (const [, rec] of [...m.entries()]) {
        if (rec && !rec.destroyed && isFrameDead(rec.scriptWin)) {
          rec.destroy({ silent: true });
          removed += 1;
        }
      }
    }
    if (removed > 0) {
      try { if (typeof W.DLLuckRebuild === 'function') W.DLLuckRebuild(); } catch (_) { /* ignore */ }
      notifyRegistryChanged();
    }
    return removed;
  }

  if (W.__DL_EXT_HOST_CLEANUP__ && typeof W.__DL_EXT_HOST_CLEANUP__ === 'function') {
    try { W.__DL_EXT_HOST_CLEANUP__(); } catch (_) { /* ignore */ }
  }
  const onWorkshopChanged = () => {
    prune();
    try { if (typeof W.DLLuckRebuild === 'function') W.DLLuckRebuild(); } catch (_) { /* ignore */ }
    for (const rec of extRoot.cores.values()) if (rec && !rec.destroyed) rec.refresh();
    for (const rec of extRoot.gfs.values()) if (rec && !rec.destroyed) rec.refresh();
  };
  try { if (W && typeof W.addEventListener === 'function') W.addEventListener('dl-workshop-changed', onWorkshopChanged); } catch (_) { /* ignore */ }
  W.__DL_EXT_HOST_CLEANUP__ = () => {
    try { if (W && typeof W.removeEventListener === 'function') W.removeEventListener('dl-workshop-changed', onWorkshopChanged); } catch (_) { /* ignore */ }
  };

  const api = {
    version: 1,
    register,
    registerCore: (def, opts) => register('core', def, opts),
    registerGf: (def, opts) => register('gf', def, opts),
    registerLuck: (def, opts) => register('luck', def, opts),
    unregister,
    prune,
  };
  W.DLExt = api;
  W.registerDLExt = api.register;

  const prevQueue = Array.isArray(W.__DL_EXT_QUEUE__) ? W.__DL_EXT_QUEUE__.splice(0) : [];
  const liveQueue = [];
  liveQueue.push = function pushExt(...items) {
    for (const item of items) {
      try { register(item); } catch (e) { console.error('[DLExt] Đăng ký mở rộng trong hàng đợi thất bại', e); }
    }
    return 0;
  };
  W.__DL_EXT_QUEUE__ = liveQueue;
  for (const item of prevQueue) {
    try { register(item); } catch (e) { console.error('[DLExt] Đăng ký mở rộng chờ trước thất bại', e); }
  }

  return api;
}

return () => createDLExtHost({
  hostZ: z,
  hostEventOn: typeof eventOn === 'function' ? eventOn : null,
  hostRegisterMvuSchema: registerMvuSchema,
  hostWaitGlobalInitialized: typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized : null,
  hostGetVariables: typeof getVariables === 'function' ? getVariables : null,
  hostReplaceVariables: typeof replaceVariables === 'function' ? replaceVariables : null,
  hostGenerateRaw: typeof generateRaw === 'function' ? generateRaw : null,
});
})();

/* Biến số DxD · Điểm vào script ZOD (build['py ghép dòng import'], Dùng chung/quy tắc.js, mục lục màn, zod/cấu trúc.js vào trước đoạn này)
 * Môi trường chạy: Script trợ lý tửu quán (tải theo kiểu module). z dùng zod 4 toàn cục có sẵn của trợ lý tửu quán, không kéo thêm zod ngoài.
 */
const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* fallback */ } return window; })();
const EXT_REPAIR_KEY = 'dl-ext-repair';
const Schema = buildSchema(z);

function extRepairEnabled() {
  try {
    if (W && W.localStorage && W.localStorage.getItem(EXT_REPAIR_KEY) === '0') return false;
  } catch (_) { /* ignore */ }
  return true;
}

function currentFloorSig() {
  try {
    const c = W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? W.SillyTavern.getContext() : null;
    const chat = c && Array.isArray(c.chat) ? c.chat : null;
    if (!chat || !chat.length) return null;
    const cid = String(c.chatId || c.chat_id || '');
    for (let i = chat.length - 1; i >= 0; i -= 1) {
      const m = chat[i];
      if (!m || m.is_user || m.is_system) continue;
      const sw = m.swipe_id != null ? m.swipe_id : 0;
      return `${cid}#${i}#${sw}`;
    }
  } catch (_) { /* ignore */ }
  return null;
}

function latestFloorHasStat() {
  try {
    const c = W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? W.SillyTavern.getContext() : null;
    const chat = c && Array.isArray(c.chat) ? c.chat : null;
    if (!chat || !chat.length) return false;
    for (let i = chat.length - 1; i >= 0; i -= 1) {
      const m = chat[i];
      if (!m || m.is_user || m.is_system) continue;
      const v = typeof getVariables === 'function' ? getVariables({ type: 'message', message_id: i }) : null;
      return !!(v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length);
    }
  } catch (_) { /* ignore */ }
  return false;
}

let settledFloorKey = null;
let pendingAiTurn = false;
let batchExtRepair = false;

function syncInitialSettledFloor() {
  pendingAiTurn = false;
  settledFloorKey = latestFloorHasStat() ? currentFloorSig() : null;
}

function isSameFloorExternalRepair() {
  if (!extRepairEnabled() || pendingAiTurn || !settledFloorKey) return false;
  const sig = currentFloorSig();
  return !!sig && sig === settledFloorKey;
}

// Chuyển cảnh xuyên phần, dọn sạch bảng chuyển màn và kiểm soát Khí vận đều phải đối chiếu dữ liệu trước và sau cập nhật, nên đặt trong sự kiện kết thúc cập nhật MVU

function takeBattleVerdict() {
  try {
    const W = window.parent && window.parent !== window ? window.parent : window;
    const v = W.__DL_BATTLE_VERDICT__;
    if (v && typeof v.at === 'number' && Date.now() - v.at < 600000) {
      delete W.__DL_BATTLE_VERDICT__;
      return v.verdict || null;
    }
  } catch (_) {}
  return null;
}
function refreshDerived(stat, opts) {
  const keep = SBC_NOTES.slice();
  const stampedVerdict = stat && stat['Chiến đấu'] && stat['Chiến đấu']['Phán quyết'] ? JSON.parse(JSON.stringify(stat['Chiến đấu']['Phán quyết'])) : null;
  const prevLock = DL_PARSE_CTX.lockAct;
  const prevSkip = DL_PARSE_CTX.skipGodGuard;
  let fresh;
  try {
    DL_PARSE_CTX.lockAct = !!(opts && opts.lockAct);
    DL_PARSE_CTX.skipGodGuard = !!(opts && opts.skipGodGuard);
    fresh = Schema.parse(JSON.parse(JSON.stringify(stat)));
  } finally {
    DL_PARSE_CTX.lockAct = prevLock;
    DL_PARSE_CTX.skipGodGuard = prevSkip;
  }
  if (stampedVerdict && fresh['Chiến đấu']) fresh['Chiến đấu']['Phán quyết'] = stampedVerdict;
  Object.assign(stat, fresh);
  SBC_NOTES.length = 0;
  for (const n of keep) SBC_NOTES.push(n);
}
function takeHeirPass() {
  try {
    const W = window.parent && window.parent !== window ? window.parent : window;
    const t = W.__DL_SB_HEIR_PASS__;
    if (t && typeof t.at === 'number' && Date.now() - t.at < 20000) { delete W.__DL_SB_HEIR_PASS__; return true; }
  } catch (_) {}
  return false;
}

async function watchCrossPart() {
  await waitGlobalInitialized('Mvu');
  const tev = (window.tavern_events || W.tavern_events || {});
  eventOn(tev.MESSAGE_RECEIVED || 'message_received', () => { pendingAiTurn = true; });
  eventOn(tev.MESSAGE_SWIPED || 'message_swiped', () => { pendingAiTurn = true; });
  eventOn(tev.CHAT_CHANGED || 'chat_id_changed', () => { W.setTimeout(syncInitialSettledFloor, 0); });
  syncInitialSettledFloor();

  eventOn(Mvu.events.VARIABLE_UPDATE_ENDED, (variables, before) => {
    const extRepair = batchExtRepair || isSameFloorExternalRepair();
    batchExtRepair = false;
    const prev = before && before.stat_data, next = variables && variables.stat_data;
    const heir = takeHeirPass();
    try {
      const mlog = guardOffSceneMind(prev, next, { externalRepair: extRepair });
      if (mlog) console.info('[DxD ZOD] Tiếng lòng nhân vật vắng mặt đã giữ nguyên giá trị cũ', mlog);
    } catch (e) {
      console.error('[DxD ZOD] Bảo vệ Tiếng lòng nhân vật vắng mặt thất bại', e);
    }
    try {
      if (reconcileActTransition(prev, next)) console.info('[DxD ZOD] Đã dọn sạch bảng màn mới sau chuyển màn', next['Chỉ dẫn nguyên tác']['Màn']);
      const log = crossPart(prev, next);
      if (log) console.info('[DxD ZOD] Chuyển cảnh xuyên phần', log);
    } catch (e) {
      console.error('[DxD ZOD] Xử lý hậu cập nhật thất bại, biến số giữ nguyên như AI viết', e);
    }
    try {
      const ageRes = advanceAges(prev, next, { heir });
      if (ageRes.refresh) refreshDerived(next, { skipGodGuard: extRepair });
      if (ageRes.aged.length || ageRes.refresh) console.info(`[DxD ZOD] Tự động cộng +${ageRes.delta} năm`, ageRes.aged);
    } catch (e) {
      console.error('[DxD ZOD] Tự động tăng tuổi thất bại, giữ nguyên như AI viết', e);
    }
    try {
      const log = guardLuck(prev, next);
      if (log) console.warn('[DxD ZOD] Kiểm soát Khí vận', log);
    } catch (e) {
      console.error('[DxD ZOD] Kiểm soát Khí vận thất bại, Khí vận giữ nguyên như AI viết', e);
    }
    try {
      const r = settleTraining(prev, next, { externalRepair: extRepair });
      if (r.refresh) refreshDerived(next, { skipGodGuard: extRepair });
      if (r.log.length) console.info('[DxD ZOD] Kết toán Tu Hành Bạ', r.log);
    } catch (e) {
      console.error('[DxD ZOD] Kết toán Tu Hành Bạ thất bại, giữ nguyên như AI viết', e);
    }
    try {
      const verdict = takeBattleVerdict();
      if (verdict && next) {
        settleBattleDice(prev, next, verdict);
        refreshDerived(next, { skipGodGuard: extRepair });
      }
    } catch (e) {
      console.error('[DxD ZOD] Ghi sổ xúc xắc đối kháng thất bại, giữ nguyên biến số', e);
    }
    try {
      const log = guardSect(prev, next, Math.random, { heir, externalRepair: extRepair });
      if (log && log.log.length) console.info('[DxD ZOD] Kiểm soát Quyến thuộc Huyết mạch', log.log);
      if ((extRepair || (log && log.bloodChanged)) && next) {
        const savedTips = Array.isArray(next['Nhắc nhở kịch bản']) ? next['Nhắc nhở kịch bản'].slice() : null;
        refreshDerived(next, { skipGodGuard: extRepair });
        if (savedTips) next['Nhắc nhở kịch bản'] = savedTips;
      }
    } catch (e) {
      console.error('[DxD ZOD] Kiểm soát Quyến thuộc Huyết mạch thất bại, giữ nguyên như AI viết', e);
    }
    pendingAiTurn = false;
    const sig = currentFloorSig();
    if (sig) settledFloorKey = sig;
  });
}

$(() => {
  if (typeof installDLExt === 'function') {
    try { installDLExt(); } catch (e) { console.error('[DxD ZOD] Gắn máy chủ mở rộng thất bại', e); }
  }
  try {
    W.__DL_REFRESH_DERIVED__ = (stat) => { if (stat && typeof stat === 'object') refreshDerived(stat, { skipGodGuard: extRepairEnabled() }); };
    W.__DL_ACT_INDEX__ = ACT_INDEX;
  } catch (_) { /* ignore */ }
  const rawRegVarSchema = typeof window !== 'undefined' && typeof window.registerVariableSchema === 'function'
    ? window.registerVariableSchema
    : (typeof registerVariableSchema === 'function' ? registerVariableSchema : null);
  const ExternalSchema = buildExternalSchema(z, Schema, {
    getExtSchemas: () => (W && W.__DL_EXT_SCHEMAS__) || null,
    isExternalRepair: () => extRepairEnabled(),
  });
  let extSchemaReg = false;
  if (rawRegVarSchema) {
    const wrappedReg = (_sc, opts) => {
      extSchemaReg = true;
      return rawRegVarSchema(z.object({ stat_data: ExternalSchema }), opts || { type: 'message' });
    };
    try { window.registerVariableSchema = wrappedReg; } catch (_) {
      try { Object.defineProperty(window, 'registerVariableSchema', { value: wrappedReg, configurable: true, writable: true }); } catch (__) { /* ignore */ }
    }
  }
  eventOn('mag_command_parsed_for_zod', () => {
    DL_PARSE_CTX.lockAct = true;
    batchExtRepair = isSameFloorExternalRepair();
    DL_PARSE_CTX.skipGodGuard = true;
  });
  registerMvuSchema(Schema);
  eventOn('mag_command_parsed_for_zod', () => {
    DL_PARSE_CTX.lockAct = false;
    DL_PARSE_CTX.skipGodGuard = false;
  });
  eventOn('mag_command_parsed_ended_for_zod', (variables) => {
    DL_PARSE_CTX.lockAct = false;
    const ext = batchExtRepair;
    DL_PARSE_CTX.skipGodGuard = false;
    const stat = variables && variables.stat_data;
    if (!stat || typeof stat !== 'object' || !stat['Thời không'] || !stat['Nhân vật chính']) return;
    try {
      if (stat['Chỉ dẫn nguyên tác'] && typeof stat['Chỉ dẫn nguyên tác'] === 'object') {
        W.__DL_SETTLED_GUIDE__ = { guide: JSON.parse(JSON.stringify(stat['Chỉ dẫn nguyên tác'])), at: Date.now() };
      }
    } catch (_) { /* ignore */ }
    try { refreshDerived(stat, { lockAct: false, skipGodGuard: ext }); } catch (e) { console.warn('[DxD ZOD] Kết toán chuyển màn cuối lô thất bại', e); }
  });
  if (rawRegVarSchema && !extSchemaReg) {
    try { rawRegVarSchema(z.object({ stat_data: ExternalSchema }), { type: 'message' }); } catch (_) { /* ignore */ }
  }
  watchCrossPart();
});
// DXD-VN-REMOTE-END

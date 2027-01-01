// DXD-VN-REMOTE avatars.js 2.5.2
const DL_AVATAR_MANIFEST = {"Độ dài cạnh":192,"Nhân vật":{"Ikuse Tobio":[{"Mã số":"Ikuse Tobio·Thường ngày","Biến thể":"Thường ngày"}],"Lavinia Reni":[{"Mã số":"Lavinia Reni·Thường ngày","Biến thể":"Thường ngày"}],"Toujou Sae":[{"Mã số":"Toujou Sae·Thường ngày","Biến thể":"Thường ngày"}],"Minagawa Natsume":[{"Mã số":"Minagawa Natsume·Thường ngày","Biến thể":"Thường ngày"}],"Samejima Kouki":[{"Mã số":"Samejima Kouki·Thường ngày","Biến thể":"Thường ngày"}],"Nanataki Shiguko":[{"Mã số":"Nanataki Shiguko·Thường ngày","Biến thể":"Thường ngày"}],"Himejima Suzaku":[{"Mã số":"Himejima Suzaku·Thường ngày","Biến thể":"Thường ngày"}],"Vali Lucifer":[{"Mã số":"Vali Lucifer·Thường ngày","Biến thể":"Thường ngày"}],"Azazel":[{"Mã số":"Azazel·Thường ngày","Biến thể":"Thường ngày"}],"Baraqiel":[{"Mã số":"Baraqiel·Thường ngày","Biến thể":"Thường ngày"}],"Rias Gremory":[{"Mã số":"Rias Gremory·Thường ngày","Biến thể":"Thường ngày"}],"Himejima Akeno":[{"Mã số":"Himejima Akeno·Thường ngày","Biến thể":"Thường ngày"}],"Hyoudou Issei":[{"Mã số":"Hyoudou Issei·Thường ngày","Biến thể":"Thường ngày"}],"Asia Argento":[{"Mã số":"Asia Argento·Thường ngày","Biến thể":"Thường ngày"}],"Toujou Koneko":[{"Mã số":"Toujou Koneko·Thường ngày","Biến thể":"Thường ngày"}],"Kiba Yuuto":[{"Mã số":"Kiba Yuuto·Thường ngày","Biến thể":"Thường ngày"}],"Xenovia Quarta":[{"Mã số":"Xenovia Quarta·Thường ngày","Biến thể":"Thường ngày"}],"Shidou Irina":[{"Mã số":"Shidou Irina·Thường ngày","Biến thể":"Thường ngày"}],"Gasper Vladi":[{"Mã số":"Gasper Vladi·Thường ngày","Biến thể":"Thường ngày"}],"Rossweisse":[{"Mã số":"Rossweisse·Thường ngày","Biến thể":"Thường ngày"}],"Ravel Phenex":[{"Mã số":"Ravel Phenex·Thường ngày","Biến thể":"Thường ngày"}],"Ophis":[{"Mã số":"Ophis·Thường ngày","Biến thể":"Thường ngày"}],"Sona Sitri":[{"Mã số":"Sona Sitri·Thường ngày","Biến thể":"Thường ngày"}],"Shinra Tsubaki":[{"Mã số":"Shinra Tsubaki·Thường ngày","Biến thể":"Thường ngày"}],"Grayfia Lucifuge":[{"Mã số":"Grayfia Lucifuge·Thường ngày","Biến thể":"Thường ngày"}],"Serafall Leviathan":[{"Mã số":"Serafall Leviathan·Thường ngày","Biến thể":"Thường ngày"}],"Sirzechs Gremory":[{"Mã số":"Sirzechs Gremory·Thường ngày","Biến thể":"Thường ngày"}],"Ajuka Beelzebub":[{"Mã số":"Ajuka Beelzebub·Thường ngày","Biến thể":"Thường ngày"}],"Kuroka":[{"Mã số":"Kuroka·Thường ngày","Biến thể":"Thường ngày"}],"Yasaka":[{"Mã số":"Yasaka·Thường ngày","Biến thể":"Thường ngày"}],"Kunou":[{"Mã số":"Kunou·Thường ngày","Biến thể":"Thường ngày"}],"Sairaorg Bael":[{"Mã số":"Sairaorg Bael·Thường ngày","Biến thể":"Thường ngày"}],"Michael":[{"Mã số":"Michael·Thường ngày","Biến thể":"Thường ngày"}],"Gabriel":[{"Mã số":"Gabriel·Thường ngày","Biến thể":"Thường ngày"}],"Riser Phenex":[{"Mã số":"Riser Phenex·Thường ngày","Biến thể":"Thường ngày"}],"Saji Genshirou":[{"Mã số":"Saji Genshirou·Thường ngày","Biến thể":"Thường ngày"}],"Raynare":[{"Mã số":"Raynare·Thường ngày","Biến thể":"Thường ngày"}],"Kokabiel":[{"Mã số":"Kokabiel·Thường ngày","Biến thể":"Thường ngày"}],"Odin":[{"Mã số":"Odin·Thường ngày","Biến thể":"Thường ngày"}],"Loki":[{"Mã số":"Loki·Thường ngày","Biến thể":"Thường ngày"}],"Tào Tháo":[{"Mã số":"Tào Tháo·Thường ngày","Biến thể":"Thường ngày"}],"Le Fay Pendragon":[{"Mã số":"Le Fay Pendragon·Thường ngày","Biến thể":"Thường ngày"}],"Arthur Pendragon":[{"Mã số":"Arthur Pendragon·Thường ngày","Biến thể":"Thường ngày"}],"Valerie Tepes":[{"Mã số":"Valerie Tepes·Thường ngày","Biến thể":"Thường ngày"}],"Elmenhilde Karnstein":[{"Mã số":"Elmenhilde Karnstein·Thường ngày","Biến thể":"Thường ngày"}],"Seekvaira Agares":[{"Mã số":"Seekvaira Agares·Thường ngày","Biến thể":"Thường ngày"}],"Dulio Gesualdo":[{"Mã số":"Dulio Gesualdo·Thường ngày","Biến thể":"Thường ngày"}],"Diehauser Belial":[{"Mã số":"Diehauser Belial·Thường ngày","Biến thể":"Thường ngày"}],"Rizevim Livan Lucifer":[{"Mã số":"Rizevim Livan Lucifer·Thường ngày","Biến thể":"Thường ngày"}],"Crom Cruach":[{"Mã số":"Crom Cruach·Thường ngày","Biến thể":"Thường ngày"}],"Lilith":[{"Mã số":"Lilith·Thường ngày","Biến thể":"Thường ngày"}],"Ingvild Leviathan":[{"Mã số":"Ingvild Leviathan·Thường ngày","Biến thể":"Thường ngày"}],"Vasco Strada":[{"Mã số":"Vasco Strada·Thường ngày","Biến thể":"Thường ngày"}],"Shiva":[{"Mã số":"Shiva·Thường ngày","Biến thể":"Thường ngày"}],"Đế Thích Thiên":[{"Mã số":"Đế Thích Thiên·Thường ngày","Biến thể":"Thường ngày"}],"Nyx":[{"Mã số":"Nyx·Thường ngày","Biến thể":"Thường ngày"}],"Hades":[{"Mã số":"Hades·Thường ngày","Biến thể":"Thường ngày"}]}};
const DL_AVATAR_DATA = {};
// Thư viện ảnh đại diện DxD: nhận diện người (họ tên đầy đủ, biệt danh, tên trùng từ) và chọn ảnh (biến thể ảnh đại diện). Thanh trạng thái và nội dung chính dùng chung bộ quy tắc này.
// Khi build sẽ đóng gói cùng WebP tích hợp vào script "Ảnh đại diện DxD"; trang bản mẫu dùng trực tiếp <script src> để gọi nó, ảnh đi theo đường dẫn tương đối.
// Bảng đối chiếu lấy từ Bản mẫu/Bảng biệt danh.md (đã được người dùng xác nhận), khi sửa bảng thì sửa cả hai bên cùng lúc.
// eslint-disable-next-line no-unused-vars
function dlExprKit() {
  'use strict';
  const MOODS = ['Thường', 'Vui', 'Giận', 'Ngượng', 'Khóc', 'Đắc ý', 'Bực', 'Chiến đấu', 'Kinh ngạc', 'Dịu dàng', 'Lạnh lùng', 'Sợ', 'Nghiêm túc', 'Bối rối'];
  const CANON_LOWER = new Map(MOODS.map((m) => [m.toLowerCase(), m]));
  const ALIAS = {};
  const groups = {
    'Thường': 'thông dụng|mặc định|thường ngày|bình thường|thông thường|bình thản|通用|默认|常态|普通|日常|正常',
    'Vui': 'vui vẻ|cười|mỉm cười|cười lớn|cười khẽ|hạnh phúc|hớn hở|phấn khởi|tươi cười|vui sướng|hân hoan|开心|微笑|笑|大笑|喜悦|愉悦|高兴|欣喜|欢喜|轻笑|灿烂|畅快|笑意',
    'Giận': 'tức giận|phẫn nộ|nổi giận|giận dữ|cáu|tức|bực tức|quát|trừng mắt|thịnh nộ|nổi nóng|生气|愤怒|怒|暴怒|恼怒|恼火|动怒|怒火|震怒|斥责|怒视|愤慨',
    'Ngượng': 'ngượng ngùng|đỏ mặt|xấu hổ|thẹn|thẹn thùng|e thẹn|bẽn lẽn|ngại ngùng|lúng túng|害羞|脸红|羞涩|羞怯|羞赧|窘迫|娇羞|羞怒|绯红|扭捏|慌乱',
    'Khóc': 'khóc lóc|buồn|đau buồn|rơi lệ|nghẹn ngào|tủi thân|đau lòng|thương tâm|sụt sùi|nức nở|rưng rưng|哭泣|悲伤|难过|落泪|流泪|哽咽|委屈|伤心|悲痛|哀伤|泪目|啜泣',
    'Đắc ý': 'kiêu ngạo|tự hào|kiêu kỳ|tự tin|cười gian|nhướng mày|trêu chọc|giảo hoạt|khoe khoang|tinh quái|得意|骄傲|自豪|傲娇|自信|坏笑|挑眉|戏谑|调侃|狡黠|轻佻|炫耀',
    'Bực': 'bực bội|chán ghét|khó chịu|phiền|bất lực|bĩu môi|hờn|bất mãn|ghen|cạn lời|dỗi|不爽|嫌弃|郁闷|烦躁|无奈|撇嘴|怨念|气鼓鼓|不满|厌烦|无语|吃醋',
    'Chiến đấu': 'chiến ý|sát khí|sát ý|quyết tuyệt|sẵn sàng chiến đấu|cảnh giác|hung ác|liều mạng|lạnh sát|战斗|战意|肃杀|杀意|决绝|备战|凌厉|戒备|警惕|狠厉|拼命|怒喝',
    'Kinh ngạc': 'ngạc nhiên|sửng sốt|kinh hãi|sững sờ|ngẩn người|bất ngờ|giật mình|kinh ngạc tột độ|惊讶|震惊|错愕|惊愕|吃惊|呆住|愣住|意外|惊奇|惊骇',
    'Dịu dàng': 'nhu hòa|cưng chiều|quan tâm|ấm áp|an ủi|ôn hòa|trìu mến|dịu|温柔|柔和|宠溺|关切|温情|暖意|安慰|温和|柔情',
    'Lạnh lùng': 'băng lãnh|lạnh nhạt|vô cảm|thờ ơ|xa cách|cao lãnh|lạnh băng|lãnh đạm|冷漠|冰冷|冷淡|面无表情|淡漠|疏离|高冷|平静|漠然|冷酷',
    'Sợ': 'sợ hãi|hoảng sợ|căng thẳng|e sợ|nhút nhát|run rẩy|hoảng hốt|kiêng dè|khiếp sợ|害怕|恐惧|惊恐|紧张|畏惧|胆怯|颤抖|慌张|忌惮',
    'Nghiêm túc': 'chăm chú|nghiêm trọng|trầm ngâm|nặng nề|trang trọng|bình tĩnh|đoan trang|nghiêm khắc|nghiêm|严肃|认真|凝重|沉重|郑重|庄重|沉思|冷静|端庄|严厉',
    'Bối rối': 'nghi hoặc|khó hiểu|mơ hồ|tò mò|suy tư|hoài nghi|ngơ ngác|困惑|疑惑|不解|迷茫|好奇|思索|诧异',
  };
  for (const [to, list] of Object.entries(groups)) {
    for (const w of list.split('|')) {
      const k = w.trim().toLowerCase();
      if (k && !CANON_LOWER.has(k)) ALIAS[k] = to;
    }
  }
  const str = (v) => (v == null ? '' : String(v).trim());
  const low = (v) => str(v).toLowerCase();
  const canonMood = (w) => {
    const lw = low(w);
    return CANON_LOWER.get(lw) || ALIAS[lw] || str(w);
  };
  const norm = (m) => str(m).replace(/^(?:biểu\s*cảm|cảm\s*xúc|expr|mood|表情|情绪|差分)\s*[:：\-_/·•\s]?\s*/iu, '').replace(/\s+/gu, ' ').trim();
  const known = (w) => {
    const lw = low(w);
    return !!(lw && (CANON_LOWER.has(lw) || ALIAS[lw]));
  };
  function noSeq(raw) {
    const m = /^(.+?)(?:[#\-_·•\s]?(\d{1,2}))$/u.exec(raw);
    return m && m[1].trim() ? m[1].trim() : raw;
  }
  function label(raw) {
    const s = norm(raw);
    if (!s) return { outfit: '', mood: '' };
    const parts = s.split(/[·•/_:：]+/u).map((x) => x.trim()).filter(Boolean);
    if (parts.length >= 2) return { outfit: parts.slice(0, -1).join('·'), mood: noSeq(parts[parts.length - 1]) };
    return { outfit: '', mood: noSeq(parts[0] || s) };
  }
  function hash(s) {
    let h = 2166136261;
    for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function pick(cands, raw, o) {
    const ask = label(raw), opt = o || {};
    if (!cands.length || !(ask.mood || ask.outfit)) return null;
    let outfit = ask.outfit, mood = ask.mood, outfitOnly = false;
    if (!outfit && mood && !known(mood) && cands.some((x) => low(x.outfit) === low(mood) || (!x.outfit && low(x.mood) === low(mood) && !known(mood)))) {
      outfit = mood; outfitOnly = true;
    }
    const want = outfit || str(opt.active);
    const wantLow = low(want);
    const salt = `${want}\u0000${mood}\u0000${str(opt.salt)}`;
    const best = (list) => {
      if (!list.length) return null;
      const top = Math.max(...list.map((x) => x.pri || 0)), tied = list.filter((x) => (x.pri || 0) === top);
      return tied[hash(salt) % tied.length];
    };
    const inPool = (pool, m) => {
      if (!pool.length || !m) return null;
      const lm = low(m), cm = low(canonMood(m));
      const exact = pool.filter((x) => low(x.mood) === lm || low(canonMood(x.mood)) === cm);
      if (exact.length) return [best(exact), 'exact'];
      const a = ALIAS[lm];
      if (a && low(a) !== lm) {
        const hit = pool.filter((x) => low(x.mood) === low(a) || low(canonMood(x.mood)) === low(a));
        if (hit.length) return [best(hit), 'alias'];
      }
      if (lm.length >= 2) {
        const fz = pool.filter((x) => {
          const lx = low(x.mood);
          return lx && lx.length >= 2 && (lm.includes(lx) || lx.includes(lm));
        });
        if (fz.length) return [best(fz), 'fuzzy'];
      }
      return null;
    };
    const done = (r, by, dress) => (r ? { key: r.key, src: r.src, outfit: dress, mood: r.mood, by } : null);
    const fallbacks = (extra) => [extra, 'thường', 'thông dụng', 'mặc định', '通用', '默认', '常态'].filter(Boolean).map((x) => x.toLowerCase());
    if (want) {
      const pool = cands.filter((x) => low(x.outfit) === wantLow || (!x.outfit && low(x.mood) === wantLow));
      if (pool.length) {
        if (!outfitOnly) { const r = inPool(pool, mood); if (r) return done(r[0], r[1], want); }
        if (outfit) {
          for (const fb of fallbacks(want)) {
            const hit = pool.filter((x) => low(x.mood) === fb);
            if (hit.length) return done(best(hit), 'outfit', want);
          }
          return done(best(pool), 'outfit', want);
        }
      }
    }
    const plain = cands.filter((x) => !x.outfit);
    const r1 = inPool(plain, mood) || inPool(cands, mood);
    if (r1) return done(r1[0], r1[1], r1[0].outfit || '');
    if (want) {
      const pool = cands.filter((x) => low(x.outfit) === wantLow);
      for (const fb of fallbacks()) {
        const hit = pool.filter((x) => low(x.mood) === fb);
        if (hit.length) return done(best(hit), 'outfit', want);
      }
    }
    for (const fb of fallbacks()) {
      const hit = plain.filter((x) => low(x.mood) === fb);
      if (hit.length) return done(best(hit), 'fallback', '');
    }
    return null;
  }
  const SRC_OK = (s) => (/^\/user\/images\/[^?#]+\.(?:webp|png|jpe?g|gif|avif)$/iu.test(s) && !s.includes('..')) || /^https:\/\/[^\s"'<>]+$/iu.test(s);
  function rows(index) {
    const rawList = index && typeof index === 'object' ? (Array.isArray(index['Ảnh']) ? index['Ảnh'] : (Array.isArray(index['图']) ? index['图'] : [])) : [];
    const seen = new Set(), out = [];
    for (const r of rawList) {
      if (!r || typeof r !== 'object') continue;
      let src = str(r.src);
      if (src.startsWith('user/images/')) src = '/' + src;
      const id = str(r['Mã số'] ?? r['编号'] ?? r.id);
      const name = str(r['Họ tên'] ?? r['全名'] ?? r.name);
      const mood = norm(r['Biểu cảm'] ?? r['表情'] ?? r.mood);
      const outfit = norm(r['Trang phục'] ?? r['装扮'] ?? r.outfit);
      const part = str(r['Phần'] ?? r['部'] ?? r.part);
      const oldId = str(r['Mã cũ'] ?? r['旧编号'] ?? '');
      if (!id || seen.has(id) || !name || !SRC_OK(src)) continue;
      seen.add(id);
      out.push({ 'Mã số': id, 'Họ tên': name, 'Trang phục': outfit, 'Biểu cảm': mood || 'Thường', src, 'Phần': part, 'Mã cũ': oldId });
    }
    return out;
  }
  const FORMAT_MAP = { '自动': 'Tự động', '开': 'Bật', '关': 'Tắt', 'Tự động': 'Tự động', 'Bật': 'Bật', 'Tắt': 'Tắt' };
  const FORMATS = ['Tự động', 'Bật', 'Tắt'];
  const format = (index) => {
    const raw = index && typeof index === 'object' ? (index['Định dạng'] ?? index['格式']) : '';
    return FORMAT_MAP[raw] || 'Tự động';
  };
  const DATA_IMG = /^data:image\/(?:webp|png|jpe?g|gif|avif);base64,[a-z0-9+/=\s]+$/iu;
  function fromLegacy(records, meta) {
    const m = meta && typeof meta === 'object' ? meta : {};
    const over = m.labelOverrides && typeof m.labelOverrides === 'object' ? m.labelOverrides : {};
    const hidden = m.hiddenKeys && typeof m.hiddenKeys === 'object' ? m.hiddenKeys : {};
    const items = [], seen = new Set();
    let skipped = 0, bad = 0;
    for (const r of Array.isArray(records) ? records : []) {
      const id = r && typeof r === 'object' ? str(r.id) : '', name = id ? str(r.name) : '', key = 'local:' + id;
      if (!id || !name || seen.has(id)) { bad += 1; continue; }
      seen.add(id);
      if (hidden[key]) { skipped += 1; continue; }
      let src = str(r.src);
      if (src.startsWith('user/images/')) src = '/' + src;
      const data = DATA_IMG.test(src);
      if (!data && !SRC_OK(src)) { bad += 1; continue; }
      const l = label(Object.prototype.hasOwnProperty.call(over, key) ? over[key] : r.label);
      items.push({ 'Mã cũ': id, 'Họ tên': name, 'Trang phục': l.outfit, 'Biểu cảm': l.mood || 'Thường', src, data, at: Number(r.createdAt) || 0 });
    }
    items.sort((a, b) => a.at - b.at);
    return { items, skipped, bad };
  }
  return { MOODS, ALIAS, norm, known, label, pick, rows, format, FORMATS, fromLegacy, srcOk: SRC_OK };
}

function createAvatarLibrary(manifest, srcOf, exprIndex, opt) {
  'use strict';

  // [Biệt danh, Họ tên đầy đủ, Chỉ có hiệu lực ở phần nào (không giới hạn ghi null)]
  // [Biệt danh, Họ tên đầy đủ, Chỉ có hiệu lực ở phần nào (không giới hạn ghi null)]
  const BASE_ALIASES = [["Tobio","Ikuse Tobio",null],["Nhẫn Cẩu","Ikuse Tobio",null],["Slash Dog","Ikuse Tobio",null],["Lavinia","Lavinia Reni",null],["Công chúa Băng giá Vĩnh cửu","Lavinia Reni",null],["Sae","Toujou Sae",null],["Natsume","Minagawa Natsume",null],["Samejima","Samejima Kouki",null],["Kouki","Samejima Kouki",null],["Shiguko","Nanataki Shiguko",null],["Suzaku","Himejima Suzaku",null],["Vali","Vali Lucifer",null],["Bạch Long Hoàng","Vali Lucifer",null],["Tổng đốc Azazel","Azazel",null],["Phó tổng đốc Baraqiel","Baraqiel",null],["Rias","Rias Gremory",null],["Công chúa tóc đỏ","Rias Gremory",null],["Akeno","Himejima Akeno",null],["Hội trưởng","Rias Gremory",null],["Công chúa tóc đỏ hủy diệt","Rias Gremory",null],["Công chúa công tắc","Rias Gremory",null],["Issei","Hyoudou Issei",null],["Xích Long Đế","Hyoudou Issei",null],["Nhũ Long Đế","Hyoudou Issei",null],["Ise","Hyoudou Issei",null],["Phó hội trưởng","Himejima Akeno",null],["Vu nữ Lôi Quang","Himejima Akeno",null],["Asia","Asia Argento",null],["Thánh nữ","Asia Argento",null],["Koneko","Toujou Koneko",null],["Shirone","Toujou Koneko",null],["Kiba","Kiba Yuuto",null],["Isaiah","Kiba Yuuto",null],["Hoàng tử học viện","Kiba Yuuto",null],["Xenovia","Xenovia Quarta",null],["Thánh kiếm sứ Durandal","Xenovia Quarta",null],["Irina","Shidou Irina",null],["Át chủ bài Michael","Shidou Irina",null],["Gasper","Gasper Vladi",null],["Gya-suke","Gasper Vladi",null],["Rossweisse-san","Rossweisse",null],["Nữ Võ Thần Bắc Âu","Rossweisse",null],["Ravel","Ravel Phenex",null],["Tiểu thư nhà Phenex","Ravel Phenex",null],["Vô Hạn Long Thần","Ophis",null],["Ouroboros","Ophis",null],["Sona","Sona Sitri",null],["Souna Shitori","Sona Sitri",null],["Hội trưởng Hội học sinh","Sona Sitri",null],["Tsubaki","Shinra Tsubaki",null],["Phó hội trưởng Hội học sinh","Shinra Tsubaki",null],["Grayfia","Grayfia Lucifuge",null],["Nữ hoàng Tóc Bạc","Grayfia Lucifuge",null],["Serafall","Serafall Leviathan",null],["Ma pháp thiếu nữ Levi-tan","Serafall Leviathan",null],["Sirzechs Lucifer","Sirzechs Gremory",null],["Ma Vương Hồng Phát","Sirzechs Gremory",null],["Ajuka","Ajuka Beelzebub",null],["Ma Vương Beelzebub","Ajuka Beelzebub",null],["Thầy Azazel","Azazel",null],["Hắc Miêu Kuroka","Kuroka",null],["Nữ hoàng yêu quái Kyoto","Yasaka",null],["Công chúa Kunou","Kunou",null],["Sairaorg","Sairaorg Bael",null],["Sư Tử Vương","Sairaorg Bael",null],["Đại thiên thần Michael","Michael",null],["Mỹ nữ đệ nhất Thiên Giới","Gabriel",null],["Riser","Riser Phenex",null],["Bất tử điểu Riser","Riser Phenex",null],["Saji","Saji Genshirou",null],["Amano Yuuma","Raynare",null],["Thập Dực Kokabiel","Kokabiel",null],["Long Thần Tối Cao Odin","Odin",null],["Tà thần Loki","Loki",null],["Tào quân","Tào Tháo",null],["Hoàng Hôn Thánh Thương","Tào Tháo",null],["Le Fay","Le Fay Pendragon",null],["Arthur","Arthur Pendragon",null],["Valerie","Valerie Tepes",null],["Thánh Chén Valerie","Valerie Tepes",null],["Elmenhilde","Elmenhilde Karnstein",null],["Seekvaira","Seekvaira Agares",null],["Dulio","Dulio Gesualdo",null],["Joker Thiên Giới","Dulio Gesualdo",null],["Hoàng đế Rating Game","Diehauser Belial",null],["Rizevim","Rizevim Livan Lucifer",null],["Tân Nguyệt Ám Hắc Long","Crom Cruach",null],["Tiểu Ophis Lilith","Lilith",null],["Ingvild","Ingvild Leviathan",null],["Nữ hoàng Ca Vịnh Biển Xanh","Ingvild Leviathan",null],["Băng Cơ","Lavinia Reni",null],["Bạo lực Hồng y","Vasco Strada",null],["Hủy Diệt Thần Shiva","Shiva",null],["Indra","Đế Thích Thiên",null],["Dạ Thần Nyx","Nyx",null],["Minh Vương Hades","Hades",null],["Kiba Yuuto","Kiba Yuuko",null],["Vali Lucifer","Valiria Lucifer",null],["Sairaorg Bael","Saira Bael",null],["Hyoudou Issei","Hyoudou Issei (Xích Long Cơ)",null],["Ikuse Tobio","Ikuse Tobiko",null],["Sirzechs Gremory","Sirzechs Gremory (Nữ Ma Vương)",null],["Azazel","Azazel (Nữ Tổng Đốc)",null],["Saji Genshirou","Saji Genshiko",null],["Tào Tháo","Tào Mạnh Đức (Nữ Đế Hoàng Hôn)",null]];

  // Đọc thêm các rule Nữ Hóa đang bật trực tiếp từ Bộ điều khiển Nữ Hóa (nếu có)
  function getDynamicGenderbendAliases() {
    try {
      const topW = (window.parent && window.parent !== window) ? window.parent : window;
      const rules = topW.__DL_GENDERBEND_ACTIVE_RULES__ || JSON.parse(topW.localStorage?.getItem('__DL_GENDERBEND_ACTIVE_RULES_V7__') || '[]');
      const dyn = [];
      for (const r of Array.isArray(rules) ? rules : []) {
        if (!r?.is_genderbend) continue;
        const canonTarget = (r.male_name || '').split('/')[0].trim();
        const fName = (r.female_name || '').replace(/\(.*?\)/g, '').trim();
        if (canonTarget && fName && canonTarget !== fName && !BASE_ALIASES.some(([a]) => a === fName)) dyn.push([fName, canonTarget, null]);
        for (const [src, dst] of r.replacements || []) {
          if (src && dst && dst.length <= 20 && !dst.includes('｜')) {
            const hit = BASE_ALIASES.find(([a]) => a === src);
            if (hit) dyn.push([dst, hit[1], null]);
          }
        }
      }
      return dyn;
    } catch (_) { return []; }
  }
  const ALIASES = [...getDynamicGenderbendAliases(), ...BASE_ALIASES];

  // Tên trùng từ: vừa là tên người vừa là từ thông dụng, trong lời kể không tự động nhận diện, chỉ nhận diện khi viết thành {Tên}
  const AMBIGUOUS = new Set(['Hội Trưởng', 'Phó Hội Trưởng', 'Ma Vương', 'Long Vương']);
  // Các tên gọi khác nhau của cùng một người, mỗi tên có ảnh riêng; ở đây chỉ dùng để giữ màu tên nhất quán
  const SAME = {"Issei":"Hyoudou Issei","Rias":"Rias Gremory","Akeno":"Himejima Akeno","Koneko":"Toujou Koneko","Shirone":"Toujou Koneko","Kiba":"Kiba Yuuto","Asia":"Asia Argento","Xenovia":"Xenovia Quarta","Irina":"Shidou Irina","Gasper":"Gasper Vladi","Sona":"Sona Sitri","Souna":"Sona Sitri","Vali":"Vali Lucifer","Sirzechs Lucifer":"Sirzechs Gremory","Ophis Chân Thân":"Ophis","Lilith Ophis":"Ophis"};
  // Mặc định tự động cho biến thể ảnh đại diện: trả về tên biến thể; trả về rỗng thì dùng tấm đầu tiên trong danh sách
  const young = (c, small, big, lateParts) => (typeof c.age === 'number' ? (c.age < 16 ? small : big) : lateParts.includes(c.part) ? big : small);
  const AUTO = {};

  const people = {};
  const genderbendPool = new Map();
  for (const [name, list] of Object.entries((manifest && manifest['Nhân vật']) || {})) {
    people[name] = list.map((v) => ({ key: v['Mã số'], label: v['Biến thể'] || '' }));
  }
  // Ưu tiên ảnh nữ hóa (từ Workshop) cho tên nam gốc khi rule Nữ Hóa tương ứng đang bật
  try {
    const topW = (window.parent && window.parent !== window) ? window.parent : window;
    const activeGbRules = topW.__DL_GENDERBEND_ACTIVE_RULES__ || JSON.parse(topW.localStorage?.getItem('__DL_GENDERBEND_ACTIVE_RULES_V7__') || '[]');
    const isFemaleVar = (v) => /nữ|chuyển giới|thiếu nữ|thánh nữ|váy|hầu gái/iu.test(String(v.label || ''));
    for (const r of Array.isArray(activeGbRules) ? activeGbRules : []) {
      if (!r || !r.is_genderbend) continue;
      const mName = String(r.male_name || '').split('/')[0].replace(/\(.*?\)/g, '').trim();
      const fName = String(r.female_name || '').replace(/\(.*?\)/g, '').trim();
      if (!mName || !fName) continue;
      if (mName === fName) {
        const cur = people[mName];
        if (!cur || cur.length < 2) continue;
        const fem = cur.filter((v) => isFemaleVar(v));
        const ws = cur.filter((v) => !isFemaleVar(v) && String(v.key || '').startsWith('ws:'));
        const rest = cur.filter((v) => !isFemaleVar(v) && !String(v.key || '').startsWith('ws:'));
        const preferred = [...fem, ...ws];
        if (preferred.length) {
          people[mName] = [...preferred, ...rest];
          genderbendPool.set(mName, new Set(preferred.map((v) => v.key)));
        }
      } else {
        const fList = people[fName] || (fName === 'Valia Lucifer' ? people['Valia Lucifer'] : null);
        if (!fList || !fList.length) continue;
        const mList = people[mName] || [];
        const seenKeys = new Set(fList.map((v) => v.key));
        const preferred = fList.map((v) => ({ key: v.key, label: v.label || fName }));
        people[mName] = [...preferred, ...mList.filter((v) => !seenKeys.has(v.key))];
        genderbendPool.set(mName, new Set(preferred.map((v) => v.key)));
      }
    }
  } catch (_) {}
  // Lọc bỏ bí danh nếu tên đó đã có bộ ảnh đại diện độc lập (ví dụ gói nữ hóa từ Workshop: Sirzechs (Nữ), Saira Bael, Gasper (Nữ), Ravel Phenex, Azazel (Nữ)...)
  const ACTIVE_ALIASES = ALIASES.filter(([a]) => !people[a]);
  const aliasHit = (name, part) => ACTIVE_ALIASES.find(([a, , only]) => a === name && (!only || only === part));
  const rawAliasHit = (name, part) => ALIASES.find(([a, , only]) => a === name && (!only || only === part));

  // Tên này chỉ ai trong thư viện ảnh đại diện; không nhận ra thì trả về null
  function canon(name, part) {
    const n = String(name == null ? '' : name).trim();
    if (!n) return null;
    if (people[n]) return n;
    const hit = aliasHit(n, part);
    if (!hit) return null;
    const target = hit[1];
    if (people[target]) return target;
    const hop = aliasHit(target, part)?.[1];
    return hop && people[hop] ? hop : null;
  }
  // "Cùng một người" dùng để tính màu tên: biệt danh, tên khác của cùng một người đều quy về một tên; tên mà thư viện ảnh đại diện không biết thì trả về nguyên dạng
  function identity(name, part) {
    const n = String(name == null ? '' : name).trim();
    const hit = rawAliasHit(n, part);
    const c = hit ? hit[1] : n;
    return SAME[c] || c;
  }
  const ambiguous = (name) => AMBIGUOUS.has(String(name == null ? '' : name).trim());
  // Tên có thể tự động nhận diện trong lời kể (họ tên đầy đủ cộng thêm biệt danh có hiệu lực ở phần này, bỏ đi tên trùng từ)
  function names(part) {
    const out = new Set(Object.keys(people));
    for (const [a, , only] of ALIASES) if (!only || only === part) out.add(a);
    for (const n of AMBIGUOUS) out.delete(n);
    return [...out];
  }
  // Các cách gọi khác chỉ cùng một người với tên này (dùng khi tra biến: nội dung chính viết họ tên đầy đủ, trong biến có thể ghi biệt danh, và ngược lại)
  function alsoKnownAs(name, part) {
    const id = identity(name, part);
    const out = new Set([id]);
    for (const [k, v] of Object.entries(SAME)) if (v === id) out.add(k);
    for (const [a, target, only] of ALIASES) if ((!only || only === part) && (SAME[target] || target) === id) { out.add(a); out.add(target); }
    out.delete(String(name).trim());
    return [...out];
  }
  function variants(name, part) {
    const c = canon(name, part);
    return c && Array.isArray(people[c]) ? people[c].map((v) => ({ key: v.key, label: v.label, src: srcOf(v.key) })) : [];
  }
  // ───────── Tự động đổi biến thể ảnh theo ngữ cảnh MVU (Tầng 1 + Tầng 2) ─────────
  let _statCache = null;
  let _statCacheAt = 0;
  function readLatestStat() {
    const now = Date.now();
    if (now - _statCacheAt < 250) return _statCache;
    _statCacheAt = now;
    try {
      const topW = (window.parent && window.parent !== window) ? window.parent : window;
      const getVar = typeof getVariables === 'function' ? getVariables : topW.TavernHelper && topW.TavernHelper.getVariables;
      const getLast = typeof getLastMessageId === 'function' ? getLastMessageId : topW.TavernHelper && topW.TavernHelper.getLastMessageId;
      if (getVar && getLast) {
        const top = getLast();
        for (let i = top; i >= 0 && i >= top - 12; i -= 1) {
          const v = getVar({ type: 'message', message_id: i });
          if (v && v.stat_data && typeof v.stat_data === 'object' && v.stat_data['Thời không']) {
            return (_statCache = v.stat_data);
          }
        }
      }
      const ctxST = topW.SillyTavern && topW.SillyTavern.getContext && topW.SillyTavern.getContext();
      const ch = ctxST && Array.isArray(ctxST.chat) ? ctxST.chat : null;
      if (ch) {
        for (let i = ch.length - 1; i >= 0 && i >= ch.length - 13; i -= 1) {
          const m = ch[i];
          const sw = m && (m.swipe_id || 0);
          const sd = m && m.variables && m.variables[sw] && m.variables[sw].stat_data;
          if (sd && typeof sd === 'object' && sd['Thời không']) return (_statCache = sd);
        }
      }
    } catch (_) {}
    return (_statCache = null);
  }
  function findPersonInStat(stat, name, part) {
    if (!stat || typeof stat !== 'object') return null;
    const key = String(name == null ? '' : name).trim();
    if (!key) return null;
    const tries = [key, ...alsoKnownAs(key, part)];
    const hero = stat['Nhân vật chính'];
    const npcs = stat['Nhân vật'];
    for (const n of tries) {
      if (hero && (hero['Họ tên'] === n || hero['Tên'] === n)) return hero;
      if (npcs && npcs[n]) return npcs[n];
    }
    return null;
  }
  function matchContextVariant(list, cName, person, stat, c0) {
    if (!list || list.length < 2) return null;
    // Nếu đang bật Nữ Hóa cho nhân vật này, chỉ tự động chọn trong nhóm ảnh Nữ/Workshop (không tự nhảy về ảnh nam gốc)
    const gbSet = genderbendPool.get(cName);
    const pool = gbSet ? list.filter((v) => gbSet.has(v.key)) : list;
    if (!pool.length) return null;
    if (pool.length === 1) return pool[0];

    const findBy = (re) => pool.find((v) => re.test(String(v.label || ''))) || null;
    const appearance = String((person && person['Ngoại hình']) || '');
    const role = String((person && person['Thân phận']) || '');
    const faction = String((person && person['Thế lực']) || '');
    const action = String((person && person['Hành động']) || '');
    const mood = String((person && person['Cảm xúc']) || '');
    const arc = String((stat && stat['Thời không'] && stat['Thời không']['Thiên hiện tại']) || '');
    const fighting = !!(stat && stat['Chiến đấu'] && stat['Chiến đấu']['Đang giao chiến']);
    const age = typeof c0.age === 'number' ? c0.age : (person && typeof person['Tuổi'] === 'number' ? person['Tuổi'] : null);

    // 1. Ưu tiên cao nhất: Trang phục / trạng thái cụ thể (trong Ngoại hình, Hành động, Cảm xúc)
    const outfitText = (appearance + ' ' + action + ' ' + mood).toLowerCase();
    const OUTFIT_RULES = [
      [/đồ ngủ|áo ngủ|váy ngủ|pijama|ngủ say/u, /đồ ngủ|睡衣/iu],
      [/đồ bơi|áo tắm|bikini|bơi lội|suối nước nóng|tắm suối/u, /đồ bơi|泳装/iu],
      [/váy cưới|hôn lễ|tân nương|hỷ phục|đám cưới/u, /váy cưới|婚纱/iu],
      [/sườn xám|kỳ bào/u, /sườn xám|旗袍/iu],
      [/hầu gái|nữ bộc/u, /hầu gái|女仆/iu],
      [/lễ phục|dạ hội|yến tiệc|váy dạ hội|trang phục dự tiệc/u, /lễ phục|礼服/iu],
      [/hắc hóa|nhập ma|tà dị năng giả|cuồng bạo|mất lý trí/u, /hắc hóa|黑化/iu],
      [/chiến phục|chiến giáp|khải giáp Cấm Thủ|áo giáp/u, /chiến phục|战斗服/iu],
      [/đồng phục nội viện|áo đỏ nội viện/u, /đồng phục nội viện|内院校服/iu],
      [/đồng phục ngoại viện/u, /đồng phục ngoại viện|外院校服/iu],
      [/đồng phục/u, /đồng phục|校服/iu],
      [/thường phục|áo vải|đồ thường|trang phục thường ngày/u, /thường phục|便装|常服/iu],
    ];
    for (const [textRe, labelRe] of OUTFIT_RULES) {
      if (textRe.test(outfitText)) {
        // Riêng trường hợp "đồng phục" chung mà nhân vật đang giả nam trang thì ưu tiên "Đồng phục nữ cải nam trang"
        if (labelRe.source.includes('校服') && !labelRe.source.includes('内院') && !labelRe.source.includes('外院') && /giả nam|cải nam/u.test(role + ' ' + appearance)) {
          const disguise = findBy(/cải nam|giả nam|女扮男装/iu);
          if (disguise) return disguise;
        }
        const hit = findBy(labelRe);
        if (hit) return hit;
      }
    }
    if (fighting) {
      const battleHit = findBy(/chiến phục|战斗服/iu);
      if (battleHit) return battleHit;
    }

    // 2. Thần vị / Thành Thần
    const godPath = person && person['Thần đồ'];
    const godName = String((godPath && godPath['Thần vị'] && (godPath['Thần vị']['Thần danh'] || godPath['Thần vị'])) || (person && person['Thần giai']) || (c0.part === 'DxD Sau' ? role + ' ' + ((person && person['Danh hiệu']) || '') : '')).toLowerCase();
    if (godName) {
      const GOD_RULES = [
        [/cảm xúc|tình tự/u, /cảm xúc|情绪之神/iu],
        [/hồng liên ma vương|tu la/u, /hồng liên ma vương|thần vương|海神|神王/iu],
        [/hỏa thần|phượng hoàng/u, /hỏa thần|火神/iu],
        [/thiên sứ/u, /thiên sứ|天使神/iu],
        [/la sát/u, /la sát|罗刹神/iu],
        [/long thần/u, /long thần|龙神/iu],
        [/thần vương|thần cấp|chân thần|siêu thần/u, /thần vương|神王/iu],
      ];
      for (const [gRe, lRe] of GOD_RULES) {
        if (gRe.test(godName)) { const hit = findBy(lRe); if (hit) return hit; }
      }
    }
    if (c0.part === 'DxD Sau' && AUTO[cName]) {
      const want = AUTO[cName](c0);
      const hit = want ? pool.find((v) => v.label === want) : null;
      if (hit) return hit;
    }

    // 3. Giai đoạn / Thân phận / Thế lực (Nhập học Học viện Kuoh vs Chưa nhập học)
    const stageText = (role + ' ' + faction + ' ' + arc).toLowerCase();
    const isDisguisedMale = /giả nam|cải nam/u.test(role + ' ' + appearance);
    if (/nội viện/u.test(stageText)) {
      const hit = findBy(/đồng phục nội viện|内院校服/iu);
      if (hit) return hit;
    }
    if (/học viện kuoh|học viện|học viên|tân sinh|ngoại viện|lớps*d/u.test(stageText)) {
      if (isDisguisedMale) {
        const hit = findBy(/cải nam|giả nam|女扮男装/iu);
        if (hit) return hit;
      }
      const hit = findBy(/đồng phục ngoại viện|外院校服/iu) || findBy(/đồng phục|校服/iu);
      if (hit) return hit;
    } else if (person) {
      // Chưa vào học viện (VD: mới rời phủ, ở Lãnh Địa Long Vương Tannin...): ưu tiên Thường phục / Mặc định / Thiếu nữ / Thiếu niên, tránh lấy nhầm Đồng phục
      const hit = findBy(/thường phục|便装|常服/iu)
        || findBy(/^mặc định$|^默认$/iu)
        || (age != null && age < 15 ? findBy(/ấu niên|thiếu niên|thiếu nữ|幼年|少年|少女/iu) : null)
        || pool.find((v) => !/đồng phục|校服|lễ phục|váy cưới|đồ bơi|đồ ngủ|hầu gái|hắc hóa|thần/iu.test(String(v.label || '')));
      if (hit) return hit;
    }

    // 4. Độ tuổi
    if (age != null) {
      if (age < 12) { const hit = findBy(/ấu niên|幼年/iu); if (hit) return hit; }
      else if (age < 16) { const hit = findBy(/thiếu niên|thiếu nữ|少年|少女/iu); if (hit) return hit; }
      else { const hit = findBy(/thanh niên|trưởng thành|青年|成年/iu); if (hit) return hit; }
    }

    return null;
  }
  // ── Hết phần tự động đổi biến thể ──

  // Chọn một tấm ảnh. ctx: { part phần hiện tại, age tuổi, choice mã số biến thể người chơi chọn }
  function pick(name, ctx) {
    const c0 = ctx || {};
    const c = canon(name, c0.part);
    if (!c) return null;
    const list = people[c];
    if (!Array.isArray(list) || !list.length) return null;
    const chosen = c0.choice ? list.find((v) => v.key === c0.choice) : null;
    if (chosen) return { name: c, key: chosen.key, label: chosen.label, src: srcOf(chosen.key), manual: true, count: list.length };
    const want = AUTO[c] ? AUTO[c](c0) : null;
    let v = want ? list.find((x) => x.label === want) : null;
    if (!v && list.length > 1) {
      const stat = c0.stat || readLatestStat();
      const person = c0.person || findPersonInStat(stat, name, c0.part);
      v = matchContextVariant(list, c, person, stat, c0);
    }
    if (!v) v = list[0];
    return { name: c, key: v.key, label: v.label, src: srcOf(v.key), manual: false, count: list.length };
  }

  // ── Biểu cảm sai phân ──
  const X = dlExprKit();
  const normPart = (p) => {
    const s = String(p == null ? '' : p).trim();
    if (!s) return '';
    return { 'DxD 1': 'Tiền Truyện', '斗1': 'Tiền Truyện', 'DxD 2': 'DxD Đầu', '斗2': 'DxD Đầu', 'DxD 3': 'Shin DxD', '斗3': 'Shin DxD', 'DxD 4': 'Đấu 4', '斗4': 'Đấu 4', 'Thần giới': 'DxD Sau', '神界': 'DxD Sau', 'Anh hùng truyện': 'Anh Hùng Truyện', '英雄': 'Anh Hùng Truyện' }[s] || s;
  };
  const exprSrc = opt && typeof opt.exprSrc === 'function' ? opt.exprSrc : null;
  const exprRows = X.rows(exprIndex).map((r) => (exprSrc ? { ...r, src: exprSrc(r.src) || r.src } : r));
  function sameAs(name, part) {
    const n = String(name == null ? '' : name).trim();
    const c = canon(n, part);
    return new Set([n, c, ...alsoKnownAs(n, part)].filter(Boolean));
  }
  function exprCands(name, part) {
    const n = String(name == null ? '' : name).trim(), c = canon(n, part), namesSet = sameAs(n, part), np = normPart(part);
    const out = [];
    for (const r of exprRows) {
      if (r['Phần'] && np && normPart(r['Phần']) !== np) continue;
      if (!namesSet.has(r['Họ tên']) && !namesSet.has(canon(r['Họ tên'], part))) continue;
      out.push({ key: r['Mã số'], outfit: r['Trang phục'], mood: r['Biểu cảm'], src: r.src, pri: r['Họ tên'] === n || r['Họ tên'] === c ? 40 : 30 });
    }
    if (c && Array.isArray(people[c])) {
      for (const v of people[c]) {
        const l = X.label(v.label);
        if (l.mood) out.push({ key: v.key, outfit: l.outfit, mood: l.mood, src: srcOf(v.key), pri: 10 });
      }
    }
    return out;
  }
  function expr(name, ctx) {
    const c0 = ctx || {};
    const cands = exprCands(name, c0.part);
    if (!cands.length) return null;
    let active = c0.active;
    if (active == null) {
      const cur = pick(name, c0);
      const l = cur ? X.label(cur.label) : null;
      active = l ? (l.outfit || (l.mood && !X.known(l.mood) ? l.mood : '')) : '';
    }
    return X.pick(cands, c0.mood, { active, salt: c0.salt });
  }
  const exprOf = (name, part) => (name == null ? exprRows.slice() : exprRows.filter((r) => sameAs(name, part).has(r['Họ tên']) || sameAs(name, part).has(canon(r['Họ tên'], part))));
  function exprHas(part) {
    const np = normPart(part);
    if (exprRows.some((r) => !np || !r['Phần'] || normPart(r['Phần']) === np)) return true;
    for (const list of Object.values(people)) {
      for (const v of list) if (String(v.key).startsWith('ws:') && X.known(X.label(v.label).mood)) return true;
    }
    return false;
  }

  return { size: (manifest && manifest['Độ dài cạnh']) || 0, people: Object.keys(people), canon, identity, ambiguous, names, alsoKnownAs, variants, pick, expr, exprOf, exprHas, exprKit: X };
}

function mergeWorkshopAvatars(manifest, rows) {
  'use strict';
  const WS_NAME_MAP = {"兵藤一诚":"Hyoudou Issei","一诚":"Hyoudou Issei","莉雅丝":"Rias Gremory","莉雅丝·吉蒙里":"Rias Gremory","姬岛朱乃":"Himejima Akeno","朱乃":"Himejima Akeno","塔城小猫":"Toujou Koneko","小猫":"Toujou Koneko","木场佑斗":"Kiba Yuuto","爱莎":"Asia Argento","爱莎·阿尔杰特":"Asia Argento","杰诺薇亚":"Xenovia Quarta","紫藤伊莉娜":"Shidou Irina","加斯帕":"Gasper Vladi","罗丝薇瑟":"Rossweisse","拉维尔":"Ravel Phenex","苍那":"Sona Sitri","真罗椿姬":"Shinra Tsubaki","匙元士郎":"Saji Genshirou","瓦利":"Vali Lucifer","瓦利·路西法":"Vali Lucifer","奥菲斯":"Ophis","伟大之红":"Great Red","德莱格":"Ddraig","阿鲁比昂":"Albion","阿萨谢尔":"Azazel","萨泽克斯":"Sirzechs Gremory","葛瑞菲雅":"Grayfia Lucifuge","塞拉芙尔":"Serafall Leviathan","阿邱卡":"Ajuka Beelzebub","米迦勒":"Michael","加百列":"Gabriel","塞拉奥格":"Sairaorg Bael","黑歌":"Kuroka","八坂":"Yasaka","九重":"Kunou","曹操":"Tào Tháo","几濑鸢雄":"Ikuse Tobio","拉维妮雅":"Lavinia Reni","英格维尔":"Ingvild Leviathan"};
  const WS_VAR_MAP = {
    '默认': 'Mặc định', '女1': 'Nữ 1', '女2': 'Nữ 2', '女3': 'Nữ 3', '圣女': 'Thánh Nữ',
    '白虎': 'Bạch Hổ', '小白虎': 'Tiểu Bạch Hổ', '小白虎2': 'Tiểu Bạch Hổ 2',
    '女扮男装校服': 'Đồng phục nữ cải nam trang', '内院校服': 'Đồng phục Nội viện',
    '外院校服': 'Đồng phục Ngoại viện', '校服': 'Đồng phục', '便装': 'Thường phục',
    '常服': 'Thường phục', '礼服': 'Lễ phục', '战斗服': 'Chiến phục', '泳装': 'Đồ bơi',
    '睡衣': 'Đồ ngủ', '婚纱': 'Váy cưới', '旗袍': 'Sườn xám', '女仆装': 'Đồ hầu gái',
    '黑化': 'Hắc hóa', '青年': 'Thanh niên', '少年': 'Thiếu niên', '少女': 'Thiếu nữ',
    '幼年': 'Ấu niên', '成年': 'Trưởng thành', '神王': 'Long Thần Tối Cao', '火神': 'Hỏa Thần',
    '海神': 'Hồng Liên Ma Vương', '情绪之神': 'Xích Long Thần Đế', '天使神': 'Thiên Giới Chí Cao',
    '罗刹神': 'Minh Thần Hades', '龙神': 'Long Thần', '修罗神': 'Phá Hoại Thần Shiva',
    '黄金圣龙': 'Hoàng Kim Thánh Long', '大师': 'Đại Sư',
    '娘化': 'Nữ hóa', '性转': 'Chuyển giới',
    '其一': '1', '其二': '2', '其三': '3'
  };

  const topW = (() => { try { return (window.parent && window.parent !== window) ? window.parent : window; } catch (_) { return window; } })();
  topW.__DL_AVATAR_TR_CACHE__ = topW.__DL_AVATAR_TR_CACHE__ || {};
  topW.__DL_AVATAR_TR_INFLIGHT__ = topW.__DL_AVATAR_TR_INFLIGHT__ || new Set();
  const trCache = topW.__DL_AVATAR_TR_CACHE__;
  const inFlight = topW.__DL_AVATAR_TR_INFLIGHT__;

  const translateMissedCJK = (items) => {
    const rawList = [];
    for (const r of items) {
      if (!r || typeof r !== 'object') continue;
      const n = String(r['Họ tên đầy đủ'] ?? r['Họ tên'] ?? '').trim();
      const l = String(r['Biến thể'] ?? '').trim();
      if (/[\u4e00-\u9fff]/.test(n) && !WS_NAME_MAP[n] && !trCache[n] && !inFlight.has(n)) rawList.push({ t: n, isName: true });
      if (/[\u4e00-\u9fff]/.test(l) && !WS_VAR_MAP[l] && !trCache[l] && !inFlight.has(l)) rawList.push({ t: l, isName: false });
    }
    const unique = [];
    const seen = new Set();
    for (const item of rawList) {
      if (!seen.has(item.t)) { seen.add(item.t); unique.push(item); inFlight.add(item.t); }
    }
    if (!unique.length) return;

    (async () => {
      let updated = false;
      for (const { t, isName } of unique) {
        try {
          const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=vi&dt=t&q=${encodeURIComponent(t)}`);
          if (res.ok) {
            const d = await res.json();
            const rawTr = Array.isArray(d?.[0]) ? d[0].map(x => x?.[0] || '').join('').trim() : '';
            if (rawTr) {
              trCache[t] = isName
                ? rawTr.replace(/(^|\s)\S/g, c => c.toUpperCase())
                : rawTr.charAt(0).toUpperCase() + rawTr.slice(1);
              updated = true;
            }
          }
        } catch (_) {
          // Không lưu vào trCache nếu lỗi mạng để lần sau có thể thử lại
        } finally {
          inFlight.delete(t);
        }
      }
      if (updated) {
        try { topW.DLAvatarsRebuild?.(); } catch (_) {}
      }
    })();
  };

  const listRows = Array.isArray(rows) ? rows : [];
  translateMissedCJK(listRows);

  const out = Object.assign({}, manifest || {}, { "Nhân vật": {} });
  for (const [n, list] of Object.entries((manifest && manifest['Nhân vật']) || {})) out['Nhân vật'][n] = list.map((v) => Object.assign({}, v));
  const overlay = {};
  for (const r of listRows) {
    if (!r || typeof r !== 'object') continue;
    const rawName = String(r['Họ tên đầy đủ'] != null ? r['Họ tên đầy đủ'] : (r['Họ tên'] == null ? '' : r['Họ tên'])).trim();
    const rawLabel = String(r['Biến thể'] == null ? '' : r['Biến thể']).trim();
    const name = WS_NAME_MAP[rawName] || trCache[rawName] || rawName;
    const label = WS_VAR_MAP[rawLabel] || trCache[rawLabel] || rawLabel;
    const src = String(r.src == null ? '' : r.src);
    if (!name || !/^\/user\/images\/[^?#]+\.webp$/u.test(src) || src.includes('..')) continue;
    const list = out['Nhân vật'][name] || (out['Nhân vật'][name] = []);
    let v = list.find((x) => String(x['Biến thể'] || '') === label);
    if (!v) { v = { "Mã số": `ws:${name}|${label}`, "Biến thể": label }; list.push(v); }
    overlay[v['Mã số']] = src;
  }
  return { manifest: out, overlay };
}

(function () {
  'use strict';
  const NAME = 'Ảnh đại diện DxD';
  const WORKSHOP_KEY = 'Ảnh đại diện Xưởng DxD';
  const EXPR_KEY = 'Biểu cảm DxD';
  const EXPR_KEY_CN = '斗罗表情';
  const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* Khi khác miền thì lùi về cửa sổ hiện tại */ } return window; })();
  const announce = () => { try { W.dispatchEvent(new W.CustomEvent('dl-avatars-ready')); } catch (_) { /* Trang chính đã đóng */ } };

  const readGlobalVars = () => {
    const getters = [];
    try { if (W.TavernHelper && typeof W.TavernHelper.getVariables === 'function') getters.push(() => W.TavernHelper.getVariables({ type: 'global' })); } catch (_) {}
    try { if (typeof getVariables === 'function') getters.push(() => getVariables({ type: 'global' })); } catch (_) {}
    try { if (W.SillyTavern && typeof W.SillyTavern.getContext === 'function') getters.push(() => W.SillyTavern.getContext()?.extensionSettings?.variables?.global); } catch (_) {}
    for (const fn of getters) {
      try { const v = fn(); if (v && typeof v === 'object') return v; } catch (_) {}
    }
    return null;
  };
  const workshopRows = () => {
    const v = readGlobalVars();
    if (!v) return [];
    const reg = v[WORKSHOP_KEY] || v['斗罗工坊头像'];
    if (reg && Array.isArray(reg['Danh sách'])) return reg['Danh sách'];
    if (reg && Array.isArray(reg['列表'])) return reg['列表'];
    return [];
  };
  const exprIndex = () => {
    const v = readGlobalVars();
    if (!v) return null;
    const x = v[EXPR_KEY] || v[EXPR_KEY_CN];
    return x && typeof x === 'object' ? x : null;
  };

  function build() {
    const merged = mergeWorkshopAvatars(DL_AVATAR_MANIFEST, workshopRows());
    return createAvatarLibrary(merged.manifest, (key) => merged.overlay[key] || DL_AVATAR_DATA[key] || null, exprIndex());
  }

  try {
    let lib = build();
    W.DLAvatars = lib;
    const rebuild = () => {
      try { lib = build(); W.DLAvatars = lib; announce(); return true; } catch (e) { console.error(`[${NAME}] Tạo lại thư viện ảnh đại diện thất bại`, e); return false; }
    };
    W.DLAvatarsRebuild = rebuild;
    W.addEventListener('dl-genderbend-changed', rebuild);
    W.addEventListener('dl-expr-changed', rebuild);
    announce();

    // Tự động dựng lại sau khi trang/TavernHelper nạp xong biến toàn cục (tránh Race Condition khi reload)
    const t1 = setTimeout(rebuild, 800);
    const t2 = setTimeout(rebuild, 2500);

    let dead = false;
    window.addEventListener('pagehide', () => {
      if (dead) return;
      dead = true;
      clearTimeout(t1);
      clearTimeout(t2);
      try {
        W.removeEventListener('dl-genderbend-changed', rebuild);
        W.removeEventListener('dl-expr-changed', rebuild);
        if (W.DLAvatarsRebuild === rebuild) delete W.DLAvatarsRebuild;
        if (W.DLAvatars === lib) { delete W.DLAvatars; announce(); }
      } catch (_) { /* Trang chính đã đóng */ }
    }, { once: true });
  } catch (e) { console.error(`[${NAME}] Khởi động thất bại`, e); }
})();
// DXD-VN-REMOTE-END

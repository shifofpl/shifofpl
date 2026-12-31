// Arabic naming layer for shifofpl.
// Team names + stadiums are curated. Player names use a curated dictionary
// first, then a rule-based transliteration so every player still gets an
// Arabic label instead of raw Latin text.

export const TEAM_AR = {
  1: { name: 'أرسنال', short: 'أرسنال', stadium: 'ملعب الإمارات' },
  2: { name: 'أستون فيلا', short: 'فيلا', stadium: 'فيلا بارك' },
  3: { name: 'بورنموث', short: 'بورنموث', stadium: 'فيتاليتي' },
  4: { name: 'برينتفورد', short: 'برينتفورد', stadium: 'ملعب جي تك' },
  5: { name: 'برايتون', short: 'برايتون', stadium: 'ملعب أمكس' },
  6: { name: 'تشيلسي', short: 'تشيلسي', stadium: 'ستامفورد بريدج' },
  7: { name: 'كوفنتري سيتي', short: 'كوفنتري', stadium: 'كوفنتري أرينا' },
  8: { name: 'كريستال بالاس', short: 'بالاس', stadium: 'سيلهرست بارك' },
  9: { name: 'إيفرتون', short: 'إيفرتون', stadium: 'ملعب هيل ديكنسون' },
  10: { name: 'فولهام', short: 'فولهام', stadium: 'كرافن كوتيدج' },
  11: { name: 'هال سيتي', short: 'هال', stadium: 'ملعب إم كي إم' },
  12: { name: 'إبسويتش تاون', short: 'إبسويتش', stadium: 'بورت مان رود' },
  13: { name: 'ليدز يونايتد', short: 'ليدز', stadium: 'إيلاند رود' },
  14: { name: 'ليفربول', short: 'ليفربول', stadium: 'أنفيلد' },
  15: { name: 'مانشستر سيتي', short: 'السيتي', stadium: 'ملعب الاتحاد' },
  16: { name: 'مانشستر يونايتد', short: 'يونايتد', stadium: 'أولد ترافورد' },
  17: { name: 'نيوكاسل يونايتد', short: 'نيوكاسل', stadium: 'سانت جيمس بارك' },
  18: { name: 'نوتينجهام فورست', short: 'فورست', stadium: 'سيتي جراوند' },
  19: { name: 'توتنهام', short: 'توتنهام', stadium: 'ملعب توتنهام' },
  20: { name: 'سندرلاند', short: 'سندرلاند', stadium: 'ستاديوم أوف لايت' },
};

export const POSITION_AR = {
  GKP: 'حارس',
  DEF: 'مدافع',
  MID: 'وسط',
  FWD: 'مهاجم',
};

export const POSITION_AR_LONG = {
  GKP: 'حراس المرمى',
  DEF: 'المدافعين',
  MID: 'خط الوسط',
  FWD: 'المهاجمين',
};

// Curated Arabic spellings keyed by the player's web_name, lowercased.
export const PLAYER_AR = {
  // frequent first names, so a composed name never reads like a machine guess
  mohamed: 'محمد', mohammed: 'محمد', mohammad: 'محمد', muhammed: 'محمد',
  ahmed: 'أحمد', ali: 'علي', omar: 'عمر', youssef: 'يوسف', karim: 'كريم',
  harry: 'هاري', jack: 'جاك', jordan: 'جوردان', james: 'جيمس', john: 'جون',
  joe: 'جو', tom: 'توم', sam: 'سام', ben: 'بن', dan: 'دان', lewis: 'لويس',
  luke: 'لوك', marcus: 'ماركوس', mark: 'مارك', matthew: 'ماثيو', nick: 'نيك',
  ollie: 'أولي', phil: 'فيل', rob: 'روب', ryan: 'ريان', scott: 'سكوت',
  callum: 'كالوم', connor: 'كونور', declan: 'ديكلان', dominic: 'دومينيك',
  elliot: 'إليوت', emil: 'إميل', erling: 'إيرلينج', florian: 'فلوريان',
  gabriel: 'جابرييل', harvey: 'هارفي', ibrahima: 'إبراهيما', jarrod: 'جارود',
  joško: 'يوشكو', kai: 'كاي', kevin: 'كيفن', leandro: 'لياندرو', lucas: 'لوكاس',
  marc: 'مارك', martin: 'مارتن', matheus: 'ماتيوس', morgan: 'مورجان',
  nicolas: 'نيكولاس', pedro: 'بيدرو', rayan: 'ريان', riccardo: 'ريكاردو',
  rodrigo: 'رودريغو', sandro: 'ساندرو', savinho: 'سافينهو', tarik: 'تاريك',
  trent: 'ترينت', virgil: 'فيرجيل', william: 'ويليام', bruno: 'برونو',
  'đorđe petrović': 'دورديه بيتروفيتش',
  'djordje petrovic': 'دورديه بيتروفيتش',
  'petrović': 'بيتروفيتش',
  'petrovic': 'بيتروفيتش',
  haaland: 'هالاند',
  'de cuyper': 'دي كويبر',
  'groß': 'جروس',
  gross: 'جروس',
  rogers: 'روجرز',
  raya: 'رايا',
  'joão pedro': 'جواو بيدرو',
  'j.pedro': 'جواو بيدرو',
  wirtz: 'فيرتز',
  calafiori: 'كالافيوري',
  'calvert-lewin': 'كالفرت-ليوين',
  gabriel: 'جابرييل',
  barnes: 'بارنز',
  'n.jackson': 'نيكولاس جاكسون',
  verbruggen: 'فيربروخن',
  tavernier: 'تافيرنييه',
  'ødegaard': 'أوديجارد',
  'b.fernandes': 'برونو فيرنانديز',
  'bruno fernandes': 'برونو فيرنانديز',
  'van hecke': 'فان هيكه',
  evanilson: 'إيفانيلسون',
  hall: 'هال',
  isak: 'إيزاك',
  gvardiol: 'جفارديول',
  'muharemović': 'موهاريموفيتش',
  szoboszlai: 'سوبوسلاي',
  palmer: 'بالمر',
  cherki: 'شيركي',
  kinsky: 'كينسكي',
  vuskovic: 'فوشكوفيتش',
  tzolakis: 'تسولاكيس',
  konsa: 'كونسا',
  thiago: 'تياجو',
  bogle: 'بوجل',
  manzambi: 'مانزامبي',
  ajayi: 'أجايي',
  'gibbs-white': 'جيبس-وايت',
  dubravka: 'دوبرافكا',
  trafford: 'ترافورد',
  rice: 'رايس',
  'guéhi': 'جيهي',
  tarkowski: 'تاركوفسكي',
  mbeumo: 'مبومو',
  jacquet: 'جاكيه',
  barry: 'باري',
  havertz: 'هافيرتز',
  gomez: 'جوميز',
  silva: 'سيلفا',
  rudoni: 'رودوني',
  kostoulas: 'كوستولاس',
  'lewis-potter': 'لويس-بوتر',
  neto: 'نيتو',
  'dewsbury-hall': 'ديوسبري-هال',
  ajer: 'أير',
  mcginn: 'مكجين',
  elvedi: 'إلفيدي',
  branthwaite: 'برانثويت',
  saka: 'ساكا',
  semenyo: 'سيمينيو',
  watkins: 'ووتكينز',
  cunha: 'كونيا',
  'ekitiké': 'إيكيتيكي',
  'e kitité': 'إيكيتيكي',
  salah: 'صلاح',
  foden: 'فودين',
  'de bruyne': 'دي بروين',
  ederson: 'إيدرسون',
  alisson: 'أليسون',
  'van dijk': 'فان دايك',
  gakpo: 'جاكبو',
  mateta: 'ماتيتا',
  eze: 'إيزي',
  wharton: 'وارتون',
  gordon: 'جوردون',
  murphy: 'ميرفي',
  maddison: 'ماديسون',
  kudus: 'كودوس',
  solanke: 'سولانكي',
  semedo: 'سيميدو',
  sarr: 'سار',
  mitoma: 'ميتوما',
  'estêvão': 'إستيفاو',
  caicedo: 'كايسيدو',
  enzo: 'إنزو فيرنانديز',
  colwill: 'كولويل',
  sanchez: 'سانشيز',
  chalobah: 'تشالوباه',
  grealish: 'جريليش',
  'm.salah': 'مروان صلاح',
  justin: 'جاستن',
  amad: 'أماد',
  beto: 'بيتو',
};

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y']);

const MAP = {
  a: 'ا', b: 'ب', c: 'ك', d: 'د', e: 'ي', f: 'ف', g: 'ج', h: 'ه', i: 'ي',
  j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', o: 'و', p: 'ب', q: 'ق', r: 'ر',
  s: 'س', t: 'ت', u: 'و', v: 'ف', w: 'و', x: 'كس', y: 'ي', z: 'ز',
};

const DIGRAPHS = [
  ['sch', 'ش'],
  ['tch', 'تش'],
  ['sh', 'ش'],
  ['ch', 'تش'],
  ['ph', 'ف'],
  ['th', 'ث'],
  ['kh', 'خ'],
  ['gh', 'غ'],
  ['ck', 'ك'],
  ['qu', 'كو'],
  ['oo', 'و'],
  ['ee', 'ي'],
  ['ea', 'ي'],
  ['oa', 'و'],
  ['ou', 'و'],
  ['ai', 'اي'],
  ['ay', 'اي'],
  ['ei', 'اي'],
  ['ey', 'اي'],
  ['au', 'او'],
  ['aw', 'او'],
  ['oi', 'وي'],
  ['oy', 'وي'],
  ['ie', 'ي'],
  ['ue', 'و'],
  ['eu', 'يو'],
  ['aa', 'ا'],
  ['ii', 'ي'],
  ['uu', 'و'],
  ['yy', 'ي'],
];

const ACCENTS = {
  '\u00f8': 'o', '\u00e5': 'a', '\u00e4': 'a', '\u00f6': 'o', '\u00fc': 'u',
  '\u00df': 'ss', '\u0161': 'ش', '\u0107': 'تش', '\u010d': 'تش', '\u017e': 'ژ',
  '\u00f1': 'ني', '\u00e9': 'e', '\u00e8': 'e', '\u00ea': 'e', '\u00e1': 'a',
  '\u00e0': 'a', '\u00e2': 'a', '\u00ed': 'i', '\u00f3': 'o', '\u00fa': 'u',
  '\u00e3': 'a', '\u00e7': 'c', '\u00fd': 'y', '\u2019': '', "'": '', '-': ' ', '.': ' ',
};

function stripAccents(str) {
  let out = '';
  for (const ch of str) out += ACCENTS[ch] !== undefined ? ACCENTS[ch] : ch;
  return out;
}

// Rule-based fallback transliteration (approximate but readable).
// Second pass of curated Arabic spellings, added after the parent review.
// Only names with an established Arabic spelling in Egyptian/PL coverage.
Object.assign(PLAYER_AR, {
  rice: 'رايس',
  'd.rice': 'ديكلان رايس',
  salah: 'صلاح',
  marmoush: 'مرموش',
  saka: 'ساكا',
  palmer: 'بالمر',
  isak: 'إيزاك',
  watkins: 'واتكنز',
  mbeumo: 'مبومو',
  semenyo: 'سيمينيو',
  mateta: 'ماتيتا',
  'bruno fernandes': 'برونو فيرنانديز',
  'bruno g': 'برونو جيماريش',
  'bruno g.': 'برونو جيماريش',
  saliba: 'ساليبا',
  'van dijk': 'فان دايك',
  'v.van dijk': 'فان دايك',
  'a.becker': 'أليسون',
  alisson: 'أليسون',
  't.alexander-arnold': 'أرنولد',
  robertson: 'روبرتسون',
  gvardiol: 'جفارديول',
  dias: 'دياز',
  'r.dias': 'دياز',
  foden: 'فودين',
  doku: 'دوكو',
  savinho: 'سافينيو',
  bowen: 'بوين',
  kudus: 'كودوس',
  son: 'سون',
  maddison: 'ماديسون',
  solanke: 'سولانكي',
  'j.pedro': 'جواو بيدرو',
  jackson: 'جاكسون',
  'n.jackson': 'جاكسون',
  neto: 'نيتو',
  'p.neto': 'بيدرو نيتو',
  enzo: 'إنزو',
  'e.fernandez': 'إنزو فيرنانديز',
  caicedo: 'كايسيدو',
  cucurella: 'كوكوريلا',
  colwill: 'كولويل',
  gittens: 'جيتنز',
  estêvão: 'إستيفاو',
  estevao: 'إستيفاو',
  ekitike: 'إكيتيكي',
  gakpo: 'جاكبو',
  szoboszlai: 'سوبوسلاي',
  'mac allister': 'ماك أليستر',
  gravenberch: 'جرافينبرخ',
  konaté: 'كوناتيه',
  konate: 'كوناتيه',
  gordon: 'جوردون',
  tonali: 'تونالي',
  guimarães: 'جيماريش',
  guimaraes: 'جيماريش',
  livramento: 'ليفرامينتو',
  pope: 'بوب',
  havertz: 'هافيرتز',
  gyökeres: 'جيوكيريس',
  gyokeres: 'جيوكيريس',
  martinelli: 'مارتينيلي',
  ødegaard: 'أويجارد',
  odegaard: 'أويجارد',
  trossard: 'تروسار',
  merino: 'ميرينو',
  timber: 'تيمبر',
  hincapié: 'هينكابي',
  hincapie: 'هينكابي',
  cherki: 'شيركي',
  reijnders: 'ريندرز',
  'aït-nouri': 'آيت نوري',
  'ait-nouri': 'آيت نوري',
  grealish: 'جريليش',
  'gibbs-white': 'جيبس-وايت',
  'hudson-odoi': 'هدسون-أودوي',
  wood: 'وود',
  'c.wood': 'كريس وود',
  elanga: 'إلانجا',
  sels: 'سيلس',
  murillo: 'موريللو',
  milenković: 'ميلينكوفيتش',
  milenkovic: 'ميلينكوفيتش',
  wissa: 'ويسا',
  thiago: 'تياجو',
  schade: 'شادي',
  collins: 'كولينز',
  damsgaard: 'دامسجارد',
  cunha: 'كونيا',
  'm.cunha': 'ماتيوس كونيا',
  šeško: 'سيشكو',
  sesko: 'سيشكو',
  mount: 'ماونت',
  amad: 'أماد',
  diallo: 'ديالو',
  mazraoui: 'مزراوي',
  'de ligt': 'دي ليخت',
  onana: 'أونانا',
  frimpong: 'فريمبونج',
  kerkez: 'كيركيز',
  chiesa: 'كييزا',
  eze: 'إيزي',
  madueke: 'مادويكي',
  sarr: 'سار',
  'i.sarr': 'إسماعيل سار',
  muñoz: 'مونيوز',
  munoz: 'مونيوز',
  guéhi: 'جيهي',
  guehi: 'جيهي',
  wharton: 'وارتون',
  pickford: 'بيكفورد',
  tarkowski: 'تاركوفسكي',
  branthwaite: 'برانثويت',
  mykolenko: 'ميكولينكو',
  ndiaye: 'ندايي',
  beto: 'بيتو',
  iwobi: 'إيوبي',
  'c.wilson': 'كاليوم ويلسون',
  evanilson: 'إيفانيلسون',
  brooks: 'بروكس',
  christie: 'كريستي',
  senesi: 'سينيسي',
  mitoma: 'ميتوما',
  minteh: 'مينتيه',
  welbeck: 'ويلبيك',
  baleba: 'باليبا',
  dunk: 'دانك',
  'van hecke': 'فان هيكه',
  wieffer: 'فيفر',
  kostoulas: 'كوستولاس',
  'de cuyper': 'دي كويبر',
  kadioglu: 'كاديوغلو',
  "o'riley": 'أورايلي',
  rutter: 'روتر',
  adingra: 'أدينجرا',
  webster: 'ويبستر',
  'b.fernandes': 'برونو فيرنانديز',
  martinez: 'مارتينيز',
  'e.martinez': 'إميليانو مارتينيز',
  tielemans: 'تيليمانس',
  mcginn: 'مجين',
  rogers: 'روجرز',
  'm.rogers': 'مورجان روجرز',
  digne: 'ديجني',
  konsa: 'كونسا',
  pau: 'باو توريس',
  'p.torres': 'باو توريس',
  cash: 'كاش',
  mings: 'مينجز',
  barkley: 'باركلي',
  bailey: 'بيلي',
  'l.bailey': 'ليون بيلي',
  sancho: 'سانشو',
  rashford: 'راشفورد',
  garnacho: 'جارناتشو',
  hojlund: 'هويلوند',
  hØjlund: 'هويلوند',
  zirkzee: 'زيركزي',
  mainoo: 'ماينو',
  ugarte: 'أوغارتي',
  shaw: 'شو',
  dalot: 'دالوت',
  maguire: 'ماجواير',
  yoro: 'يورو',
  martinelli2: 'مارتينيلي',
});

export function translit(input) {
  let s = stripAccents(String(input || '').toLowerCase()).replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const words = s.split(' ');
  return words
    .map((word) => {
      let out = '';
      let i = 0;
      if (word[0] === 'e' && word.length > 1 && !VOWELS.has(word[1])) out += 'إ';
      if (word[0] === 'i' && word.length > 1 && !VOWELS.has(word[1])) out += 'إ';
      while (i < word.length) {
        let matched = false;
        for (const [latin, arabic] of DIGRAPHS) {
          if (word.startsWith(latin, i)) {
            out += arabic;
            i += latin.length;
            matched = true;
            break;
          }
        }
        if (matched) continue;
        const ch = word[i];
        if (MAP[ch] !== undefined) {
          if (ch === 'y' && i === 0) out += 'ي';
          else out += MAP[ch];
        }
        i += 1;
      }
      return out;
    })
    .filter(Boolean)
    .join(' ');
}

// Arabic + Latin search normalisation so "هالاند" and "haaland" both hit.
export function normalizeQuery(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

// Curated Arabic name when we have one we trust; otherwise the player's own
// Latin web_name. No machine transliteration: a wrong Arabic spelling is worse
// than the English one, which every Egyptian FPL player already reads.
export function arabicName(element) {
  const web = String(element.web_name || '').trim();
  const first = String(element.first_name || '').trim();
  const last = String(element.second_name || '').trim();
  const full = `${first} ${last}`.trim();
  const lower = (v) => v.toLowerCase().trim();

  if (full && PLAYER_AR[lower(full)]) return PLAYER_AR[lower(full)];
  // surname known but the full name isn't: keep the known surname and spell the
  // first name, so a card never shows half a name
  if (last && PLAYER_AR[lower(last)]) {
    const firstAr = first ? PLAYER_AR[lower(first)] || translitName(first) : '';
    return `${firstAr} ${PLAYER_AR[lower(last)]}`.trim();
  }
  if (web && PLAYER_AR[lower(web)]) return PLAYER_AR[lower(web)];
  // FPL's web_name can be an odd abbreviation ("O.Dango"), so spell the full
  // name in Arabic instead of printing Latin letters next to Arabic ones.
  return translitName(full || web) || full || web;
}

// FPL publishes the availability note in English ("Knee injury - 75% chance of
// playing"). We translate the fixed phrases from a hand-written dictionary and
// never machine-transliterate: an unknown phrase falls back to a plain label.
const INJURY_PART = {
  head: 'الرأس',
  knee: 'الركبة',
  leg: 'الساق',
  ankle: 'الكاحل',
  hamstring: 'الخلفية',
  groin: 'المنطقة الإربية',
  calf: 'السمانة',
  thigh: 'الفخذ',
  back: 'الظهر',
  foot: 'القدم',
  hip: 'الحوض',
  shoulder: 'الكتف',
  toe: 'إصبع القدم',
  hand: 'اليد',
  wrist: 'الرسغ',
  achilles: 'الوتر الأخيل',
  neck: 'الرقبة',
  chest: 'الصدر',
  abdomen: 'البطن',
  muscle: 'العضلة',
  concussion: 'ارتجاج',
};

const ILLNESS = /^(illness|virus|flu|covid|sickness)$/i;
const OTHER = {
  suspended: 'إيقاف',
  'dead leg': 'كدمة في الفخذ',
  knock: 'كدمة',
  fitness: 'نقص جاهزية',
  'lack of match fitness': 'نقص جاهزية المباريات',
};

export function injuryAr(text) {
  const raw = String(text || '').trim();
  if (!raw) return '';
  const m = raw.match(/^(.*?)\s*[-–]\s*(\d{1,3})%\s*chance of playing/i);
  const head = (m ? m[1] : raw).trim();
  const pct = m ? m[2] : null;
  const base = head.toLowerCase().replace(/\s+injury$/i, '').trim();
  let label;
  if (ILLNESS.test(base) || ILLNESS.test(head)) label = 'مرض';
  else if (OTHER[base]) label = OTHER[base];
  else if (INJURY_PART[base] || INJURY_PART[base.split(' ').pop()]) {
    label = `إصابة في ${INJURY_PART[base] || INJURY_PART[base.split(' ').pop()]}`;
  } else if (/injury/i.test(head) || base === 'unspecified') label = 'إصابة';
  else label = '';
  if (!label) return raw; // unknown wording: keep FPL's own words rather than guess
  return pct ? `${label} — فرصة المشاركة ${pct}%` : label;
}

// ---------------------------------------------------------------- names ----
// Every player name on the site is Arabic. The dictionary above covers the
// names we can state confidently; anything else is spelled out in Arabic
// letters with the rules below, so a squad never mixes scripts.
const NAME_RULES = [
  ['tsch', 'تش'], ['sch', 'ش'], ['tch', 'تش'], ['ch', 'تش'], ['sh', 'ش'],
  ['th', 'ث'], ['kh', 'خ'], ['gh', 'غ'], ['ph', 'ف'], ['ck', 'ك'], ['qu', 'كو'],
  ['oo', 'و'], ['ou', 'او'], ['ow', 'او'], ['ee', 'ي'], ['ea', 'ي'], ['ai', 'اي'],
  ['ay', 'اي'], ['ey', 'ي'], ['ei', 'اي'], ['ie', 'ي'], ['oa', 'و'], ['oe', 'و'],
  ['ue', 'و'], ['au', 'او'], ['eu', 'يو'], ['ui', 'وي'], ['ya', 'يا'], ['yo', 'يو'],
  ['ja', 'يا'], ['jo', 'يو'], ['ju', 'يو'],
  ['ć', 'تش'], ['č', 'تش'], ['š', 'ش'], ['ž', 'ج'], ['đ', 'د'], ['ø', 'و'],
  ['å', 'و'], ['ä', 'ا'], ['ö', 'و'], ['ü', 'و'], ['ñ', 'ني'], ['ã', 'او'],
  ['õ', 'او'], ['ç', 'س'], ['ğ', 'غ'], ['ı', 'ي'], ['ß', 'س'],
];
const NAME_LETTER = {
  b: 'ب', c: 'ك', d: 'د', f: 'ف', g: 'ج', h: 'ه', j: 'ج', k: 'ك', l: 'ل',
  m: 'م', n: 'ن', p: 'ب', q: 'ق', r: 'ر', s: 'س', t: 'ت', v: 'ف', w: 'و',
  x: 'كس', z: 'ز',
};
const NAME_VOWEL = { a: 'ا', e: 'ي', i: 'ي', o: 'و', u: 'و', y: 'ي' };

function translitWord(raw) {
  let w = raw.toLowerCase().replace(/[’'`]/g, '');
  // a final silent e lengthens the vowel before it: Kane -> كين, Rice -> رايس
  let magic = false;
  if (/[^aeiou]e$/.test(w) && w.length > 3 && (w.match(/[aeiouy]/g) || []).length <= 2) {
    magic = true;
    w = w.slice(0, -1);
  }
  const vowels = [...w].map((c, i) => ('aeiouy'.includes(c) ? i : -1)).filter((i) => i >= 0);
  const lastVowel = vowels.length ? vowels[vowels.length - 1] : -1;
  let out = '';
  for (let i = 0; i < w.length; ) {
    let matched = false;
    for (const [from, to] of NAME_RULES) {
      if (w.startsWith(from, i)) {
        out += to;
        i += from.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    const c = w[i];
    if (NAME_LETTER[c]) {
      // c and g soften before e/i/y: Rice -> ريس, Guéhi -> جوهي
      if ((c === 'c' || c === 'g') && w[i + 1] && 'eiy'.includes(w[i + 1])) {
        out += c === 'c' ? 'س' : 'ج';
      } else {
        out += NAME_LETTER[c];
      }
      i += 1;
      continue;
    }
    if (NAME_VOWEL[c]) {
      let letter = NAME_VOWEL[c];
      if (magic && i === lastVowel) letter = c === 'i' ? 'اي' : c === 'a' ? 'ي' : c === 'o' ? 'و' : 'يو';
      else if (i === 0) letter = 'ai'.includes(c) ? 'أ' : 'إ';
      const last = out.slice(-1);
      if (last !== letter) out += letter;
      i += 1;
      continue;
    }
    i += 1;
  }
  // tidy: no double letters, no vowel right after the same vowel
  out = out.replace(/(.)\1+/g, '$1');
  return out;
}

export function translitName(latin) {
  return String(latin || '')
    .split(/[\s\-]+/)
    .filter(Boolean)
    .map((word) => (/[a-zà-ÿćčšžđøåäöüñãõçğıß]/i.test(word) ? translitWord(word) : word))
    .join(' ')
    .trim();
}

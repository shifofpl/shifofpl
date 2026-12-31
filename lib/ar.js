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
  hill: 'هيل',
  manzambi: 'مانزامبي',
  ajayi: 'أجايي',
  'gibbs-white': 'جيبس-وايت',
  dubravka: 'دوبرافكا',
  trafford: 'ترافورد',
  rice: 'رايس',
  'guéhi': 'جيهي',
  virgil: 'فيرجيل',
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
  alysson: 'أليسون',
  branthwaite: 'برانثويت',
  saka: 'ساكا',
  semenyo: 'سيمينيو',
  barcola: 'باركولا',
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
  const key = String(element.web_name || '').toLowerCase().trim();
  return PLAYER_AR[key] || element.web_name || `${element.first_name || ''} ${element.second_name || ''}`.trim();
}

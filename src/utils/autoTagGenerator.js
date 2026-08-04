// ============================================================
// Chaque paracha est définie par :
//   canonical : le tag normalisé qui sera inséré
//   variants  : toutes les graphies possibles (minuscules, sans accents)
// ============================================================

export const PARASHA_ENTRIES = [
  // ── Bereshit ──────────────────────────────────────────────
  { canonical: 'bereshit',          variants: ['bereshit','bereshith','bereishit','genesis'] },
  { canonical: 'noah',              variants: ['noah','noach','noe'] },
  { canonical: 'lekh_lekha',       variants: ['lekh lekha','lech lecha','lech-lecha','lekh-lekha','leklekha'] },
  { canonical: 'wayera',            variants: ['wayera','vayera','wayyera','vayeira'] },
  { canonical: 'haye_sarah',        variants: ['haye sarah','chaye sarah','hayei sarah','chayei sarah','haye-sarah','chaye-sarah'] },
  { canonical: 'toldot',            variants: ['toldoth','toldot','toledot'] },
  { canonical: 'wayetse',           variants: ['wayetse','wayetze','vayetze','vayeitzei','wayetsei'] },
  { canonical: 'wayichlach',        variants: ['wayichlach','vayishlach','wayishlach','wayichlah'] },
  { canonical: 'wayechev',          variants: ['wayechev','vayeshev','wayeshev','wayéchev'] },
  { canonical: 'mikets',            variants: ['mikets','miketz','mikeitz','miket'] },
  { canonical: 'wayigach',          variants: ['wayigach','vayigash','wayigash','wayigasch'] },
  { canonical: 'wayhi',             variants: ['wayhi','vayechi','vaychi','wayehi','wayéhi'] },

  // ── Shemot ────────────────────────────────────────────────
  { canonical: 'chemot',            variants: ['chemoth','chemot','shemot','chemoth','shemoth','chemot'] },
  { canonical: 'waera',             variants: ['waera','vaera','va\'era','waéra'] },
  { canonical: 'bo',                variants: ['bo'] },
  { canonical: 'bechalah',          variants: ['bechalah','beshalach','beshalah','bechalach','béchalah'] },
  { canonical: 'yitro',             variants: ['yitro','yithro','jethro','yitrow'] },
  { canonical: 'michpatim',         variants: ['michpatim','mishpatim','michphatim'] },
  { canonical: 'terouma',           variants: ['terouma','teruma','terumah','térouma'] },
  { canonical: 'tetsave',           variants: ['tetsawe','tetsave','tetzaveh','tezave','tetsavé'] },
  { canonical: 'ki_tissa',          variants: ['ki tissa','ki-tissa','ki tisa','kitissa'] },
  { canonical: 'wayakhel',          variants: ['wayakhel','vayakhel','wayakhel'] },
  { canonical: 'pekoude',           variants: ['pekoude','pekudei','pekoudei','pekude','pekoudé'] },
  { canonical: 'wayakhel_pekoude',  variants: ['wayakhel-pekoudei','wayakhel pekoudei','vayakhel-pekudei','wayakhel-pekoude','wayakhel pekoude'] },

  // ── Vayikra ───────────────────────────────────────────────
  { canonical: 'wayikra',           variants: ['wayikra','vayikra','wayikrah','vayyikra'] },
  { canonical: 'tsaw',              variants: ['tsaw','tzav','tsav','tsaw'] },
  { canonical: 'chemini',           variants: ['chemini','shemini','chémini'] },
  { canonical: 'tazria',            variants: ['tazria','tazria','tazriah'] },
  { canonical: 'metsora',           variants: ['metsora','metzora','mécora','metsorah'] },
  { canonical: 'tazria_metsora',    variants: ['tazria-metsora','tazria metsora','tazria-metzora','tazria metzora'] },
  { canonical: 'aharei',            variants: ['aharei','acharei','acharei mot','aharei mot','aharei-mot'] },
  { canonical: 'kedochim',          variants: ['kedochim','kedoshim','kedoschim','kédochim'] },
  { canonical: 'aharei_kedochim',   variants: ['aharei-kedochim','aharei kedochim','acharei-kedoshim','acharei kedoshim','aharei-kedoshim'] },
  { canonical: 'emor',              variants: ['emor'] },
  { canonical: 'behar',             variants: ['behar','béhar'] },
  { canonical: 'behoukotai',        variants: ['behoukotai','bechukotai','behukotai','behoukotaï'] },
  { canonical: 'behar_behoukotai',  variants: ['behar-behoukotai','behar behoukotai','behar-bechukotai','behar bechukotai','behar-behukotai'] },

  // ── Bamidbar ──────────────────────────────────────────────
  { canonical: 'bemidbar',          variants: ['bemidbar','bamidbar','bémidbar'] },
  { canonical: 'nasso',             variants: ['nasso','naso','nassoh'] },
  { canonical: 'behaalotekha',      variants: ['behaalotekha','beha\'alotcha','beha\'alotekha','behaalotcha','béhaalotékha'] },
  { canonical: 'shelah',            variants: ['shelah','shelach','chelah','chelakh','shelah lekha','shelah-lekha'] },
  { canonical: 'korah',             variants: ['korah','kore','korach','korah'] },
  { canonical: 'houkath',           variants: ['houkath','houkat','chukat','hukath','houqat'] },
  { canonical: 'balak',             variants: ['balak','balaq'] },
  { canonical: 'houkath_balak',     variants: ['houkath-balak','houkath balak','chukat-balak','chukat balak'] },
  { canonical: 'pinehas',           variants: ['pinehas','pinchas','pinhas','pinehas'] },
  { canonical: 'matot_massei',      variants: ['matoth-massei','matoth massei','matot-massei','matot massei','matot-masse','matot masse'] },

  // ── Devarim ───────────────────────────────────────────────
  { canonical: 'devarim',           variants: ['devarim','dewarims','dévarim'] },
  { canonical: 'waethanan',         variants: ['waethanan','vaetchanan','waetchanan','va\'etchanan','waéthanan'] },
  { canonical: 'ekev',              variants: ['ekev','eikev','éké','ekev'] },
  { canonical: 'reeh',              variants: ['reeh','re\'eh','réé','re\'e'] },
  { canonical: 'choftim',           variants: ['choftim','shoftim','chofetim','choftim'] },
  { canonical: 'ki_tetse',          variants: ['ki tetse','ki-tetse','ki tetze','ki-tetze','ki tetzei','kitetse'] },
  { canonical: 'ki_tavo',           variants: ['ki tavo','ki-tavo','ki tavo','kitavo'] },
  { canonical: 'nitsavim',          variants: ['nitsavim','nitzavim','nitsavim'] },
  { canonical: 'wayelekh',          variants: ['wayelekh','vayeilech','wayelek','vayelech'] },
  { canonical: 'nitsavim_wayelekh', variants: ['nitsavim-wayelekh','nitsavim wayelekh','nitzavim-vayeilech','nitzavim vayeilech'] },
  { canonical: 'haazinou',          variants: ['haazinou','haazinu','haazino','haazinou'] },
  { canonical: 'vzot_habracha',     variants: ['vzot habracha','vezot habracha','wzot habracha'] },
];

// ============================================================
// Map de mots-clés religieux → tag normalisé
// ============================================================
export const KEYWORD_MAP = {
  // === Textes & livres ===
  'tehilim': 'tehilim', 'psaumes': 'tehilim', 'psalm': 'tehilim',
  'talmud': 'talmud', 'michna': 'michna', 'mishnah': 'michna',
  'zohar': 'zohar', 'kabbalah': 'kabbalah', 'kabbale': 'kabbalah',
  'guemara': 'guemara', 'gemara': 'guemara',
  'torah': 'torah', 'tanakh': 'tanakh',
  'messilat yesharim': 'messilat_yesharim',
  'choulhan aroukh': 'choulhan_aroukh', 'shulchan aruch': 'choulhan_aroukh',

  // === Halakha générale ===

  'minhag': 'minhag', 'coutume': 'minhag',
  'hazaka': 'hazaka', 'hezkat': 'hazaka', 'presomption': 'hazaka',

  // === Cacheroute & Chéhita ===
  'chehita': 'chehita', 'shehita': 'chehita', 'schechita': 'chehita',
  'shohet': 'chehita', 'shochet': 'chehita',
  'kacher': 'cacheroute', 'kasher': 'cacheroute', 'casher': 'cacheroute',
  'cacheroute': 'cacheroute', 'kashrut': 'cacheroute',
  'treif': 'cacheroute', 'treyf': 'cacheroute',
  'nevelah': 'nevelah', 'nevela': 'nevelah',
  'matsa': 'matsa', 'matzah': 'matsa', 'matzot': 'matsa',
  'volaille': 'volaille', 'poulet': 'volaille',
  'basar': 'basar_behalav', 'halav': 'basar_behalav',

  // === Statuts de personnes ===
  'koutim': 'koutim', 'coutim': 'koutim', 'samaritains': 'koutim',
  'goy': 'goy', 'goym': 'goy', 'non-juif': 'goy',
  'mumar': 'mumar', 'apostat': 'mumar',
  'leteavone': 'mumar', 'leachavion': 'mumar',
  'epikoros': 'epikoros',
  'avoda zara': 'avoda_zara', 'idolatrie': 'avoda_zara', 'idolâtrie': 'avoda_zara',
  'mechalel chabbat': 'chabbat',

  // === Concepts éthiques & spirituels (existants) ===
  'hinoukh': 'hinoukh', 'education': 'hinoukh', 'éducation': 'hinoukh',
  'techouva': 'techouva', 'teshuvah': 'techouva', 'repentir': 'techouva',
  'tefila': 'tefila', 'prière': 'tefila', 'priere': 'tefila',
  'chabbat': 'chabbat', 'shabbat': 'chabbat',
  'pessah': 'pessah', 'roch hachana': 'roch_hachana',
  'yom kippour': 'yom_kippour', 'soukkot': 'soukkot',
  'emounah': 'emounah', 'foi': 'emounah',
  'bitahon': 'bitahon', 'confiance': 'bitahon',
  'tsedaka': 'tsedaka', 'charité': 'tsedaka',
  'hachem': 'hachem', 'dieu': 'hachem',
  'mitzvah': 'mitzvot', 'mitzvot': 'mitzvot',
  'niddah': 'niddah', 'mikve': 'mikve',
  'kiddouch hachem': 'kiddouch_hachem', 'hilloul hachem': 'hilloul_hachem',
};

// ============================================================
// Fonction utilitaire : normalise une string → slug
// ============================================================
function normalize(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')   // retire accents
    .replace(/[''`]/g, '')             // retire apostrophes
    .trim();
}

// ============================================================
// Fonction principale d'extraction des tags
// ============================================================

export function generateAutoTags(name = '', summary = '') {
  const tags = new Set();
  const nameNorm    = normalize(name);
  const summaryNorm = normalize(summary);
  const combined    = `${nameNorm} ${summaryNorm}`;

  // 1. Parashiot
  for (const { canonical, variants } of PARASHA_ENTRIES) {
    for (const v of variants) {
      const vNorm = normalize(v);
      if (nameNorm.includes(vNorm) || combined.includes(vNorm)) {
        tags.add(canonical);
        break;
      }
    }
  }

  // 2. Mots-clés du dictionnaire
  for (const [keyword, tag] of Object.entries(KEYWORD_MAP)) {
    if (combined.includes(normalize(keyword))) {
      tags.add(tag);
    }
  }

  // 3. Références textuelles (ex: "Guemara 15b")
  const refMatches = combined.matchAll(/(tehilim|guemara|michna|talmud)\s+(\d+[ab]?)/gi);
  for (const m of refMatches) {
    tags.add(normalize(`${m[1]}_${m[2]}`));
  }

  // 4. Patterns regex sur le texte brut (non normalisé)
  const raw = `${name} ${summary}`;
  const regexPatterns = [
    { re: /chehita|shehita|schechita/i,           tag: 'chehita' },
    { re: /kacher|kasher|casher/i,                tag: 'cacheroute' },
    { re: /avoda.?zara/i,                         tag: 'avoda_zara' },
    { re: /leteavone|l[eé]tavon/i,                tag: 'mumar' },
    { re: /hazaka|h[eé]zkat/i,                    tag: 'hazaka' },
    { re: /koutim|coutim/i,                       tag: 'koutim' },
    { re: /matsa|matzah/i,                        tag: 'matsa' },
    { re: /nevelah|nevela/i,                      tag: 'nevelah' },
  ];

  for (const { re, tag } of regexPatterns) {
    if (re.test(raw)) tags.add(tag);
  }

  return [...tags].join(', ');
}
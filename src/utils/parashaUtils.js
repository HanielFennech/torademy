import { HDate, Sedra } from '@hebcal/core';

const PARASHA_TAG_MAP = {
  'Bereshit': ['bereshith'],
  'Noach': ['noah'],
  'Lech-Lecha': ['lech', 'lechlecha'],
  'Vayera': ['wayera'],
  'Chayei Sara': ['chayesara', 'chayei'],
  'Toldot': ['toledoth'],
  'Vayetzei': ['wayetse'],
  'Vayeshev': ['wayechev', 'wayeshev'],
  'Miketz': ['mikets'],
  'Vayigash': ['wayigach'],
  'Vayechi': ['wayehi'],
  'Shemot': ['chemoth'],
  'Vaera': ['waera'],
  'Bo': ['bo'],
  'Beshalach': ['bechalah'],
  'Yitro': ['yitro'],
  'Mishpatim': ['michpatim'],
  'Terumah': ['terouma'],
  'Tetzaveh': ['tetsaweh'],
  'Ki Tisa': ['kitisa'],
  'Vayakhel': ['wayakhel'],
  'Pekudei': ['pekoudei'],
  'Vayikra': ['wayikra'],
  'Tzav': ['tsaw'],
  'Shmini': ['chemini'],
  'Tazria': ['tazria'],
  'Metzora': ['metzora'],
  'Achrei Mot': ['aharei'],
  'Kedoshim': ['kedoshim', 'kedouchim'],
  'Emor': ['emor'],
  'Behar': ['behar'],
  'Bechukotai': ['behoukotai'],
  'Bamidbar': ['bemidbar'],
  'Nasso': ['nasso'],
  "Beha'alotcha": ['behaalotekha'],
  "Sh'lach": ['shelah'],
  'Korach': ['korah'],
  'Chukat': ['houkath'],
  'Balak': ['balak'],
  'Pinchas': ['pinehas'],
  'Matot': ['matoth'],
  'Masei': ['massei'],
  'Devarim': ['devarim'],
  'Vaetchanan': ['waethanan'],
  'Eikev': ['ekev'],
  "Re'eh": ['reeh'],
  'Shoftim': ['choftim'],
  'Ki Tavo': ['kitavo'],
  'Ki Teitzei': ['kiteitzei'],
  'Nitzavim': ['nitsavim'],
  'Vayeilech': ['vayeilech'],
  "Ha'azinu": ['haazinou'],
  'Vezot HaBracha': ['vezothabracha'],
};

export function getCurrentParashaTags() {
  try {
    const today = new HDate(new Date());
    const sedra = new Sedra(today.getFullYear());
    const lookup = sedra.lookup(today);

    if (!lookup || lookup.chag || !lookup.parsha) return [];

    const allTags = [];
    for (const parshaName of lookup.parsha) {
      const tags = PARASHA_TAG_MAP[parshaName];
      if (tags) allTags.push(...tags);
    }

    return allTags;
  } catch {
    return [];
  }
}

import { bySlug, low, rune, RUNES } from './runes';

/** Who tells it. The same ten as in the other Fortune Machines, with the cartridge's own voice and a straight one. The stones and what they stand for are the same in all of them. */
export const VOICES = {
  house: { label: 'House voice', by: '' },
  straight: { label: 'Straight, no jokes', by: 'Told straight.' },
  pirate: { label: 'Pirate captain', by: 'Told by a pirate captain.' },
  bard: { label: 'Shakespearean player', by: 'Told by a Shakespearean player.' },
  bubble: { label: 'Bubblegum bestie', by: 'Told by a bubblegum bestie.' },
  professor: { label: 'Emeritus professor', by: 'Told by an emeritus professor.' },
  politician: { label: 'Campaigning politician', by: 'Told by a campaigning politician.' },
  noir: { label: 'Noir detective', by: 'Told by a noir detective.' },
  grandma: { label: 'Loving grandmother', by: 'Told by a loving grandmother.' },
  sportscaster: { label: 'Sports commentator', by: 'Told by a sports commentator.' },
  robot: { label: 'Extremely literal robot', by: 'Told by an extremely literal robot.' },
  dj: { label: 'Late-night cosmic DJ', by: 'Told by a late-night cosmic DJ.' },
};
export type Voice = keyof typeof VOICES;
export const voiced = (v: unknown): v is Voice => typeof v === 'string' && Object.hasOwn(VOICES, v);

/** What the runes stand for, and which ones stand for it. The same letter in two rows does not always mean the same: Ur is an ox in one and drizzle in another. */
export const MEANINGS: Record<string, number[]> = Object.fromEntries(`
wealth elder-fehu younger-fe saxon-feoh
ox elder-uruz saxon-ur
drizzle younger-ur
giant elder-thurisaz younger-thurs
thorn saxon-thorn
message elder-ansuz saxon-os
rivermouth younger-oss
ride elder-raido younger-reid saxon-rad
sore elder-kauna younger-kaun
torch saxon-cen
gift elder-gebo saxon-gyfu
joy elder-wunjo saxon-wynn
hail elder-hagalaz younger-hagall saxon-haegl
need elder-naudiz younger-naud saxon-nyd
ice elder-isaz younger-is saxon-is
harvest elder-jera younger-ar saxon-ger
yew elder-eihwaz younger-yr saxon-eoh
unknown elder-pertho saxon-peorth
elk elder-algiz
sedge saxon-eolhx
sun elder-sowilo younger-sol saxon-sigel
promise elder-tiwaz younger-tyr
star saxon-tir
birch elder-berkanan younger-bjarkan saxon-beorc
horse elder-ehwaz saxon-eh
person elder-mannaz younger-madr saxon-mann
water elder-laguz younger-logr saxon-lagu
seed elder-ingwaz
leaving saxon-ing
home elder-othala saxon-ethel
day elder-dagaz saxon-daeg
oak saxon-ac
ash saxon-aesc
bow saxon-yr
muddle saxon-ior
ending saxon-ear`.trim().split('\n').map((l) => { const [k, ...at] = l.split(' '); return [k!, at.map(bySlug)]; }));
const OF = RUNES.map((_, n) => Object.keys(MEANINGS).find((k) => MEANINGS[k]!.includes(n))!);

/** A voice is a text file. Each line is a meaning, and what it says in the three places: how it is, the snag, and something to try. Then there is a line for two stones together, and one for the gap. */
export const parse = (text: string): Record<string, string[]> => Object.fromEntries(text.split('\n').filter((l) => l.trim()).map((l) => { const i = l.indexOf(': '); return [l.slice(0, i), l.slice(i + 2).split(' | ').map((t) => t.trim())]; }));
const files = import.meta.glob<string>('./voices/*.txt', { query: '?raw', import: 'default', eager: true });
const ALL = Object.fromEntries(Object.entries(files).map(([path, text]) => [path.slice(9, -4), parse(text)]));

export interface Words { says: (n: number, place: number) => string; pair: (a: number, b: number) => string; gap: (where: string) => string }
const house: Words = {
  says: (n, place) => rune(n).says[place]!,
  pair: (a, b) => `${rune(a).thing} ${rune(b).sort}.`,
  gap: (where) => `Nothing landed face up ${where}. What had you hoped to see there?`,
};
const plain = (n: number) => `${rune(n).name} (${low(rune(n).means)})`;
/** What a voice says. The cartridge has a line of its own for every rune, and the others have one for every meaning. */
export function voice(v: Voice): Words {
  const w = ALL[v]; if (!w) return house;
  return {
    says: (n, place) => w[OF[n]!]![place]!,
    pair: (a, b) => w['pair']![0]!.replace('{pair}', () => low(`${rune(a).thing} ${rune(b).sort}`)).replace('{a}', () => plain(a)).replace('{b}', () => plain(b)),
    gap: (where) => w['gap']![0]!.replace('{where}', where),
  };
}

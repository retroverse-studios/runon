import words from './words.json';

/** A rune, with the cartridge's words. `lines` are its strokes, on a grid 7 across and 13 down. */
export interface Rune { name: string; letter: string; means: string; lines: number[][][]; says: string[]; old: string; now: string; thing: string; sort: string; verses: { tongue: string; lines: string[] }[]; misused?: boolean }
export interface Bag { name: string; made: string; about: string; first: number; count: number }
export const RUNES = words.runes as Rune[], BAGS = words.bags as Bag[];
export const rune = (n: number) => RUNES[n]!;
export const bagOf = (n: number) => BAGS.findIndex((b) => n >= b.first && n < b.first + b.count);
/** Its place in its row, from 1. */
export const placeOf = (n: number) => n - BAGS[bagOf(n)]!.first + 1;
export const low = (t: string) => (/^(Ing|Tyr)\b/.test(t) ? t : t[0]!.toLowerCase() + t.slice(1));

/** The address of a rune's own page. Three names are in two rows, so the row is in it. */
export const ROWS = ['elder', 'younger', 'saxon'];
export const slug = (n: number) => `${ROWS[bagOf(n)]}-${rune(n).name.toLowerCase()}`;
export const bySlug = (t: string) => RUNES.findIndex((_, n) => slug(n) === t);

/** The same letter in the other rows, where scholars agree that it is. In the order Elder, Younger, Anglo-Saxon. */
const KIN = 'fehu fe feoh, uruz ur ur, thurisaz thurs thorn, ansuz oss os, raido reid rad, kauna kaun cen, gebo - gyfu, wunjo - wynn, hagalaz hagall haegl, naudiz naud nyd, isaz is is, jera ar ger, eihwaz - eoh, pertho - peorth, algiz - eolhx, sowilo sol sigel, tiwaz tyr tir, berkanan bjarkan beorc, ehwaz - eh, mannaz madr mann, laguz logr lagu, ingwaz - ing, othala - ethel, dagaz - daeg'
  .split(', ').map((l) => l.split(' ').map((t, i) => (t === '-' ? -1 : bySlug(`${ROWS[i]}-${t}`))));
export const kin = (n: number) => (KIN.find((k) => k.includes(n)) ?? []).filter((k) => k >= 0 && k !== n);
export const kinned = KIN;

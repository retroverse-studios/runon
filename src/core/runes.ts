import words from './words.json';

/** A rune, with the cartridge's words. `lines` are its strokes, on a grid 7 across and 13 down. */
export interface Rune { name: string; letter: string; means: string; lines: number[][][]; says: string[]; old: string; now: string; thing: string; sort: string; misused?: boolean }
export interface Bag { name: string; made: string; about: string; first: number; count: number }
export const RUNES = words.runes as Rune[], BAGS = words.bags as Bag[];
export const rune = (n: number) => RUNES[n]!;
export const bagOf = (n: number) => BAGS.findIndex((b) => n >= b.first && n < b.first + b.count);
/** Its place in its row, from 1. */
export const placeOf = (n: number) => n - BAGS[bagOf(n)]!.first + 1;
export const low = (t: string) => (/^(Ing|Tyr)\b/.test(t) ? t : t[0]!.toLowerCase() + t.slice(1));

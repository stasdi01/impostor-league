import type { WordEntry } from '@/game';

import basketballJson from './basketball.json';
import footballJson from './football.json';

/**
 * The word bank that ships with the app. The JSON files are checked by
 * `npm run validate:words`, so they can be treated as WordEntry lists here.
 */
export const footballWords = footballJson as WordEntry[];
export const basketballWords = basketballJson as WordEntry[];

/** Every word, both sports. This is what the engine receives as `words`. */
export const allWords: readonly WordEntry[] = [...footballWords, ...basketballWords];

import type { Sport, WordCategory, WordEntry } from '@/game';

import { normalizeText, textTokens, wordCount } from './text';

export type PoolName = `${Sport}/${WordCategory}`;

/** Minimum pool sizes for V1 (PRD 7.1). */
export const POOL_MINIMUMS: Record<PoolName, number> = {
  'football/player': 200,
  'football/club': 100,
  'basketball/player': 150,
  'basketball/club': 50,
};

const SPORTS: readonly Sport[] = ['football', 'basketball'];
const CATEGORIES: readonly WordCategory[] = ['player', 'club'];
const ID_PREFIX: Record<Sport, string> = { football: 'fb', basketball: 'bb' };
const CATEGORY_PREFIX: Record<WordCategory, string> = { player: 'p', club: 'c' };
/** Name parts shorter than this ("FC", "de") may appear in hints. */
const MIN_NAME_PART_LENGTH = 3;

export type WordBankFiles = {
  football: readonly unknown[];
  basketball: readonly unknown[];
};

export type ValidateOptions = {
  /** Check pool sizes against these minimums. Leave out to skip the check. */
  minimums?: Record<PoolName, number>;
};

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isWordEntry(value: unknown): value is WordEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.name === 'string' &&
    SPORTS.includes(entry.sport as Sport) &&
    CATEGORIES.includes(entry.category as WordCategory) &&
    isStringList(entry.hints) &&
    isStringList(entry.decoys)
  );
}

function hasDuplicates(values: readonly string[]): boolean {
  return new Set(values).size !== values.length;
}

function checkEntry(entry: WordEntry, byId: ReadonlyMap<string, WordEntry>): string[] {
  const problems: string[] = [];
  const label = entry.id;
  const prefix = `${ID_PREFIX[entry.sport]}-${CATEGORY_PREFIX[entry.category]}-`;

  if (!/^[a-z]{2}-[pc]-[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.id) || !entry.id.startsWith(prefix)) {
    problems.push(`${label}: id must look like "${prefix}name-in-lowercase"`);
  }
  if (entry.name.trim().length === 0 || entry.name !== entry.name.trim().replace(/\s+/g, ' ')) {
    problems.push(`${label}: name must not be blank or have extra spaces`);
  }

  if (entry.hints.length < 2 || entry.hints.length > 3) {
    problems.push(`${label}: needs 2-3 hints, has ${entry.hints.length}`);
  }
  if (hasDuplicates(entry.hints.map(normalizeText))) {
    problems.push(`${label}: has the same hint twice`);
  }
  const nameParts = new Set(
    textTokens(entry.name).filter((part) => part.length >= MIN_NAME_PART_LENGTH),
  );
  for (const hint of entry.hints) {
    const words = wordCount(hint);
    if (words < 1 || words > 3) {
      problems.push(`${label}: hint "${hint}" must have 1-3 words`);
    }
    const leaked = textTokens(hint).find((token) => nameParts.has(token));
    if (leaked !== undefined) {
      problems.push(`${label}: hint "${hint}" contains "${leaked}" from the name`);
    }
  }

  if (entry.decoys.length < 2 || entry.decoys.length > 4) {
    problems.push(`${label}: needs 2-4 decoys, has ${entry.decoys.length}`);
  }
  if (hasDuplicates(entry.decoys)) {
    problems.push(`${label}: has the same decoy twice`);
  }
  for (const decoyId of entry.decoys) {
    const decoy = byId.get(decoyId);
    if (decoy === undefined) {
      problems.push(`${label}: decoy "${decoyId}" does not exist`);
    } else if (decoy.id === entry.id) {
      problems.push(`${label}: cannot be its own decoy`);
    } else if (decoy.sport !== entry.sport || decoy.category !== entry.category) {
      problems.push(`${label}: decoy "${decoyId}" must have the same sport and category`);
    }
  }

  return problems;
}

/**
 * Checks the word bank against PRD 7.4 and returns every problem found.
 * An empty list means the word bank is valid.
 */
export function validateWordBank(files: WordBankFiles, options: ValidateOptions = {}): string[] {
  const problems: string[] = [];
  const entries: WordEntry[] = [];

  for (const sport of SPORTS) {
    files[sport].forEach((value, index) => {
      if (!isWordEntry(value)) {
        problems.push(`${sport}.json item ${index + 1}: is not a valid word entry`);
      } else if (value.sport !== sport) {
        problems.push(`${value.id}: is in ${sport}.json but its sport is ${value.sport}`);
      } else {
        entries.push(value);
      }
    });
  }

  const byId = new Map<string, WordEntry>();
  const namesBySport = new Map<string, string>();
  for (const entry of entries) {
    if (byId.has(entry.id)) {
      problems.push(`${entry.id}: id is used more than once`);
    }
    byId.set(entry.id, entry);

    const nameKey = `${entry.sport}:${normalizeText(entry.name)}`;
    const other = namesBySport.get(nameKey);
    if (other !== undefined) {
      problems.push(`${entry.id}: name "${entry.name}" is also used by ${other}`);
    }
    namesBySport.set(nameKey, entry.id);
  }

  for (const entry of entries) {
    problems.push(...checkEntry(entry, byId));
  }

  if (options.minimums !== undefined) {
    for (const [pool, minimum] of Object.entries(options.minimums)) {
      const count = entries.filter((entry) => `${entry.sport}/${entry.category}` === pool).length;
      if (count < minimum) {
        problems.push(`${pool}: has ${count} words, needs at least ${minimum}`);
      }
    }
  }

  return problems;
}

/** A function that returns a number in [0, 1). Always passed in, so tests can use a fixed seed. */
export type Random = () => number;

export type Sport = 'football' | 'basketball';

/** What a single word is. */
export type WordCategory = 'player' | 'club';

/** What the group chose in Setup. Mix = players and clubs of the selected sport. */
export type SetupCategory = 'players' | 'clubs' | 'mix';

export type Mode = 'impostor' | 'different-player';

export type WordEntry = {
  id: string;
  name: string;
  sport: Sport;
  category: WordCategory;
  hints: string[];
  /** Ids of other entries with the same sport and category. */
  decoys: string[];
};

export type Setup = {
  /** Player names in seating order. */
  players: string[];
  sport: Sport;
  category: SetupCategory;
  mode: Mode;
  impostorCount: number;
};

/** One word pool per sport and setup category, e.g. `football/mix`. */
export type PoolKey = `${Sport}/${SetupCategory}`;

export type History = {
  /** Word ids already used in each pool since it last reset. */
  usedWordIds: Partial<Record<PoolKey, string[]>>;
  /** Name of the player who started the previous round. */
  lastStarter: string | null;
};

/** What one player sees on their card. */
export type Card =
  /** Impostor mode, crewmate: the secret word. */
  | { player: string; type: 'crewmate'; word: string }
  /** Impostor mode, impostor: only the hint. */
  | { player: string; type: 'impostor'; hint: string }
  /** Different player mode: every card looks the same; impostors get the decoy. */
  | { player: string; type: 'word'; word: string };

export type Round = {
  mode: Mode;
  sport: Sport;
  category: SetupCategory;
  /** The real word everyone except the impostors gets. */
  word: WordEntry;
  /** Impostor mode only: the hint every impostor sees. */
  hint: string | null;
  /** Different player mode only: the word every impostor sees. */
  decoy: WordEntry | null;
  /** Impostor names in seating order. */
  impostors: string[];
  starter: string;
  /** One card per player, in seating order. */
  cards: Card[];
};

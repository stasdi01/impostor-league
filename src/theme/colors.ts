/** Color tokens from PRD 6.1 (dark theme only). The only place colors are defined. */
export const colors = {
  bg: '#1C1B1A',
  surface: '#2A2927',
  border: '#3A3936',
  text: '#F5F2EC',
  textMuted: '#A8A49C',
  accent: '#F26B1D',
  onAccent: '#1C1B1A',
  crewCard: '#FAF3E6',
  crewCardText: '#1C1B1A',
  crewCardLabel: '#5E513B',
  impostor: '#5B3FD1',
  onImpostor: '#FFFFFF',
  onImpostorLabel: '#DCD4FB',
  /** Dashed border of the "+ Add" player chip. */
  addChipBorder: '#6E6A63',
  /** "Crewmate" badge on the revealed crewmate card. */
  crewBadge: '#EADFC9',
  onCrewBadge: '#4D3F27',
  /** Hint pill on the impostor card: white at 16% over the impostor purple. */
  impostorHintPill: '#FFFFFF29',
  /** Dims the screen behind a dialog: black at 70%. */
  scrim: '#000000B3',
  /** Error messages. Soft red, kept apart from the orange accent, which means "go". */
  error: '#F87171',
  /** Track of a switch that is off, on the surface card. */
  switchTrackOff: '#7D7870',
} as const;

export type ColorToken = keyof typeof colors;

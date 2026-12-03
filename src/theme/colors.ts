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
} as const;

export type ColorToken = keyof typeof colors;

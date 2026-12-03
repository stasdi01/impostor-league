export type SetupErrorCode =
  | 'TOO_FEW_PLAYERS'
  | 'TOO_MANY_PLAYERS'
  | 'EMPTY_NAME'
  | 'NAME_TOO_LONG'
  | 'DUPLICATE_NAME'
  | 'INVALID_IMPOSTOR_COUNT'
  | 'TOO_FEW_IMPOSTORS'
  | 'TOO_MANY_IMPOSTORS';

/** Thrown when a setup can't be played. `code` says exactly why. */
export class InvalidSetupError extends Error {
  readonly code: SetupErrorCode;

  constructor(code: SetupErrorCode, message: string) {
    super(message);
    this.name = 'InvalidSetupError';
    this.code = code;
  }
}

export type WordBankErrorCode = 'EMPTY_POOL' | 'NO_WORDS_WITH_HINTS' | 'NO_WORDS_WITH_DECOYS';

/** Thrown when the word bank has no usable word for a round. `code` says exactly why. */
export class WordBankError extends Error {
  readonly code: WordBankErrorCode;

  constructor(code: WordBankErrorCode, message: string) {
    super(message);
    this.name = 'WordBankError';
    this.code = code;
  }
}

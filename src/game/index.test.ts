import * as engine from './index';

describe('engine public API', () => {
  it('exports the functions the app uses', () => {
    expect(typeof engine.createRound).toBe('function');
    expect(typeof engine.maxImpostors).toBe('function');
    expect(typeof engine.clampImpostorCount).toBe('function');
    expect(typeof engine.impostorRange).toBe('function');
    expect(typeof engine.checkPlayerName).toBe('function');
    expect(typeof engine.validateSetup).toBe('function');
    expect(typeof engine.pickStarter).toBe('function');
    expect(typeof engine.shuffle).toBe('function');
    expect(engine.InvalidSetupError).toBeDefined();
    expect(engine.WordBankError).toBeDefined();
  });
});

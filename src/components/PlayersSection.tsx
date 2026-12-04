import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { MAX_PLAYERS } from '@/game';
import { useSetupStore } from '@/store/setupStore';

import { PlayerNameDialog } from './PlayerNameDialog';

/** Grows a chip's tap area to 44 points tall without changing how it looks (PRD 6.5). */
const chipHitSlop = { top: 6, bottom: 6, left: 2, right: 2 };

type Editing = { kind: 'add' } | { kind: 'rename'; index: number };

/** Setup: the player chips in seating order, "+ Add", and tap a chip to rename or remove it (PRD 5.2). */
export function PlayersSection() {
  const players = useSetupStore((state) => state.players);
  const addPlayer = useSetupStore((state) => state.addPlayer);
  const renamePlayer = useSetupStore((state) => state.renamePlayer);
  const removePlayer = useSetupStore((state) => state.removePlayer);
  const [savedFromLastTime] = useState(() => players.length > 0);
  const [editing, setEditing] = useState<Editing | null>(null);

  const close = () => setEditing(null);

  return (
    <View>
      <View className="mb-3 flex-row items-baseline justify-between">
        <Text className="font-body-regular text-label text-text-muted">
          Players · {players.length}
        </Text>
        {savedFromLastTime && (
          <Text className="font-body-regular text-caption text-text-muted">
            Saved from last time
          </Text>
        )}
      </View>

      <View className="flex-row flex-wrap gap-x-2 gap-y-3">
        {players.map((name, index) => (
          <Pressable
            key={name}
            role="button"
            aria-label={name}
            accessibilityHint="Rename or remove this player"
            hitSlop={chipHitSlop}
            onPress={() => setEditing({ kind: 'rename', index })}
            className="rounded-pill border border-transparent bg-surface px-4 py-2 active:opacity-80"
          >
            <Text className="font-body-regular text-body-sm text-text">{name}</Text>
          </Pressable>
        ))}
        {players.length < MAX_PLAYERS && (
          <Pressable
            role="button"
            aria-label="Add player"
            hitSlop={chipHitSlop}
            onPress={() => setEditing({ kind: 'add' })}
            className="rounded-pill border border-dashed border-add-chip-border px-4 py-2 active:opacity-80"
          >
            <Text className="font-body-regular text-body-sm text-text">+ Add</Text>
          </Pressable>
        )}
      </View>

      {editing?.kind === 'add' && <PlayerNameDialog onSave={addPlayer} onClose={close} />}
      {editing?.kind === 'rename' && (
        <PlayerNameDialog
          initialName={players[editing.index]}
          onSave={(name) => renamePlayer(editing.index, name)}
          onRemove={() => {
            removePlayer(editing.index);
            close();
          }}
          onClose={close}
        />
      )}
    </View>
  );
}

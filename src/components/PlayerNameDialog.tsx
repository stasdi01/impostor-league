import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { MAX_NAME_LENGTH } from '@/game';
import type { PlayerChangeProblem } from '@/store/setupStore';
import { colors } from '@/theme';

import { Button } from './Button';

const problemMessages: Record<PlayerChangeProblem, string> = {
  EMPTY_NAME: 'Enter a name.',
  NAME_TOO_LONG: `Use ${MAX_NAME_LENGTH} characters or fewer.`,
  DUPLICATE_NAME: 'Someone in the group already has this name.',
  TOO_MANY_PLAYERS: 'The group is full.',
};

type PlayerNameDialogProps = {
  /** The current name when renaming; leave out to add a new player. */
  initialName?: string;
  /** Saves the name. Returns the problem to show, or null when it was saved. */
  onSave: (name: string) => PlayerChangeProblem | null;
  /** Only when renaming: removes the player. */
  onRemove?: () => void;
  onClose: () => void;
};

/**
 * Dialog to add a player, or to rename or remove one (PRD 5.2).
 * Not in the design canvas; built from the theme tokens.
 */
export function PlayerNameDialog({
  initialName,
  onSave,
  onRemove,
  onClose,
}: PlayerNameDialogProps) {
  const isRename = initialName !== undefined;
  const [name, setName] = useState(initialName ?? '');
  const [problem, setProblem] = useState<PlayerChangeProblem | null>(null);

  const save = () => {
    const result = onSave(name);
    setProblem(result);
    if (result === null) {
      onClose();
    }
  };

  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-center bg-scrim px-6"
      >
        <Pressable
          aria-label="Close"
          className="absolute bottom-0 left-0 right-0 top-0"
          onPress={onClose}
        />
        <View className="rounded-resultBox bg-surface p-5">
          <Text role="heading" className="font-heading-bold text-title-sm text-text">
            {isRename ? 'Edit player' : 'Add player'}
          </Text>
          <TextInput
            aria-label="Player name"
            value={name}
            onChangeText={(text) => {
              setName(text);
              setProblem(null);
            }}
            onSubmitEditing={save}
            placeholder="Name"
            placeholderTextColor={colors.textMuted}
            autoFocus
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            submitBehavior="submit"
            className="mt-4 h-12 rounded-segment border border-border bg-bg px-4 font-body-regular text-body-lg text-text"
          />
          {problem !== null && (
            <Text role="alert" className="mt-2 font-body-medium text-label text-error">
              {problemMessages[problem]}
            </Text>
          )}
          <View className="mt-5 flex-row gap-3">
            <View className="flex-1">
              {isRename && onRemove ? (
                <Button label="Remove" variant="secondary" onPress={onRemove} />
              ) : (
                <Button label="Cancel" variant="secondary" onPress={onClose} />
              )}
            </View>
            <View className="flex-1">
              <Button label={isRename ? 'Save' : 'Add'} onPress={save} />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

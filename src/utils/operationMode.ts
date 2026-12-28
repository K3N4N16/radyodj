import { AppOperationMode } from '../types/radio';
import { LobbyCommandType } from './botHelpers';

export function resolveOperationMode(mode?: AppOperationMode): AppOperationMode {
  if (mode === 'sohbet' || mode === 'yayin' || mode === 'yayin_sohbet') {
    return mode;
  }
  return 'yayin_sohbet';
}

export function isBroadcastModuleEnabled(mode?: AppOperationMode): boolean {
  return resolveOperationMode(mode) !== 'sohbet';
}

export function isLobbyChatModuleEnabled(mode?: AppOperationMode): boolean {
  return resolveOperationMode(mode) !== 'yayin';
}

const YAYIN_MODE_BLOCKED_COMMANDS = new Set<LobbyCommandType>([
  'ai_mention',
  'topic_create',
  'personality_mode',
  'joke',
  'shoutout',
  'word_chain',
  'word_builder',
  'word_game_stop',
  'would_you_rather',
  'truth_dare',
  'dice',
  'luck',
  'profile',
  'leaderboard',
  'duel',
  'help',
  'applause',
]);

export function evaluateCommandForOperationMode(
  commandType: LobbyCommandType,
  arg: string,
  mode?: AppOperationMode
): {
  allowed: boolean;
  reason?: string;
} {
  const opMode = resolveOperationMode(mode);
  const trimmedArg = (arg || '').trim().toLocaleLowerCase('tr-TR');

  if (opMode === 'sohbet') {
    if (commandType === 'play' || commandType === 'dedicate') {
      return {
        allowed: false,
        reason: 'Sohbet Modunda şarkı isteği, şarkı arama, çalma ve anons devre dışıdır.',
      };
    }
    if (commandType === 'ai_mention' && /^(çal|cal|istek|aç|ac)$/i.test(trimmedArg)) {
      return {
        allowed: false,
        reason: 'Sohbet Modunda şarkı isteği komutu kapalıdır.',
      };
    }
    return { allowed: true };
  }

  if (opMode === 'yayin') {
    if (YAYIN_MODE_BLOCKED_COMMANDS.has(commandType)) {
      return {
        allowed: false,
        reason: 'Yayın Modunda genel sohbet ve oyun komutları kapalıdır (istek ve sıra bildirimleri aktiftir).',
      };
    }
    return { allowed: true };
  }

  return { allowed: true };
}

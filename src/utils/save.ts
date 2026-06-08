import { useGameStore } from '../stores/gameStore';
import type { GameState } from '../stores/gameStore';

const SAVE_KEY = 'crab-knight-save';

const SAVE_FIELDS: (keyof GameState)[] = [
  'bubbles',
  'equipment',
  'stats',
  'stageLevel',
  'stageProgress',
  'arena',
  'seasonRewards',
  'gameStartTime',
  'lastOnlineTime',
  'currentGameDay',
  'currentSeason',
];

export function saveGame(): void {
  const state = useGameStore.getState();
  const data: Record<string, unknown> = {};
  for (const key of SAVE_FIELDS) {
    data[key] = state[key];
  }
  data.lastOnlineTime = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

export function loadGame(): boolean {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    useGameStore.getState().loadSave(data);
    return true;
  } catch {
    return false;
  }
}

export function hasSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY);
}

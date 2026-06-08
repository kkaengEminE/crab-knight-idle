import { create } from 'zustand';

export interface Equipment {
  clawLevel: number;
  shellLevel: number;
}

export interface Stats {
  hpLevel: number;
  strLevel: number;
}

export interface ArenaRecord {
  currentStreak: number;
  bestStreak: number;
  seasonPoints: number;
  lastFightGameDay: number;
}

export interface SeasonReward {
  rank: number;
  clawBonus: number;
  shellBonus: number;
  seasonNumber: number;
}

export interface GameState {
  screen: 'title' | 'stage' | 'town' | 'hunting' | 'arena';
  bubbles: number;
  equipment: Equipment;
  stats: Stats;
  stageLevel: number;
  stageProgress: number;
  bossHp: number;
  bossMaxHp: number;
  isBossFight: boolean;
  arena: ArenaRecord;
  seasonRewards: SeasonReward[];
  gameStartTime: number;
  lastOnlineTime: number;
  currentGameDay: number;
  currentSeason: number;

  setScreen: (screen: GameState['screen']) => void;
  addBubbles: (amount: number) => void;
  spendBubbles: (amount: number) => boolean;
  upgradeEquipment: (type: 'claw' | 'shell') => boolean;
  upgradeStat: (type: 'hp' | 'str') => boolean;
  advanceStage: () => void;
  setStageProgress: (progress: number) => void;
  setBoss: (hp: number) => void;
  damageBoss: (damage: number) => void;
  recordArenaFight: (won: boolean, gameDay: number) => void;
  claimOfflineReward: () => number;
  updateGameTime: () => void;
  resetSeason: () => void;
  loadSave: (data: Partial<GameState>) => void;
}

const UPGRADE_BASE_COST = 10;
const COST_MULTIPLIER = 1.5;

function getUpgradeCost(level: number): number {
  return Math.floor(UPGRADE_BASE_COST * Math.pow(COST_MULTIPLIER, level));
}

export function getAttack(state: { equipment: Equipment; stats: Stats }): number {
  return 5 + state.equipment.clawLevel * 3 + state.stats.strLevel * 2;
}

export function getDefense(state: { equipment: Equipment }): number {
  return 2 + state.equipment.shellLevel * 2;
}

export function getMaxHp(state: { stats: Stats }): number {
  return 50 + state.stats.hpLevel * 10;
}

export function getBubbleRate(state: { stageLevel: number; equipment: Equipment }): number {
  return 1 + state.stageLevel * 0.5 + state.equipment.clawLevel * 0.3;
}

export function getHuntingFee(stageLevel: number): number {
  return Math.floor(20 + stageLevel * 5);
}

export function getHuntingRewardMultiplier(): number {
  return 3;
}

export { getUpgradeCost };

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'title',
  bubbles: 0,
  equipment: { clawLevel: 0, shellLevel: 0 },
  stats: { hpLevel: 0, strLevel: 0 },
  stageLevel: 1,
  stageProgress: 0,
  bossHp: 0,
  bossMaxHp: 0,
  isBossFight: false,
  arena: {
    currentStreak: 0,
    bestStreak: 0,
    seasonPoints: 0,
    lastFightGameDay: -1,
  },
  seasonRewards: [],
  gameStartTime: Date.now(),
  lastOnlineTime: Date.now(),
  currentGameDay: 0,
  currentSeason: 1,

  setScreen: (screen) => set({ screen }),

  addBubbles: (amount) => set((s) => ({ bubbles: s.bubbles + amount })),

  spendBubbles: (amount) => {
    const s = get();
    if (s.bubbles < amount) return false;
    set({ bubbles: s.bubbles - amount });
    return true;
  },

  upgradeEquipment: (type) => {
    const s = get();
    const level = type === 'claw' ? s.equipment.clawLevel : s.equipment.shellLevel;
    const cost = getUpgradeCost(level);
    if (s.bubbles < cost) return false;
    set({
      bubbles: s.bubbles - cost,
      equipment: {
        ...s.equipment,
        [type === 'claw' ? 'clawLevel' : 'shellLevel']: level + 1,
      },
    });
    return true;
  },

  upgradeStat: (type) => {
    const s = get();
    const level = type === 'hp' ? s.stats.hpLevel : s.stats.strLevel;
    const cost = getUpgradeCost(level);
    if (s.bubbles < cost) return false;
    set({
      bubbles: s.bubbles - cost,
      stats: {
        ...s.stats,
        [type === 'hp' ? 'hpLevel' : 'strLevel']: level + 1,
      },
    });
    return true;
  },

  advanceStage: () =>
    set((s) => {
      const nextLevel = s.stageLevel + 1;
      return {
        stageLevel: nextLevel,
        stageProgress: 0,
        isBossFight: false,
        bossHp: 0,
        bossMaxHp: 0,
      };
    }),

  setStageProgress: (progress) => set({ stageProgress: progress }),

  setBoss: (hp) => set({ bossHp: hp, bossMaxHp: hp, isBossFight: true }),

  damageBoss: (damage) =>
    set((s) => ({ bossHp: Math.max(0, s.bossHp - damage) })),

  recordArenaFight: (won, gameDay) =>
    set((s) => {
      if (won) {
        const newStreak = s.arena.currentStreak + 1;
        const basePoints = 100;
        const earned = Math.floor(basePoints * (1 + newStreak * 0.1));
        return {
          arena: {
            currentStreak: newStreak,
            bestStreak: Math.max(newStreak, s.arena.bestStreak),
            seasonPoints: s.arena.seasonPoints + earned,
            lastFightGameDay: gameDay,
          },
        };
      }
      return {
        arena: {
          ...s.arena,
          currentStreak: 0,
          lastFightGameDay: gameDay,
        },
      };
    }),

  claimOfflineReward: () => {
    const s = get();
    const now = Date.now();
    const elapsed = (now - s.lastOnlineTime) / 1000;
    if (elapsed < 60) return 0;
    const rate = getBubbleRate(s);
    const maxOfflineSeconds = 8 * 3600;
    const effectiveSeconds = Math.min(elapsed, maxOfflineSeconds);
    const reward = Math.floor(rate * effectiveSeconds * 0.5);
    set({ bubbles: s.bubbles + reward, lastOnlineTime: now });
    return reward;
  },

  updateGameTime: () => {
    const s = get();
    const now = Date.now();
    const elapsedHours = (now - s.gameStartTime) / (1000 * 3600);
    const gameDay = Math.floor(elapsedHours);
    const season = Math.floor(elapsedHours / 30) + 1;
    set({ currentGameDay: gameDay, currentSeason: season, lastOnlineTime: now });
  },

  resetSeason: () =>
    set((s) => ({
      arena: { ...s.arena, currentStreak: 0, seasonPoints: 0, lastFightGameDay: -1 },
      currentSeason: s.currentSeason,
    })),

  loadSave: (data) => set(data),
}));

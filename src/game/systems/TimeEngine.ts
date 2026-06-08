const REAL_MS_PER_GAME_DAY = 3600 * 1000;
const GAME_DAYS_PER_SEASON = 30;

export function getCurrentGameDay(gameStartTime: number): number {
  return Math.floor((Date.now() - gameStartTime) / REAL_MS_PER_GAME_DAY);
}

export function getCurrentSeason(gameStartTime: number): number {
  const totalDays = getCurrentGameDay(gameStartTime);
  return Math.floor(totalDays / GAME_DAYS_PER_SEASON) + 1;
}

export function getSeasonDayRemaining(gameStartTime: number): number {
  const totalDays = getCurrentGameDay(gameStartTime);
  return GAME_DAYS_PER_SEASON - (totalDays % GAME_DAYS_PER_SEASON);
}

export function getNextDayResetMs(gameStartTime: number): number {
  const nextDay = getCurrentGameDay(gameStartTime) + 1;
  return gameStartTime + nextDay * REAL_MS_PER_GAME_DAY - Date.now();
}

export function canFightArena(lastFightGameDay: number, gameStartTime: number): boolean {
  return getCurrentGameDay(gameStartTime) > lastFightGameDay;
}

export function formatGameTime(gameStartTime: number): string {
  const day = getCurrentGameDay(gameStartTime);
  const season = getCurrentSeason(gameStartTime);
  const seasonDay = (day % GAME_DAYS_PER_SEASON) + 1;
  return `시즌 ${season} / ${seasonDay}일차`;
}

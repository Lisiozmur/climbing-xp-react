import { baseXP, normalizeStyle, styleMultipliers } from '../data/grades.js';

export function calculateXP({ skala, trudnosc, styl }) {
  const base = baseXP[skala]?.[trudnosc];
  const multiplier = styleMultipliers[normalizeStyle(styl)];
  const xp = base * multiplier;
  if (!Number.isFinite(xp)) throw new Error('Nieprawidłowa wycena lub styl przejścia.');
  return Math.round(xp * 100) / 100;
}

export function levelThreshold(level) {
  return 250 * level * (level - 1);
}

export function getStats(climbs) {
  const totalXP = Math.round(climbs.reduce((sum, climb) => {
    const xp = Number(climb.xp);
    return Number.isFinite(xp) && xp >= 0 ? sum + xp : sum;
  }, 0) * 100) / 100;
  let level = 1;
  while (totalXP >= levelThreshold(level + 1)) level += 1;
  const currentXP = Math.round((totalXP - levelThreshold(level)) * 100) / 100;
  const nextLevelTotal = levelThreshold(level + 1);
  const rangeXP = nextLevelTotal - levelThreshold(level);
  return {
    totalXP,
    level,
    currentXP,
    rangeXP,
    remainingXP: Math.round((nextLevelTotal - totalXP) * 100) / 100,
    percent: (currentXP / rangeXP) * 100,
    routes: climbs.length,
  };
}

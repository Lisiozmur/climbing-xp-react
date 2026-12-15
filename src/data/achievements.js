import { normalizeStyle } from './grades.js';

// Identyczne 10 osiągnięć i progi jak w wersji HTML/JS.
export const achievementDefinitions = [
  { id: 'pierwsza', icon: '🧗', name: 'Pierwsza droga', description: 'Dodaj pierwsze przejście', target: 1, progress: s => s.routes },
  { id: 'piec', icon: '🪨', name: 'Rozgrzewka', description: 'Zapisz 5 dróg', target: 5, progress: s => s.routes },
  { id: 'dwadziescia', icon: '🏔️', name: 'Stały bywalec', description: 'Zapisz 20 dróg', target: 20, progress: s => s.routes },
  { id: 'piecdziesiat', icon: '🏆', name: 'Legenda ściany', description: 'Zapisz 50 dróg', target: 50, progress: s => s.routes },
  { id: 'os', icon: '🎯', name: 'Czysty OS', description: 'Pokonaj pierwszą drogę OS', target: 1, progress: s => s.os },
  { id: 'os10', icon: '👁️', name: 'Mistrz OS', description: 'Zapisz 10 przejść OS', target: 10, progress: s => s.os },
  { id: 'flash', icon: '⚡', name: 'Błyskawica', description: 'Zapisz przejście Flash', target: 1, progress: s => s.flash },
  { id: 'style', icon: '🧩', name: 'Wszechstronny', description: 'Użyj 3 różnych stylów przejścia', target: 3, progress: s => s.uniqueStyles },
  { id: 'poziom2', icon: '🥉', name: 'Pierwszy awans', description: 'Zdobądź 500 łącznych XP', target: 500, progress: s => s.totalXP },
  { id: 'poziom5', icon: '🥇', name: 'Wspinaczkowa elita', description: 'Zdobądź 5000 łącznych XP', target: 5000, progress: s => s.totalXP },
];

export function getAchievements(climbs, totalXP) {
  const usedStyles = new Set(climbs.map(c => normalizeStyle(c.styl)));
  const stats = {
    routes: climbs.length,
    os: climbs.filter(c => normalizeStyle(c.styl) === 'OS').length,
    flash: climbs.filter(c => normalizeStyle(c.styl) === 'F').length,
    uniqueStyles: [...usedStyles].filter(s => ['OS', 'F', 'RP', 'KK', 'TR'].includes(s)).length,
    totalXP,
  };
  return achievementDefinitions.map(({ progress, ...definition }) => {
    const current = progress(stats);
    return { ...definition, current, achieved: current >= definition.target };
  });
}

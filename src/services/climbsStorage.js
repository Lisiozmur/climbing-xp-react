import { baseXP, inferScale, normalizeStyle, styleMultipliers } from '../data/grades.js';
import { calculateXP } from '../utils/scoring.js';

// Podmienimy implementację tych funkcji na API, gdy dojdzie baza danych.
export const STORAGE_KEY = 'historiaPrzejsc';

export function makeId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `droga-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Akceptuje stare wpisy bez id i skali, a także dawne Flash / FR.
// Nie zmienia zapisanej XP, jeśli jest poprawną liczbą — starsze wyniki pozostają bez zmian.
export function normalizeClimbs(data) {
  const input = Array.isArray(data) ? data : data?.historiaPrzejsc;
  if (!Array.isArray(input)) {
    throw new Error('Plik powinien zawierać tablicę przejść (lub pole historiaPrzejsc).');
  }
  const ids = new Set();
  return input.map((climb, index) => {
    const number = index + 1;
    if (!climb || typeof climb !== 'object' || Array.isArray(climb)) {
      throw new Error(`Przejście ${number} nie jest poprawnym obiektem.`);
    }
    const nazwa = typeof climb.nazwa === 'string' ? climb.nazwa.trim() : '';
    const trudnosc = climb.trudnosc;
    const skala = inferScale(climb);
    const styl = normalizeStyle(climb.styl);
    if (!nazwa || nazwa.length > 200 || !Object.hasOwn(baseXP[skala], trudnosc) ||
        !Object.hasOwn(styleMultipliers, styl)) {
      throw new Error(`Przejście ${number} ma niepoprawną nazwę, wycenę lub styl.`);
    }
    const parsedXP = climb.xp === null || climb.xp === undefined || climb.xp === ''
      ? NaN : Number(climb.xp);
    const xp = Number.isFinite(parsedXP) && parsedXP >= 0
      ? parsedXP : calculateXP({ skala, trudnosc, styl });
    let id = typeof climb.id === 'string' && climb.id.length > 0 && climb.id.length <= 100
      ? climb.id : makeId();
    if (ids.has(id)) id = makeId();
    ids.add(id);
    return { id, nazwa, skala, trudnosc, styl, xp };
  });
}

export function loadClimbs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeClimbs(JSON.parse(raw)) : [];
  } catch (error) {
    // Nie nadpisujemy uszkodzonych danych przy samym ładowaniu.
    console.error('Nie udało się odczytać historii:', error);
    return [];
  }
}

export function saveClimbs(climbs) {
  // Wpierw zapisujemy, dopiero potem aktualizujemy stan Reacta.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(climbs));
}

export function parseImport(text) {
  return normalizeClimbs(JSON.parse(text));
}

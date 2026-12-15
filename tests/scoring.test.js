import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateXP, getStats, levelThreshold } from '../src/utils/scoring.js';
import { getAchievements } from '../src/data/achievements.js';
import { normalizeClimbs, parseImport } from '../src/services/climbsStorage.js';

const sample = { nazwa: 'Droga A', skala: 'fr', trudnosc: '6b', styl: 'OS', xp: 210 };

test('reguły XP — skala francuska i mnożniki stylu', () => {
  assert.equal(calculateXP(sample), 210);
  assert.equal(calculateXP({ ...sample, styl: 'F', trudnosc: '5a' }), 65);
  assert.equal(calculateXP({ ...sample, styl: 'KK', trudnosc: '6b' }), 105);
  assert.equal(calculateXP({ ...sample, skala: 'kurtyka', trudnosc: 'VI.2', styl: 'RP' }), 180);
});

test('progi XP i postęp w poziomach', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(levelThreshold), [0, 500, 1500, 3000, 5000]);
  assert.equal(getStats([]).level, 1);
  assert.equal(getStats([{ ...sample, xp: 600 }]).level, 2);
  assert.equal(getStats([{ ...sample, xp: 600 }]).remainingXP, 900);
  assert.equal(getStats([{ ...sample, xp: 3000 }]).level, 4);
});

test('stare wpisy bez skali, id i z Flash/FR działają po migracji', () => {
  const old = [
    { nazwa: 'Chiński Maharadża', trudnosc: '6b', styl: 'OS', xp: 210 },
    { nazwa: 'Kurtyka', trudnosc: 'VI.2', styl: 'FR', xp: 234 },
    { nazwa: 'Flash', trudnosc: '5a', styl: 'Flash', xp: 65 },
  ];
  const parsed = normalizeClimbs(old);
  assert.equal(parsed[0].skala, 'fr');
  assert.equal(parsed[1].skala, 'kurtyka');
  assert.equal(parsed[1].styl, 'F');
  assert.equal(parsed[2].styl, 'F');
  assert.ok(parsed.every(c => c.id));
  assert.equal(getStats(parsed).totalXP, 509);
});

test('odznaki przeliczają się po edycji i usunięciu', () => {
  const entries = normalizeClimbs([
    sample,
    { ...sample, nazwa: 'Droga B', styl: 'F', xp: 182 },
    { ...sample, nazwa: 'Droga C', styl: 'RP', xp: 140 },
  ]);
  let badges = getAchievements(entries, getStats(entries).totalXP);
  assert.equal(badges.find(b => b.id === 'style').achieved, true);
  assert.equal(badges.find(b => b.id === 'poziom2').achieved, true);
  badges = getAchievements(entries.slice(0, 1), getStats(entries.slice(0, 1)).totalXP);
  assert.equal(badges.find(b => b.id === 'style').achieved, false);
  assert.equal(badges.find(b => b.id === 'poziom2').achieved, false);
});

test('import JSON: identyczne nazwy, różne id, format tablicy i wrappera', () => {
  const arr = [{ ...sample }, { ...sample }];
  const a = parseImport(JSON.stringify(arr));
  const b = parseImport(JSON.stringify({ historiaPrzejsc: arr }));
  assert.notEqual(a[0].id, a[1].id);
  assert.equal(b.length, 2);
});

test('niepoprawny import nie powinien wyczyścić historii', () => {
  assert.throws(() => parseImport('{"bad": 1}'));
  assert.throws(() => parseImport(JSON.stringify([{ nazwa: 'Błąd', trudnosc: '6z', styl: 'OS' }])));
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUsername, validateUsername, levelFromXP } from '../src/utils/social.js';

test('normalizeUsername trims and lowercases a nickname', () => {
  assert.equal(normalizeUsername('  Skalny_Kot  '), 'skalny_kot');
});

test('validates username allowed characters and lengths', () => {
  assert.equal(validateUsername('ABC_123'), 'abc_123');
  assert.throws(() => validateUsername('a'), /3–24/);
  assert.throws(() => validateUsername('hasło'), /3–24/);
  assert.throws(() => validateUsername('ala ma kota'), /3–24/);
  assert.throws(() => validateUsername('a'.repeat(25)), /3–24/);
});

test('levels stay consistent with the climbing xp thresholds', () => {
  assert.equal(levelFromXP(0), 1);
  assert.equal(levelFromXP(499), 1);
  assert.equal(levelFromXP(500), 2);
  assert.equal(levelFromXP(1499), 2);
  assert.equal(levelFromXP(1500), 3);
  assert.equal(levelFromXP(5000), 5);
});

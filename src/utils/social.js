export const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;

export function normalizeUsername(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function validateUsername(value) {
  const username = normalizeUsername(value);
  if (!USERNAME_PATTERN.test(username)) {
    throw new Error('Nazwa musi mieć 3–24 znaki: litery a–z, cyfry lub _.');
  }
  return username;
}

export function levelFromXP(totalXP) {
  const xp = Number(totalXP) || 0;
  let level = 1;
  while (xp >= 250 * (level + 1) * level) level += 1;
  return level;
}

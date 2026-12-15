// Te same wyceny i punkty bazowe co w ostatniej wersji Climbing XP.
export const grades = {
  fr: [
    '1', '2', '3', '4a', '4b', '4c', '5a', '5b', '5c',
    '6a', '6a+', '6b', '6b+', '6c', '6c+', '7a', '7a+',
    '7b', '7b+', '7c', '7c+', '8a', '8a+', '8b', '8b+',
    '8c', '8c+', '9a',
  ],
  kurtyka: [
    'I', 'II', 'III', 'IV', 'IV+', 'V-', 'V', 'V+', 'VI-',
    'VI', 'VI+', 'VI.1', 'VI.1+', 'VI.2', 'VI.2+', 'VI.3',
    'VI.3+', 'VI.4', 'VI.4+', 'VI.5', 'VI.5+', 'VI.6',
    'VI.6+', 'VI.7',
  ],
};

export const baseXP = {
  fr: {
    '1': 5, '2': 10, '3': 15, '4a': 20, '4b': 25, '4c': 30,
    '5a': 50, '5b': 60, '5c': 70, '6a': 100, '6a+': 120,
    '6b': 140, '6b+': 160, '6c': 180, '6c+': 200,
    '7a': 230, '7a+': 260, '7b': 290, '7b+': 320,
    '7c': 350, '7c+': 380, '8a': 420, '8a+': 460,
    '8b': 500, '8b+': 540, '8c': 580, '8c+': 620, '9a': 670,
  },
  kurtyka: {
    'I': 5, 'II': 10, 'III': 15, 'IV': 20, 'IV+': 25,
    'V-': 30, 'V': 40, 'V+': 50, 'VI-': 70, 'VI': 100,
    'VI+': 120, 'VI.1': 140, 'VI.1+': 160, 'VI.2': 180,
    'VI.2+': 200, 'VI.3': 230, 'VI.3+': 260, 'VI.4': 290,
    'VI.4+': 320, 'VI.5': 350, 'VI.5+': 420,
    'VI.6': 460, 'VI.6+': 540, 'VI.7': 620,
  },
};

export const styleMultipliers = {
  OS: 1.5,
  F: 1.3,
  RP: 1,
  KK: 0.75,
  TR: 0.5,
};

export const styles = [
  { value: 'OS', label: 'OS — Onsight' },
  { value: 'F', label: 'Flash' },
  { value: 'RP', label: 'RP — Redpoint' },
  { value: 'KK', label: 'Klasyczny' },
  { value: 'TR', label: 'TR — Na wędkę' },
];

export function normalizeStyle(style) {
  return style === 'Flash' || style === 'FR' ? 'F' : style;
}

export function inferScale(climb) {
  if ((climb.skala === 'fr' || climb.skala === 'kurtyka') &&
      Object.hasOwn(baseXP[climb.skala], climb.trudnosc)) {
    return climb.skala;
  }
  if (Object.hasOwn(baseXP.kurtyka, climb.trudnosc)) return 'kurtyka';
  return 'fr';
}

// Difficulty/level configuration and game mode definitions

export const LEVELS = [
  {
    name: 'Starter',
    minNumber: 1,
    maxNumber: 5,
    operations: ['addition'],
    description: 'Learn to add with small numbers',
    maxMultiplier: null,
    timerDuration: 90,
    problemsPerRound: 10,
  },
  {
    name: 'Explorer',
    minNumber: 1,
    maxNumber: 10,
    operations: ['addition', 'subtraction'],
    description: 'Add and subtract up to 10',
    maxMultiplier: null,
    timerDuration: 60,
    problemsPerRound: 10,
  },
  {
    name: 'Adventurer',
    minNumber: 1,
    maxNumber: 10,
    operations: ['addition', 'subtraction', 'multiplication'],
    description: 'Try all three operations',
    maxMultiplier: 5,
    timerDuration: 45,
    problemsPerRound: 10,
  },
  {
    name: 'Champion',
    minNumber: 1,
    maxNumber: 20,
    operations: ['addition', 'subtraction', 'multiplication'],
    description: 'Master bigger numbers',
    maxMultiplier: 10,
    timerDuration: 30,
    problemsPerRound: 10,
  },
];

export const GAME_MODES = [
  {
    id: 'builder',
    name: 'Block Builder',
    description: 'Build numbers block by block',
    icon: 'build',
    color: '#FF8833',
  },
  {
    id: 'addition',
    name: 'Addition',
    description: 'Combine Numberblocks together',
    icon: 'plus',
    color: '#44BB44',
  },
  {
    id: 'subtraction',
    name: 'Subtraction',
    description: 'Take blocks away',
    icon: 'minus',
    color: '#33AADD',
  },
  {
    id: 'multiplication',
    name: 'Multiplication',
    description: 'Groups of Numberblocks',
    icon: 'times',
    color: '#FFDD00',
  },
  {
    id: 'mixed',
    name: 'Mixed Challenge',
    description: 'Random operations!',
    icon: 'star',
    color: '#e94560',
  },
];

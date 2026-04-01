// Character definitions for Numberblocks 1-10

export const NUMBERBLOCK_DATA = {
  1: {
    number: 1,
    name: 'One',
    color: '#FF4444',
    eyeStyle: 'single large circle eye',
    mouthStyle: 'small smile',
    isSquare: false,
    squareDim: null,
    personality: 'Curious and adventurous, always ready to explore',
  },
  2: {
    number: 2,
    name: 'Two',
    color: '#FF8833',
    eyeStyle: 'two round eyes',
    mouthStyle: 'grin',
    isSquare: false,
    squareDim: null,
    personality: 'Friendly and loves pairs and partners',
  },
  3: {
    number: 3,
    name: 'Three',
    color: '#FFDD00',
    eyeStyle: 'two round eyes',
    mouthStyle: 'open smile',
    isSquare: false,
    squareDim: null,
    personality: 'Playful juggler who loves triangles',
  },
  4: {
    number: 4,
    name: 'Four',
    color: '#44BB44',
    eyeStyle: 'two square eyes',
    mouthStyle: 'sturdy mouth',
    isSquare: true,
    squareDim: 2,
    personality: 'Strong and dependable, loves being a square',
  },
  5: {
    number: 5,
    name: 'Five',
    color: '#33AADD',
    eyeStyle: 'star-shaped eye',
    mouthStyle: 'big smile',
    isSquare: false,
    squareDim: null,
    personality: 'Energetic star who loves high-fives',
  },
  6: {
    number: 6,
    name: 'Six',
    color: '#4444BB',
    eyeStyle: 'two round eyes',
    mouthStyle: 'calm smile',
    isSquare: false,
    squareDim: null,
    personality: 'Calm and balanced, loves dice and hexagons',
  },
  7: {
    number: 7,
    name: 'Seven',
    color: ['#FF4444', '#FF8833', '#FFDD00', '#44BB44', '#33AADD', '#4444BB', '#9944BB'],
    eyeStyle: 'two round eyes',
    mouthStyle: 'wonder mouth',
    isSquare: false,
    squareDim: null,
    personality: 'Magical rainbow dreamer full of wonder',
  },
  8: {
    number: 8,
    name: 'Eight',
    color: '#DD44AA',
    eyeStyle: 'two round eyes, extra lashes',
    mouthStyle: 'playful mouth',
    isSquare: false,
    squareDim: null,
    personality: 'Playful and creative, loves octagons',
  },
  9: {
    number: 9,
    name: 'Nine',
    color: '#888888',
    eyeStyle: 'two small square eyes',
    mouthStyle: 'serious mouth',
    isSquare: true,
    squareDim: 3,
    personality: 'Serious and powerful, proud to be a square',
  },
  10: {
    number: 10,
    name: 'Ten',
    color: '#FFFFFF',
    accentColor: '#FF4444',
    eyeStyle: 'two round eyes',
    mouthStyle: 'proud smile',
    isSquare: false,
    squareDim: null,
    personality: 'Proud leader who loves being the big ten',
  },
};

/**
 * Returns Numberblock data for any positive integer.
 * For 1-10, returns the predefined character data.
 * For numbers > 10, returns a composite object describing tens and remainder.
 */
export function getNumberblockData(n) {
  if (n >= 1 && n <= 10) {
    return NUMBERBLOCK_DATA[n];
  }

  if (n > 10) {
    const tens = Math.floor(n / 10);
    const remainder = n % 10;

    return {
      number: n,
      name: String(n),
      isTenComposite: true,
      tens,
      remainder,
      color: NUMBERBLOCK_DATA[10].color,
      accentColor: NUMBERBLOCK_DATA[10].accentColor,
      remainderColor: remainder > 0 ? NUMBERBLOCK_DATA[remainder].color : null,
      eyeStyle: 'two round eyes',
      mouthStyle: 'proud smile',
      isSquare: false,
      squareDim: null,
      personality: 'A mighty composite number',
    };
  }

  return null;
}

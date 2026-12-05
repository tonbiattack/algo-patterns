function parseTwoInts(raw) {
  return raw
    .trim()
    .split(/[,|\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);
}

function parseIntList(raw) {
  const s = raw.trim();
  if (s === '' || s === '[]') return [];
  return s
    .replace(/[[\]\s]/g, '')
    .split(',')
    .filter(Boolean)
    .map(Number);
}

export default {
  'gcd-euclid': {
    fn: 'gcd',
    args: (raw) => {
      const [a, b] = parseTwoInts(raw);
      return [a, b];
    },
    expect: (output) => Number(output.trim()),
  },
  'extended-gcd': {
    fn: 'extendedGcd',
    args: (raw) => {
      const [a, b] = parseTwoInts(raw);
      return [a, b];
    },
    expect: (output) => parseIntList(output),
    normalize: (value) => (Array.isArray(value) ? value.map(Number) : value),
  },
  'sieve-primes': {
    fn: 'sievePrimes',
    args: (raw) => [Number(raw.trim())],
    expect: (output) => parseIntList(output),
    normalize: (value) => (Array.isArray(value) ? value.map(Number) : value),
  },
};

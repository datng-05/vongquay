export function randomIndex(n) {
  if (!Number.isSafeInteger(n) || n < 1 || n > 2 ** 32)
    throw RangeError("Invalid entry count");
  const sample = new Uint32Array(1);
  const limit = 2 ** 32 - (2 ** 32 % n);
  do {
    crypto.getRandomValues(sample);
  } while (sample[0] >= limit);
  return sample[0] % n;
}
export function shuffle(names) {
  const copy = [...names];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

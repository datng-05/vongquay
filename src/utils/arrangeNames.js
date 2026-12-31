export function arrangeNames(names) {
  const counts = new Map();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  if (counts.size < 2 || counts.size === names.length) return names;

  const [[anchor, copies], ...others] = [...counts].sort((a, b) => b[1] - a[1]);
  // Each group starts with the most frequent name. Spread any unavoidable
  // repeats evenly when there are fewer separating names than copies.
  const gaps = Math.min(copies, names.length - copies);
  const groups = Array.from({ length: gaps }, (_, i) =>
    Array(Math.floor(((i + 1) * copies) / gaps) - Math.floor((i * copies) / gaps)).fill(anchor),
  );
  let next = 0;
  for (const [name, count] of others) {
    for (let i = 0; i < count; i++) {
      groups[next].push(name);
      next = (next + 1) % gaps;
    }
  }
  return groups.flat();
}

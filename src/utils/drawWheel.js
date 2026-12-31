export const palette = ["#f7dc6f", "#82e0aa", "#5dade2", "#af7ac5"];
export function segmentColor(index, count, colors) {
  const tones = colors?.length
    ? [...new Set(colors.map((color) => color.toLowerCase()))]
    : palette;
  const position = (2 - index + count) % count;
  if (position === count - 1 && position > 0 && position % tones.length === 0 && tones.length >= 3) {
    return tones[1];
  }
  return tones[position % tones.length];
}
export const turn = Math.PI * 2;
// Match the clockwise order of the Figma segments with the editable list.
export function angleFor(index, count) {
  return Math.PI / 12 + ((2 - index) * turn) / count;
}
export function drawWheel(canvas, names, colors) {
  const ctx = canvas.getContext("2d");
  const n = names.length;
  ctx.setTransform(2, 0, 0, 2, 623, 623);
  ctx.clearRect(-312, -312, 624, 624);
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  const size = Math.min(58, 1100 / n);
  for (let i = 0; i < n; i++) {
    ctx.save();
    ctx.rotate(angleFor(i, n));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 311.5, -Math.PI / n, Math.PI / n);
    ctx.fillStyle = segmentColor(i, n, colors);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = "#000000";
    ctx.font = size + 'px "Quicksand Variable", sans-serif';
    ctx.fillText(names[i], 294, 0, 217);
    ctx.restore();
  }
}

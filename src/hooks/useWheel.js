import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { randomIndex } from "../utils/random";
import { angleFor, segmentColor, turn } from "../utils/drawWheel";
import { useWheelAudio } from "./useWheelAudio";

const idlePeriod = 30_000;

export function useWheel(
  names,
  seconds,
  onFinish,
  colors,
  testIndex,
  volume = 50,
) {
  const audio = useWheelAudio(volume);
  const rotor = useRef(null),
    pointer = useRef(null),
    frame = useRef(null),
    angle = useRef(0);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(true);
  const idle = hint && names.length > 0;
  const count = names.length;
  function updatePointer() {
    const index = count
      ? Math.round(((angle.current + angleFor(0, count)) * count) / turn) %
        count
      : 0;
    const color = segmentColor(index, count || 1, colors);
    if (pointer.current.style.getPropertyValue("--tone") !== color) {
      pointer.current.style.setProperty("--tone", color);
    }
  }
  useLayoutEffect(updatePointer, [count, colors]);
  function rotate(value) {
    angle.current = value % turn;
    rotor.current.style.transform = "rotate(" + angle.current + "rad)";
    updatePointer();
  }
  useEffect(() => {
    if (!idle || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    const from = angle.current;
    let idleFrame;
    function drift(now) {
      if (frame.current !== null) return;
      rotate(from + (Math.max(0, now - start) / idlePeriod) * turn);
      idleFrame = requestAnimationFrame(drift);
    }
    idleFrame = requestAnimationFrame(drift);
    return () => cancelAnimationFrame(idleFrame);
  }, [idle, count, colors]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function spin() {
    if (frame.current !== null || !names.length) return;
    audio.begin();
    setBusy(true);
    setHint(false);
    const index =
      testIndex >= 0 && testIndex < count
        ? testIndex
        : randomIndex(names.length);
    const start = performance.now(),
      from = angle.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Pick the visual offset only after the winner is known. Leave a margin
    // inside the segment even after the forward glide finishes.
    const nearEdge = count > 1 && randomIndex(5) !== 0;
    const side = randomIndex(2) ? 1 : -1;
    const offset = nearEdge
      ? (side * ((0.42 + randomIndex(41) / 1000) * turn)) / count
      : 0;
    const target = -angleFor(index, count) + offset;
    const laps = reduced ? 5 : 10;
    const distance = turn * laps + ((target - from + 3 * turn) % turn);
    // The selected duration includes the final glide.
    const totalMs = reduced ? 250 : seconds * 1000;
    const leadMs = reduced ? 0 : Math.min(1600, totalMs * 0.2);
    const duration = totalMs - leadMs;
    const end = from + distance;
    const glide = Math.min(turn / 45, (0.18 * turn) / count) * (leadMs / 1600);
    const travel = distance - glide;
    const carry = leadMs ? (2 * glide * duration) / leadMs : 0;
    const sector = (value) =>
      Math.round(((value + angleFor(0, count)) * count) / turn);
    let previous = sector(from);
    function advance(value) {
      rotate(value);
      const current = sector(value);
      if (count > 1 && current !== previous) audio.play("ding");
      previous = current;
    }
    function tick(now) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= duration + leadMs) {
        advance(end);
        // Paint the stopped wheel before opening the dialog.
        frame.current = requestAnimationFrame(() => {
          frame.current = null;
          setBusy(false);
          audio.play("applause");
          onFinish(index);
        });
        return;
      }
      if (elapsed < duration) {
        const left = 1 - elapsed / duration;
        const remaining = (travel - carry) * left ** 3 + carry * left;
        advance(from + travel - remaining);
      } else {
        // Match the incoming speed, then ease to zero speed and acceleration.
        const u = (duration + leadMs - elapsed) / leadMs;
        advance(end - glide * u ** 3 * (2 - u));
      }
      frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }
  return { spin, busy, hint, rotor, pointer, stopApplause: audio.stopApplause };
}

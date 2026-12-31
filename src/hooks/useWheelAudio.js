import { useEffect, useRef } from "react";

export function useWheelAudio(volume) {
  const engine = useRef(null);
  useEffect(
    () => () => {
      engine.current?.ctx.close();
      engine.current = null;
    },
    [],
  );

  function begin() {
    if (!volume || !window.AudioContext) return;
    if (!engine.current) {
      // Unlock audio from the click or keyboard gesture, including on mobile.
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      const audio = { ctx, gain, buffers: {}, lastTick: -1 };
      engine.current = audio;
      for (const name of ["ding", "applause"]) {
        fetch("./sounds/" + name + ".mp3")
          .then((response) => response.arrayBuffer())
          .then((bytes) => ctx.decodeAudioData(bytes))
          .then((buffer) => {
            audio.buffers[name] = buffer;
          })
          .catch((error) => console.warn("Could not load sound", name, error));
      }
    }
    const { ctx, gain } = engine.current;
    gain.gain.value = volume / 100;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  function play(name) {
    const audio = engine.current;
    if (!volume || !audio?.buffers[name]) return;
    const { ctx, gain, buffers } = audio;
    if (name === "ding") {
      // Avoid stacking dozens of clicks per frame on large wheels.
      if (ctx.currentTime - audio.lastTick < 0.02) return;
      audio.lastTick = ctx.currentTime;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffers[name];
    source.connect(gain);
    source.start();
    if (name === "applause") audio.applause = source;
  }

  function stopApplause() {
    const audio = engine.current;
    if (audio?.applause) {
      audio.applause.stop();
      audio.applause = null;
    }
  }
  return { begin, play, stopApplause };
}

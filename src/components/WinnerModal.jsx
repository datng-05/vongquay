import { palette } from "../utils/drawWheel";
import { useEffect, useRef } from "react";
function Dialog({ title, children, close, className }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      className={className}
      ref={ref}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      {children}
    </dialog>
  );
}
export function Modal({ title, children, close }) {
  return (
    <Dialog title={title} close={close}>
      <div className="p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-medium">{title}</h2>
          <button className="px-2 text-2xl" aria-label="Close" onClick={close}>
            <img width="16" height="16" src="./images/Close.svg" alt="" />
          </button>
        </div>
        {children}
      </div>
    </Dialog>
  );
}
function Confetti() {
  const canvas = useRef(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.current.getContext("2d");
    const colors = palette;
    // Keep the origins above and below the dialog on narrow screens.
    const origins = [
      [0.2, 0.23],
      [0.8, 0.19],
      [0.72, 0.76],
      [0.16, 0.74],
      [0.46, 0.15],
      [0.86, 0.29],
    ];
    const radius = Math.min(400, innerWidth * 0.49, innerHeight * 0.46);
    const count = innerWidth < 640 ? 84 : 112;
    const duration = 10;
    const maxLife = 3;
    const dot = new Path2D();
    dot.ellipse(0, 0, 5, 3, 0, 0, Math.PI * 2);
    const interval = 0.3;
    const burstCount = 1 + Math.ceil((duration - maxLife) / interval);
    const bursts = Array.from({ length: burstCount }, (_, index) => {
      const [x, y] = origins[index % origins.length];
      return {
        x: (x + (Math.random() - 0.5) * 0.12) * innerWidth,
        y: (y + (Math.random() - 0.5) * 0.1) * innerHeight,
        delay: index * interval,
        pieces: Array.from({ length: count }, (_, i) => {
          const angle = ((i + Math.random()) / count) * Math.PI * 2;
          const range = radius * (0.22 + Math.random() * 0.88);
          return {
            dx: Math.cos(angle) * range,
            dy: Math.sin(angle) * range,
            phase: Math.random() * Math.PI * 2,
            size: 0.7 + Math.random() * 0.4,
            spin: 2 + Math.random() * 3,
            life: Math.min(
              maxLife - Math.random() * 0.9,
              duration - index * interval,
            ),
          };
        }),
      };
    });
    const start = performance.now();
    let frame;
    function draw(now) {
      const t = (now - start) / 1000;
      const { width, height } = ctx.canvas;
      ctx.resetTransform();
      ctx.clearRect(0, 0, width, height);
      if (t >= duration) return;
      for (const { x, y, delay, pieces } of bursts) {
        const age = t - delay;
        if (age < 0 || age >= maxLife) continue;
        const distance = 1 - Math.exp(-4.2 * age);
        const fall = 42 * age * age;
        pieces.forEach(({ dx, dy, phase, life, size, spin }, i) => {
          if (age >= life) return;
          const px = x + dx * distance + 16 * age * Math.sin(age * 3 + phase);
          const py = y + dy * distance + fall;
          if (px < -14 || px > width + 14 || py < -14 || py > height + 14)
            return;
          const rotation = phase + age * spin;
          const c = Math.cos(rotation) * size;
          const s = Math.sin(rotation) * size;
          const tilt = Math.cos(phase + age * 5);
          // Apply rotation, flutter and position in one canvas operation.
          ctx.setTransform(c, s, -s * tilt, c * tilt, px, py);
          ctx.globalAlpha = Math.min(1, age * 24, (life - age) * 1.4);
          ctx.fillStyle = colors[i % colors.length];
          if (i % 3) ctx.fillRect(-5, -3, 10, 6);
          else ctx.fill(dot);
        });
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <canvas
      aria-hidden="true"
      className="fixed inset-0 size-full pointer-events-none z-50"
      width={innerWidth}
      height={innerHeight}
      ref={canvas}
    />
  );
}

export default function WinnerModal({ name, color, close, remove, vi }) {
  const title = vi ? "Người chiến thắng!" : "We have a winner!";
  const [r, g, b] = color
    .slice(1)
    .match(/../g)
    .map((hex) => parseInt(hex, 16));
  const ink = 0.299 * r + 0.587 * g + 0.114 * b < 120 ? "white" : "black";
  return (
    <>
      <Confetti />
      <Dialog className="winner" title={title} close={close}>
        <h2 style={{ backgroundColor: color, color: ink }}>{title}</h2>
        <p>{name}</p>
        <div className="flex justify-end gap-2 p-2">
          <button className="btn" onClick={close}>
            {vi ? "Đóng" : "Close"}
          </button>
          <button className="primary" onClick={remove}>
            {vi ? "Loại tên này" : "Remove"}
          </button>
        </div>
      </Dialog>
    </>
  );
}

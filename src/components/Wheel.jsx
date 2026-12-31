import { useEffect, useRef } from "react";
import { drawWheel } from "../utils/drawWheel";
export default function Wheel({ names, colors, photo, control, vi }) {
  const canvas = useRef();
  useEffect(() => {
    const paint = () => {
      if (canvas.current) drawWheel(canvas.current, names, colors);
    };
    paint();
    document.fonts
      .load('58px "Quicksand Variable"', names.join("").slice(0, 512))
      .then(paint);
  }, [names, colors]);
  const label = vi ? "Bấm để quay" : "Tap to spin";
  return (
    <button
      className="wheel"
      onClick={control.spin}
      disabled={control.busy || !names.length}
      aria-label={label}
    >
      <img className="base" src="./images/WheelBase.svg" alt="" />
      <span className="absolute inset-0" ref={control.rotor}>
        <canvas
          className="absolute inset-0 size-full"
          ref={canvas}
          width="1246"
          height="1246"
        />
      </span>
      <i className="wheel-light" aria-hidden="true" />
      <img className="hub" src={photo || "./images/CenterHub.svg"} alt="" />
      <i className="pointer" ref={control.pointer} aria-hidden="true" />
      {(control.hint || !names.length) && !control.busy && (
        <svg
          aria-hidden="true"
          className="absolute inset-0 size-full"
          viewBox="0 0 623 623"
        >
          <defs>
            <path id="curve" d="M 127 311 A 184 184 0 0 1 495 311" />
            <path id="lower-curve" d="M 97 311 A 214 214 0 0 0 525 311" />
          </defs>
          {names.length ? (
            <>
              <text textAnchor="middle" className="touch-hint">
                <textPath href="#curve" startOffset="50%">
                  {label}
                </textPath>
              </text>
              <text textAnchor="middle" className="mouse-hint">
                <textPath href="#curve" startOffset="50%">
                  {vi ? "Bấm để quay" : "Click to spin"}
                </textPath>
                <textPath href="#lower-curve" startOffset="50%">
                  {vi ? "hoặc nhấn Ctrl+Enter" : "or press ctrl+enter"}
                </textPath>
              </text>
            </>
          ) : (
            <text textAnchor="middle">
              <textPath href="#curve" startOffset="50%">
                {vi ? "Thêm tên" : "Add names"}
              </textPath>
            </text>
          )}
        </svg>
      )}
    </button>
  );
}

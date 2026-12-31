import { palette } from "../utils/drawWheel";
export default function Settings({ wheel, update, upload, vi }) {
  return (
    <>
      <label className="block">
        {vi ? "Tiêu đề" : "Wheel title"}
        <input
          className="box w-full mt-1"
          maxLength={80}
          value={wheel.title}
          onChange={(e) => update({ title: e.target.value })}
        />
      </label>
      <label className="block">
        {vi ? "Thời gian quay" : "Spin duration"} · {wheel.seconds}s
        <input
          className="block w-full"
          type="range"
          min="1"
          max="15"
          value={wheel.seconds}
          onChange={(e) => update({ seconds: +e.target.value })}
        />
      </label>
      <label className="block">
        {vi ? "Âm lượng" : "Volume"} · {wheel.volume ?? 50}%
        <input
          className="block w-full"
          type="range"
          min="0"
          max="100"
          value={wheel.volume ?? 50}
          onChange={(e) => update({ volume: +e.target.value })}
        />
      </label>
      <div className="flex gap-2 flex-wrap">
        {(wheel.colors || palette).map((color, i) => (
          <input
            key={i}
            type="color"
            aria-label={"Color " + (i + 1)}
            value={color}
            onChange={(e) => {
              const colors = [...(wheel.colors || palette)];
              colors[i] = e.target.value;
              update({ colors });
            }}
          />
        ))}
        <button className="btn" onClick={() => update({ colors: null })}>
          {vi ? "Mặc định" : "Reset colors"}
        </button>
      </div>
      <button className="btn" onClick={upload}>
        {vi ? "Ảnh trung tâm" : "Center image"}
      </button>
      {wheel.photo && (
        <button className="btn ml-2" onClick={() => update({ photo: "" })}>
          {vi ? "Xóa ảnh" : "Remove image"}
        </button>
      )}
    </>
  );
}

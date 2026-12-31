import { useState } from "react";

export default function SpinTest({ names, queue, vi, save }) {
  const [draft, setDraft] = useState(queue.length ? queue : [""]);
  const choices = [...new Set(names)];
  const t = (en, vn) => (vi ? vn : en);
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        save(draft.filter(Boolean));
      }}
    >
      {draft.map((name, i) => (
        <div key={i} className="flex items-center gap-2">
          <label htmlFor={"spin-" + i}>
            {t("Spin", "Lượt")} {i + 1}
          </label>
          <select
            className="box min-w-0 flex-1"
            id={"spin-" + i}
            value={name}
            onChange={(event) =>
              setDraft(
                draft.map((item, j) => (j === i ? event.target.value : item)),
              )
            }
          >
            <option value="">{t("Select a name", "Chọn tên")}</option>
            {choices.map((choice) => (
              <option key={choice} value={choice}>
                {choice}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn"
            aria-label={t("Remove spin ", "Xóa lượt ") + (i + 1)}
            onClick={() => setDraft(draft.filter((_, j) => i !== j))}
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() => setDraft([...draft, ""])}
      >
        {t("+ Add spin", "+ Thêm lượt quay")}
      </button>
      <div className="flex justify-between">
        <button type="button" className="btn" onClick={() => setDraft([])}>
          {t("Clear all", "Xóa tất cả")}
        </button>
        <button className="primary">{t("Save", "Lưu")}</button>
      </div>
    </form>
  );
}

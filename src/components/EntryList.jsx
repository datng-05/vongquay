import { useRef, useState } from "react";
import { shuffle } from "../utils/random";
import { Icon } from "./Header";
import ResultList from "./ResultList";
export default function EntryList({
  wheel,
  names,
  update,
  act,
  vi,
  add,
  busy,
  upload,
}) {
  const [tab, setTab] = useState(0),
    [advanced, setAdvanced] = useState(false);
  const field = useRef();
  const t = (en, vn) => (vi ? vn : en);
  function change(list) {
    update({ text: list.join("\n") });
  }
  return (
    <fieldset disabled={busy} className="panel">
      <div className="tabs flex mb-4">
        {[t("Entries", "Danh sách"), t("Results", "Kết quả")].map(
          (label, i) => (
            <button
              key={i}
              aria-pressed={tab === i}
              className="tab"
              onClick={() => setTab(i)}
            >
              {label} <small>{i ? wheel.results.length : names.length}</small>
            </button>
          ),
        )}
      </div>
      {tab ? (
        <ResultList
          vi={vi}
          results={wheel.results}
          clear={() => update({ results: [] })}
        />
      ) : (
        <>
          <div className="entry-actions">
            <button className="btn" onClick={() => change(shuffle(names))}>
              <Icon name="Shuffle" />
              {t("Shuffle", "Trộn")}
            </button>
            <button
              className="btn"
              onClick={() =>
                change(
                  [...names].sort((a, b) =>
                    a.localeCompare(b, vi ? "vi" : "en", { numeric: true }),
                  ),
                )
              }
            >
              <Icon name="Sort" />
              {t("Sort", "Sắp xếp")}
            </button>
            <button className="btn desktop-image" onClick={upload}>
              <Icon name="Image" />
              {t("Add image", "Thêm ảnh")}
              <Icon name="ImageOptions" />
            </button>
            <label className="advanced">
              <input
                type="checkbox"
                checked={advanced}
                onChange={(e) => setAdvanced(e.target.checked)}
              />
              {t("Advanced", "Nâng cao")}
            </label>
          </div>
          {advanced && (
            <div className="mb-3 flex flex-wrap gap-2">
              {" "}
              <button
                className="btn mobile-add"
                onClick={() => {
                  const el = field.current;
                  if (el.value && !el.value.endsWith("\n"))
                    update({ text: el.value + "\n" });
                  el.focus();
                  requestAnimationFrame(() => {
                    el.setSelectionRange(el.value.length, el.value.length);
                    el.scrollTop = el.scrollHeight;
                  });
                }}
              >
                <Icon name="Plus" />
                {t("Add", "Thêm")}
              </button>
              <button
                className="btn"
                onClick={() => change([...new Set(names)])}
              >
                {t("Remove duplicates", "Xóa tên trùng")}
              </button>
              <button className="btn" onClick={upload}>
                {t("Center image", "Ảnh giữa")}
              </button>
              <button className="btn" onClick={() => change([])}>
                {t("Clear", "Xóa hết")}
              </button>
            </div>
          )}
          <textarea
            ref={field}
            className="box flex-1 resize-none"
            aria-label={t("Entries", "Danh sách")}
            spellCheck="false"
            placeholder={t("One name per line", "Mỗi dòng một tên")}
            value={wheel.text}
            onChange={(e) => update({ text: e.target.value })}
          />
        </>
      )}
      <button className="btn add-wheel mt-4 self-start" onClick={add}>
        <Icon name="Plus" />
        {t("Add wheel", "Thêm vòng quay")}
        <Icon name="Caret" />
      </button>
      <div className="version flex justify-between items-center">
        <span>
          Version 1.0{" "}
          <b className="text-xs rounded-full bg-indigo-700 text-white px-2 py-1">
            {t("New!", "Mới!")}
          </b>
        </span>
        <button className="text-indigo-700" onClick={() => act("Changelog")}>
          {t("Changelog", "Cập nhật")}
        </button>
      </div>
    </fieldset>
  );
}

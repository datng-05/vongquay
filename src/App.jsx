import { useEffect, useMemo, useRef, useState } from "react";
import Header, { Icon } from "./components/Header";
import Wheel from "./components/Wheel";
import EntryList from "./components/EntryList";
import WinnerModal, { Modal } from "./components/WinnerModal";
import Settings from "./components/Settings";
import Footer from "./components/Footer";
import { useWheel } from "./hooks/useWheel";
import { segmentColor } from "./utils/drawWheel";
import { arrangeNames } from "./utils/arrangeNames";
import SpinTest from "./components/SpinTest";

const sample = "Ali\nBeatriz\nCharles\nDiya\nEric\nFatima\nGabriel\nHanna";
const defaultSeconds = 10;
const blank = (text = "") => ({
  text,
  title: "",
  seconds: defaultSeconds,
  results: [],
  photo: "",
  colors: null,
});
const key = "vongquay-v1";
function load() {
  let data = {
    wheels: [blank(sample)],
    active: 0,
    vi: false,
    spins: 0,
    time: 0,
  };
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored?.wheels?.[stored.active]) data = stored;
  } catch {}
  // Upgrade the previous default once, preserving other saved durations.
  if ((data.durationVersion ?? 0) < 2) {
    const previousDefault = data.durationVersion ? 8 : 5;
    for (const wheel of data.wheels) {
      if (wheel.seconds === previousDefault) wheel.seconds = defaultSeconds;
    }
    data.durationVersion = 2;
  }
  const shared = new URLSearchParams(location.hash.slice(1)).get("entries");
  if (shared) {
    data.active = data.wheels.length;
    data.wheels.push(blank(shared));
    history.replaceState(null, "", location.pathname + location.search);
  } else {
    data.wheels[data.active].text = sample;
    data.wheels[data.active].testQueue = [];
  }
  return data;
}

export default function App() {
  const [data, setData] = useState(load);
  const { active, wheels, vi } = data;
  const wheel = wheels[active];
  const [modal, show] = useState(""),
    [winner, setWinner] = useState(null);
  const [collapsed, collapse] = useState(false),
    [warning, warn] = useState(false);
  const [message, notify] = useState("");
  const file = useRef();
  const t = (en, vn) => (vi ? vn : en);
  const close = () => show("");
  const names = useMemo(
    () =>
      wheel.text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    [wheel.text],
  );
  const wheelNames = useMemo(() => arrangeNames(names), [names]);
  useEffect(() => {
    document.documentElement.lang = vi ? "vi" : "en";
    try {
      localStorage.setItem(key, JSON.stringify(data));
      warn(false);
    } catch {
      warn(true);
    }
  }, [data]);
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => notify(""), 3200);
      return () => clearTimeout(id);
    }
  }, [message]);
  function update(patch, other = {}) {
    setData((prev) => ({
      ...prev,
      ...other,
      wheels: prev.wheels.map((w, i) =>
        i === active ? { ...w, ...patch } : w,
      ),
    }));
  }
  const queue = (wheel.testQueue ?? []).filter((name) => names.includes(name));
  const control = useWheel(
    wheelNames,
    wheel.seconds,
    (index) => {
      update(
        {
          results: [wheelNames[index], ...wheel.results],
          testQueue: queue.slice(1),
        },
        { spins: data.spins + 1, time: data.time + wheel.seconds },
      );
      setWinner(index);
    },
    wheel.colors,
    wheelNames.indexOf(queue[0]),
    wheel.volume,
  );
  useEffect(() => {
    function keyboard(e) {
      if (e.ctrlKey && e.key === "Enter" && !modal && winner === null) {
        e.preventDefault();
        control.spin();
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [control, modal, winner]);
  function add(text) {
    setData({
      ...data,
      wheels: [...wheels, blank(text)],
      active: wheels.length,
    });
    close();
    collapse(false);
  }
  function upload() {
    file.current.click();
  }
  async function readImage(e) {
    const selected = e.target.files[0];
    if (!selected) return;
    e.target.value = "";
    try {
      const img = await createImageBitmap(selected);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const side = Math.min(img.width, img.height);
      canvas
        .getContext("2d")
        .drawImage(
          img,
          (img.width - side) / 2,
          (img.height - side) / 2,
          side,
          side,
          0,
          0,
          256,
          256,
        );
      img.close();
      update({ photo: canvas.toDataURL("image/webp", 0.9) });
    } catch {
      alert(t("Cannot read image", "Không đọc được ảnh"));
    }
  }
  function act(id) {
    if (control.busy) return;
    switch (id) {
      case "New":
        add("");
        break;
      case "English":
        setData({ ...data, vi: !vi });
        break;
      case "Fullscreen":
        (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen?.()
        )?.catch(() =>
          notify(t("Fullscreen unavailable", "Không thể mở toàn màn hình")),
        );
        break;
      case "Save": {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob([wheel.text], { type: "text/plain;charset=utf-8" }),
        );
        link.download = (wheel.title || "wheel") + ".txt";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        break;
      }
      default:
        show(id);
    }
  }
  const titles = {
    "Test spin order": "Thiết lập thứ tự quay thử",
    Customize: "Tùy chỉnh",
    Open: "Mở",
    More: "Thêm",
    Gallery: "Mẫu",
    Share: "Chia sẻ",
    Changelog: "Cập nhật",
  };
  const share =
    location.href.split("#")[0] +
    "#" +
    new URLSearchParams({ entries: wheel.text });
  return (
    <>
      <Header act={act} busy={control.busy} vi={vi} />
      <main className={"workspace " + (collapsed ? "collapsed" : "")}>
        <div className="stage">
          <div className="wheel-tools absolute left-4 top-4 flex gap-2 items-center max-w-[90%]">
            <button
              disabled={control.busy}
              className="rounded-full bg-indigo-50 text-indigo-700 p-[9px]"
              aria-label={t("Edit title", "Đổi tiêu đề")}
              onClick={() => act("Customize")}
            >
              <Icon name="Pencil" />
            </button>
            {wheels.length > 1 ? (
              <select
                className="box max-w-[60vw]"
                disabled={control.busy}
                value={active}
                onChange={(e) => setData({ ...data, active: +e.target.value })}
              >
                {wheels.map((w, i) => (
                  <option key={i} value={i}>
                    {w.title || t("Wheel ", "Vòng ") + (i + 1)}
                  </option>
                ))}
              </select>
            ) : (
              <h1 className="truncate text-xl">{wheel.title}</h1>
            )}
          </div>
          <Wheel
            names={wheelNames}
            control={control}
            vi={vi}
            colors={wheel.colors}
            photo={wheel.photo}
          />
        </div>
        <aside>
          <button
            aria-expanded={!collapsed}
            aria-label={t("Toggle entries", "Ẩn hiện danh sách")}
            className="toggle"
            onClick={() => collapse(!collapsed)}
          >
            <Icon name="ChevronRight" />
          </button>
          {!collapsed && (
            <EntryList
              key={active}
              {...{ wheel, names, update, act, vi, upload }}
              busy={control.busy}
              add={() => add("")}
            />
          )}
        </aside>
      </main>
      <Footer
        vi={vi}
        data={data}
        act={act}
        onFaq={(event) => {
          event.preventDefault();
          act("Test spin order");
        }}
      />
      <input
        type="file"
        hidden
        accept="image/png,image/jpeg,image/webp"
        ref={file}
        onChange={readImage}
      />
      {(warning || message) && (
        <p
          role="status"
          className="fixed bottom-4 left-4 bg-gray-900 text-white p-3 rounded"
        >
          {warning
            ? t(
                "Local save failed. Export your list.",
                "Không lưu được. Hãy tải danh sách về.",
              )
            : message}
        </p>
      )}
      {winner !== null && (
        <WinnerModal
          name={wheelNames[winner]}
          color={segmentColor(winner, names.length, wheel.colors)}
          remove={() => {
            const index = names.indexOf(wheelNames[winner]);
            update({ text: names.filter((_, i) => i !== index).join("\n") });
            control.stopApplause();
            setWinner(null);
          }}
          close={() => {
            control.stopApplause();
            setWinner(null);
          }}
          vi={vi}
        />
      )}
      {modal && (
        <Modal title={vi ? titles[modal] : modal} close={close}>
          {modal === "Test spin order" && (
            <SpinTest
              names={names}
              queue={queue}
              vi={vi}
              save={(testQueue) => {
                update({ testQueue });
                close();
              }}
            />
          )}
          {modal === "Customize" && (
            <Settings {...{ wheel, update, upload, vi }} />
          )}
          {modal === "Open" && (
            <>
              <label className="block">
                {t(
                  "Import a .txt list into a new wheel",
                  "Nhập tệp .txt vào vòng quay mới",
                )}
                <input
                  type="file"
                  className="block file:bg-indigo-50 file:p-2 my-3"
                  accept=".txt"
                  onChange={async (e) => {
                    const f = e.target.files[0];
                    if (f) add(await f.text());
                  }}
                />
              </label>
              {wheels.map((w, i) => (
                <div className="flex justify-between gap-3" key={i}>
                  <button
                    className="truncate text-indigo-700"
                    onClick={() => {
                      setData({ ...data, active: i });
                      close();
                    }}
                  >
                    {w.title || t("Wheel ", "Vòng ") + (i + 1)}
                  </button>
                  {wheels.length > 1 && (
                    <button
                      onClick={() => {
                        if (confirm(t("Delete wheel?", "Xóa vòng này?")))
                          setData({
                            ...data,
                            active:
                              active > i
                                ? active - 1
                                : Math.min(active, wheels.length - 2),
                            wheels: wheels.filter((_, j) => i !== j),
                          });
                      }}
                    >
                      {t("Delete", "Xóa")}
                    </button>
                  )}
                </div>
              ))}
            </>
          )}
          {modal === "Gallery" &&
            [
              sample,
              "🍎\n🍊\n🍋\n🥝\n🍇",
              t("Yes\nNo", "Có\nKhông"),
              "1\n2\n3\n4\n5\n6",
            ].map((s) => (
              <button className="btn w-full" key={s} onClick={() => add(s)}>
                {s.replaceAll("\n", " · ")}
              </button>
            ))}
          {modal === "Share" && (
            <>
              <p>
                {t(
                  "The link includes all names. Only share with trusted people.",
                  "Liên kết chứa tất cả tên. Chỉ gửi cho người bạn tin tưởng.",
                )}
              </p>
              <input
                className="box w-full"
                readOnly
                value={share}
                onFocus={(e) => e.target.select()}
              />
              <button
                className="primary"
                disabled={!names.length}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(share);
                    close();
                    notify(t("Copied", "Đã sao chép"));
                  } catch {
                    alert(
                      t(
                        "Copy the link manually",
                        "Hãy sao chép liên kết thủ công",
                      ),
                    );
                  }
                }}
              >
                {t("Copy link", "Sao chép")}
              </button>
            </>
          )}
          {modal === "More" && (
            <div className="flex gap-4">
              <a href="#guide" onClick={close}>
                {t("Instructions", "Hướng dẫn")}
              </a>
              <a href="#faq" onClick={close}>
                FAQ
              </a>
              <button
                onClick={() => {
                  close();
                  collapse(!collapsed);
                }}
              >
                {t("Toggle list", "Ẩn/hiện bảng")}
              </button>
            </div>
          )}
          {modal === "Changelog" && (
            <p>
              {t(
                "1.0 · Local wheels, shareable lists and spin history.",
                "1.0 · Lưu vòng quay, chia sẻ danh sách và lịch sử quay.",
              )}
            </p>
          )}
        </Modal>
      )}
    </>
  );
}

import { useState } from "react";
import {
  faPalette,
  faFile,
  faFolderOpen,
  faFloppyDisk,
  faShareNodes,
  faMagnifyingGlass,
  faExpand,
  faCaretDown,
  faGlobe,
  faShuffle,
  faArrowDownAZ,
  faImage,
  faPlus,
  faChevronRight,
  faPencil,
  faBars,
} from "@fortawesome/free-solid-svg-icons";
const icons = {
  Palette: faPalette,
  File: faFile,
  Folder: faFolderOpen,
  Save: faFloppyDisk,
  Share: faShareNodes,
  Search: faMagnifyingGlass,
  Expand: faExpand,
  Caret: faCaretDown,
  Globe: faGlobe,
  Shuffle: faShuffle,
  Sort: faArrowDownAZ,
  Image: faImage,
  ImageOptions: faCaretDown,
  Plus: faPlus,
  ChevronRight: faChevronRight,
  Pencil: faPencil,
  Menu: faBars,
};
export function Icon({ name }) {
  if (icons[name]) {
    const [w, h, , , path] = icons[name].icon;
    return (
      <svg
        className="ui-icon"
        aria-hidden="true"
        viewBox={"0 0 " + w + " " + h}
        fill="currentColor"
      >
        <path d={path} />
      </svg>
    );
  }
  return <img width="16" height="16" alt="" src={"./images/" + name + ".svg"} />;
}
const menu = [
  ["Palette", "Customize", "Tùy chỉnh"],
  ["File", "New", "Tạo mới"],
  ["Folder", "Open", "Mở"],
  ["Save", "Save", "Lưu"],
  ["Share", "Share", "Chia sẻ"],
  ["Search", "Gallery", "Mẫu"],
  ["Expand", "Fullscreen", "Toàn màn hình"],
  [null, "More", "Thêm"],
  ["Globe", "English", "Tiếng Việt"],
];
export default function Header({ act, vi, busy }) {
  const [open, toggle] = useState(false);
  return (
    <header className="flex items-center justify-between pl-4">
      <div className="flex items-center gap-2 text-[23.1px] font-medium">
        <img
          className="size-[38px]"
          width="38"
          height="38"
          alt=""
          src="./images/WheelOfNamesLogo.png"
        />
        Wheel of Names
      </div>
      <button
        className="hamburger px-4 text-2xl"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <Icon name="Menu" />
      </button>
      <nav className={open ? "open" : ""}>
        {menu.map(([icon, id, vn]) => {
          const label = vi ? vn : id;
          return (
            <button
              key={id}
              disabled={busy}
              title={label}
              aria-label={label}
              onClick={() => {
                toggle(false);
                act(id);
              }}
            >
              {icon && <Icon name={icon} />}
              <span className={id === "Fullscreen" ? "expand-label" : ""}>
                {label}
              </span>
              {id === "More" && <Icon name="Caret" />}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

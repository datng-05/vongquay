import { useState } from "react";
import { randomIndex } from "../utils/random";
// Snapshot supplied for the 2026 card. Keep local counters independent.
const activity2026 = { spins: 2_059_911_760, hours: 5_721_977 };
const formatCount = new Intl.NumberFormat("vi-VN");
function Card({ title, children, id }) {
  return (
    <article id={id}>
      <h2>
        <img src="./images/WheelEmblem.png" alt="" width="30" height="26" />
        {title}
      </h2>
      {children}
    </article>
  );
}
export default function Footer({ vi, data, act, onFaq }) {
  const [test, setTest] = useState([]);
  const t = (en, vn) => (vi ? vn : en);
  const topics = [
    [
      "How to Use the Wheel Spinner",
      "Hướng dẫn sử dụng",
      [
        [
          "Add Names or Entries",
          "Thêm tên",
          "Type or paste names into Entries, one per line. On a phone, scroll below the wheel to edit the list.",
          "Nhập hoặc dán mỗi tên trên một dòng. Trên điện thoại, danh sách nằm dưới vòng quay.",
        ],
        [
          "Spin the Wheel and Pick a Winner",
          "Quay và chọn người thắng",
          "Click the wheel or press Ctrl + Enter. Choose Remove to exclude the winning entry from the next round.",
          "Bấm vào vòng quay hoặc nhấn Ctrl + Enter. Chọn Loại tên này để bỏ người vừa trúng.",
        ],
        [
          "Save and Share Your Wheel",
          "Lưu và chia sẻ",
          "Changes are saved in this browser. Use Save to download a text file, Open to import one, or Share to copy a link containing the names.",
          "Dữ liệu tự lưu trên trình duyệt. Chọn Lưu để tải tệp, Mở để nhập tệp hoặc Chia sẻ để sao chép liên kết chứa tên.",
        ],
      ],
    ],
    [
      "Ways to Use a Spinning Wheel",
      "Ứng dụng của vòng quay",
      [
        [
          "Random Name Picker for Classrooms",
          "Gọi tên trong lớp",
          "Pick a student to answer the next question. Remove each winner to give everyone a turn.",
          "Chọn học sinh trả lời và loại tên đã chọn để cả lớp lần lượt tham gia.",
        ],
        [
          "Raffles, Giveaways and Prize Draws",
          "Bốc thăm",
          "Check the list for duplicate entries before drawing a prize. Review previous winners in Results.",
          "Kiểm tra tên trùng trước khi quay thưởng. Xem lại người đã trúng ở mục Kết quả.",
        ],
        [
          "Yes or No Wheel and Decision Maker",
          "Đưa ra quyết định",
          "Open Gallery to start a Yes or No wheel, or enter a few choices for dinner.",
          "Mở Mẫu để chọn vòng Có hoặc Không, hoặc nhập vài món ăn cho bữa tối.",
        ],
        [
          "Gaming and Streaming",
          "Trò chơi",
          "Pick a team captain, a character or the next challenge for your group.",
          "Chọn đội trưởng, nhân vật hoặc thử thách tiếp theo.",
        ],
      ],
    ],
    [
      "Wheel Spinner Features",
      "Tính năng",
      [
        [
          "Multi-Wheel Management",
          "Nhiều vòng quay",
          "Add a wheel for each activity. Switch between wheels using the selector above the wheel. Each keeps its own list, settings and results.",
          "Tạo một vòng cho mỗi hoạt động. Chuyển vòng bằng danh sách phía trên. Mỗi vòng có cấu hình, tên và kết quả riêng.",
        ],
        [
          "Custom Colors",
          "Tùy chỉnh màu",
          "Use Customize to choose four colors. The palette repeats around the wheel as you add names. Reset colors restores the original design.",
          "Chọn bốn màu lặp lại trên vòng quay hoặc khôi phục màu mặc định.",
        ],
        [
          "Your Own Visuals",
          "Ảnh của bạn",
          "Choose Add image for a custom center logo. A square image with space around the edges works best. On phones this control is under Advanced.",
          "Thêm ảnh vuông làm tâm vòng quay. Trên điện thoại, mở Nâng cao để chọn ảnh.",
        ],
        [
          "Spin Duration",
          "Thời gian quay",
          "Choose a duration between 1 and 15 seconds. If your device requests reduced motion, the wheel finishes quickly.",
          "Chọn từ 1 đến 15 giây. Khi thiết bị bật giảm chuyển động, vòng quay kết thúc nhanh.",
        ],
        [
          "Shuffle and Sort",
          "Trộn và sắp xếp",
          "Shuffle changes the order of the entries. Sort arranges them alphabetically. Neither changes the chances of a particular entry.",
          "Trộn hoặc sắp xếp tên theo thứ tự chữ cái mà vẫn giữ nguyên xác suất.",
        ],
        [
          "Instant Sharing",
          "Chia sẻ nhanh",
          "Share creates a link for a new copy of the list. Photos, settings and previous winners stay on your device.",
          "Liên kết tạo bản sao danh sách. Ảnh, cấu hình và kết quả cũ vẫn ở thiết bị của bạn.",
        ],
        [
          "Local Storage",
          "Lưu trên thiết bị",
          "Your browser keeps your wheels between visits. Clearing site data also removes them. Save important lists as text files for backup.",
          "Xóa dữ liệu trang sẽ xóa các vòng đã lưu. Hãy tải tệp để sao lưu danh sách quan trọng.",
        ],
        [
          "Spin History",
          "Lịch sử",
          "Results lists the latest winner first. Clearing results does not change the list of names.",
          "Người trúng gần nhất ở trên cùng. Xóa lịch sử vẫn giữ danh sách tên.",
        ],
        [
          "Presentation Mode",
          "Trình chiếu",
          "Use Fullscreen and collapse the entries panel to give the wheel more room on a projector or shared screen.",
          "Bật toàn màn hình và thu gọn bảng để trình chiếu.",
        ],
        [
          "Languages",
          "Ngôn ngữ",
          "Switch between English and Vietnamese in the navigation menu. Your names stay as entered.",
          "Đổi giữa tiếng Anh và tiếng Việt trong menu. Tên đã nhập được giữ nguyên.",
        ],
      ],
    ],
    [
      "Is the Wheel Truly Random?",
      "Vòng quay có ngẫu nhiên không?",
      [
        [
          "How a winner is chosen",
          "Cách chọn kết quả",
          "In random mode, each non-empty line has an equal chance. If a spin order is saved, the wheel follows that order first and resumes random draws when it runs out.",
          "Khi quay ngẫu nhiên, mỗi dòng có nội dung có cơ hội bằng nhau. Nếu đã lưu thứ tự, vòng quay sẽ chọn theo thứ tự đó trước và trở lại ngẫu nhiên khi hết lượt.",
        ],
        [
          "Can the same name win twice?",
          "Một tên có thể trúng hai lần không?",
          "Yes. Each draw is independent. A name entered twice has twice the chance of one entered once. Use Advanced to remove duplicates, or remove the winner after a spin.",
          "Có. Các lượt độc lập. Tên xuất hiện hai lần có cơ hội gấp đôi tên xuất hiện một lần. Dùng Nâng cao để xóa tên trùng.",
        ],
      ],
    ],
    [
      "Frequently Asked Questions",
      "Câu hỏi thường gặp",
      [
        [
          "Is Wheel of Names free?",
          "Có mất phí không?",
          "You can spin, save and share lists without signing in.",
          "Bạn có thể quay, lưu và chia sẻ danh sách mà không cần đăng nhập.",
        ],
        [
          "Is my data private?",
          "Ai xem được dữ liệu?",
          "Wheels are stored in this browser profile. Anyone who receives your share link can read the names in it. Avoid sharing sensitive lists.",
          "Dữ liệu lưu trong trình duyệt. Bất kỳ ai có liên kết chia sẻ đều đọc được tên.",
        ],
        [
          "Can I recover a list?",
          "Khôi phục danh sách thế nào?",
          "Select Open to switch to another saved wheel or import a previously downloaded text file.",
          "Chọn Mở để chuyển sang vòng đã lưu hoặc nhập tệp văn bản đã tải.",
        ],
      ],
    ],
  ];
  function card(i) {
    const [en, vn, items] = topics[i];
    return (
      <Card
        id={["guide", "ideas", "features", "random", "faq"][i]}
        title={t(en, vn)}
      >
        {i === 3 && (
          <>
            <p>
              {t(
                "Try a simulation with eight equal segments. It does not affect your history.",
                "Thử mô phỏng tám ô bằng nhau, không ảnh hưởng lịch sử.",
              )}
            </p>
            <button
              className="primary"
              onClick={() => {
                const bins = Array(8).fill(0);
                for (let n = 0; n < 10000; n++) bins[randomIndex(8)]++;
                setTest(bins);
              }}
            >
              {t("Run 10,000 Spins", "Mô phỏng 10.000 lượt")}
            </button>
            {test.map((n, j) => (
              <div className="flex items-center gap-2" key={j}>
                {j + 1}
                <progress max="1600" value={n} />
                {n}
              </div>
            ))}
          </>
        )}
        {items.map(([a, b, c, d]) => (
          <section key={a}>
            <h3>{t(a, b)}</h3>
            <p>{t(c, d)}</p>
          </section>
        ))}
        {i === 0 && (
          <button className="link" onClick={() => act("Gallery")}>
            {t("Try a sample wheel", "Thử vòng quay mẫu")}
          </button>
        )}
      </Card>
    );
  }
  return (
    <div className="info">
      <h1>
        {t(
          "Spin the Wheel – Free Random Name Picker",
          "Vòng quay chọn tên ngẫu nhiên miễn phí",
        )}
      </h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          {card(0)}
          {card(1)}
          <Card
            id="activity"
            title={t("Activity in 2026", "Hoạt động năm 2026")}
          >
            <dl
              title={t(
                "Sample totals plus activity on this device",
                "Số liệu mẫu cộng với hoạt động trên thiết bị này",
              )}
            >
              <dt>{t("Wheel spins", "Số lượt quay")}</dt>
              <dd>{formatCount.format(activity2026.spins + data.spins)}</dd>
              <dt>{t("Hours of spinning", "Số giờ quay")}</dt>
              <dd>
                {formatCount.format(
                  activity2026.hours + Math.floor(data.time / 3600),
                )}
              </dd>
            </dl>
          </Card>
        </div>
        <div>{card(2)}</div>
        <div>
          {card(3)}
          {card(4)}
        </div>
      </div>
      <footer>
        {["guide", "ideas", "features", "random", "faq"].map((id, i) => (
          <a
            key={id}
            href={"#" + id}
            onClick={id === "faq" ? onFaq : undefined}
          >
            {topics[i][vi ? 1 : 0]}
          </a>
        ))}
      </footer>
    </div>
  );
}

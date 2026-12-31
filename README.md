# Vòng quay chọn tên

Ứng dụng React, JavaScript, Vite, Tailwind CSS và Canvas. Không cần máy chủ dữ liệu.

## Chạy cục bộ

Dùng Node.js 22.12 trở lên và npm. Trong PowerShell tại thư mục dự án, chạy

```powershell
npm.cmd ci
npm.cmd run dev
```

Mở địa chỉ Vite in ra. Bấm English trong menu để chuyển sang tiếng Việt.

## Sử dụng

Âm lượng mặc định là 50%. Chọn Tùy chỉnh → Âm lượng → 0% để tắt tiếng.
Hai hiệu ứng cục bộ lấy từ Wheel of Names gồm [tiếng tích](https://wheelofnames.com/sounds/ding.mp3) và [tiếng vỗ tay của Yannick Lemieux](https://wheelofnames.com/sounds/SMALL_CROWD_APPLAUSE-Yannick_Lemieux-1268806408-soft.mp3).

- Nhập một tên mỗi dòng. Dòng trống được bỏ qua. Dòng trùng được tính là nhiều lượt dự thưởng.
- Bấm vòng quay hoặc Ctrl + Enter. Nút loại tên chỉ bỏ dòng vừa trúng.
- Dùng Tùy chỉnh để đổi màu, ảnh, tiêu đề và thời gian quay.
- Dữ liệu lưu trong localStorage của trình duyệt theo địa chỉ trang. Lưu tải danh sách hiện tại dạng TXT. Mở cho phép nhập TXT hoặc quản lý các vòng đã lưu.
- Chia sẻ đưa danh sách vào liên kết, không gồm ảnh hay lịch sử. Người nhận đọc được tất cả tên. Địa chỉ localhost chỉ dùng trên máy chạy dự án. Với danh sách dài nên dùng TXT.

## Quay theo thứ tự trên máy tính và điện thoại

Nhấn liên kết **Frequently Asked Questions** hoặc **Câu hỏi thường gặp** ở cuối trang. Chọn tên cho từng lượt rồi nhấn Lưu. Có thể lặp lại tên. Chọn Xóa tất cả và Lưu để hủy thứ tự.

Khi còn lượt đặt trước, kết quả theo thứ tự đã chọn. Khi hết lượt, ứng dụng quay ngẫu nhiên. Mỗi trình duyệt lưu riêng thứ tự còn lại của từng vòng. Liên kết chia sẻ chỉ chứa danh sách tên.

Tính năng này có trong cả bản build chính thức. Mọi người dùng đều có thể thiết lập thứ tự trên thiết bị của mình. Không dùng chế độ này cho bốc thăm ngẫu nhiên.

## Kiểm tra

Khi Vite đang chạy tại http://127.0.0.1:5173 và đã cài Microsoft Edge, chạy `npm.cmd test`. Playwright dùng phiên tạm để kiểm tra responsive và thao tác trên vòng quay.

## Build

Để dùng GitHub Pages, xuất bản nội dung của thư mục dist sau khi build. Dự án dùng đường dẫn tương đối để hỗ trợ cả trang con như /vongquay/. Hãy kiểm tra quyền phân phối logo và âm thanh trước khi công khai.

Chạy `npm.cmd run build` để tạo thư mục dist và `npm.cmd run preview` để xem bản build. Khi triển khai trên Vercel, dùng preset Vite và thư mục đầu ra dist.

## Mã nguồn

- src/components chứa bố cục, vòng quay, bảng tên, lịch sử, hộp thoại và hướng dẫn.
- src/hooks/useWheel.js điều khiển hoạt ảnh và góc dừng.
- src/utils chứa hàm vẽ Canvas, chọn ngẫu nhiên và xáo trộn.
- public/images chứa tài nguyên tải từ thiết kế Figma. public/sounds và src/assets được dành cho tài nguyên bổ sung.


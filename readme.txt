DIGITAL PORTFOLIO — NGUYỄN TUẤN HUY

CẤU TRÚC WEBSITE (ĐÃ TÁCH 3 TRANG THEO ĐỀ BÀI)
- index.html: Trang Giới thiệu / hồ sơ cá nhân.
- projects.html: Trang Dự án, sáu bài tập, quy trình, minh chứng và thư viện PDF.
- reflection.html: Trang Tổng kết, thách thức, cách xử lý, bài học và định hướng.
- styles.css: Giao diện Material Liquid Glass màu xanh, responsive và print styles.
- script.js: Bộ lọc dự án, modal có hỗ trợ bàn phím, highlight kính phản chiếu, chuyển đổi giao diện sáng/tối và phản hồi khi tương tác (gợn sáng khi nhấn, thư mục nghiêng theo con trỏ, thanh tiến độ đọc).
- Nút Chế độ tối/sáng xuất hiện trên cả 3 trang; lựa chọn được lưu trong trình duyệt và đồng bộ khi chuyển trang.
- assets/: 7 PDF, ảnh infographic trích từ trang 6 báo cáo Bài 5.

GIAO DIỆN
- Material Liquid Glass: nền xanh có ánh sáng khuếch tán, bề mặt kính nhiều lớp, viền phản chiếu, highlight di chuyển nhẹ theo con trỏ.
- Hiệu ứng là lớp trang trí; nội dung, hình ảnh và PDF không bị làm mờ.
- Trình duyệt không hỗ trợ backdrop-filter vẫn có nền thay thế dễ đọc.
- Giao diện sáng là mặc định; Light Mode là mặc định cho lượt truy cập mới. Sau khi người dùng chủ động đổi chế độ, lựa chọn được lưu bằng localStorage với khóa digital-portfolio-theme-v2.

CHẠY THỬ
Mở Terminal/PowerShell tại thư mục này và chạy: py -m http.server 8000
Sau đó truy cập http://localhost:8000

ĐƯA WEBSITE LÊN MẠNG
1. Tạo repository GitHub mới.
2. Upload toàn bộ nội dung thư mục portfolio_site, giữ nguyên cấu trúc assets.
3. Settings → Pages → Deploy from a branch → main → /(root) → Save.
4. Chờ GitHub Pages cấp URL công khai. Có thể dùng Netlify Drop để triển khai tương tự.

NHỮNG ĐIỂM CẦN NGƯỜI DÙNG BỔ SUNG / XÁC MINH THỰC TẾ
- Bài 1: cây thư mục trên trang dự án là cấu trúc đề xuất; cần chụp ảnh cây thư mục thực tế trên máy nếu muốn dùng làm minh chứng cá nhân.
- Bài 2: năm truy vấn toán tử là mẫu để tái thực hiện, không được trình bày như lịch sử truy vấn đã chạy. Hãy chạy truy vấn, chụp ảnh màn hình thật và bổ sung vào thư mục minh chứng.
- Bài 5: ảnh infographic v2 được trích từ trang 6 báo cáo PDF. Các số liệu trên ảnh cần nguồn dẫn cụ thể trước khi công khai.
- Bài 7D: báo cáo còn điểm chưa nhất quán về trạng thái Draft/Publish và kiểm thử. Cần xác minh Zapier thực tế; hiện chỉ giới thiệu như dự án mở rộng/cấu hình thử nghiệm, không khẳng định đang tự động chạy.
- Kiểm tra quyền chia sẻ và che dữ liệu cá nhân không cần thiết trong PDF/ảnh trước khi xuất bản.
- Kiểm thử giao diện thật trên Chrome/Edge desktop và điện thoại; bản build chưa thể tự xác nhận hiển thị trên mọi thiết bị.

XUẤT PDF
Mở từng trang trên Chrome/Edge → Ctrl+P → Save as PDF. Chọn Background graphics để giữ màu nền; lặp lại với ba trang để có bộ PDF lưu trữ.


LOGO THANH ĐIỀU HƯỚNG: Thay assets/logo.png bằng logo PNG riêng của bạn (có thể nền trong suốt, vuông hoặc ngang). Không cần sửa HTML/CSS. Xem assets/avatar-huong-dan.txt.
ẢNH CHÂN DUNG: assets/avatar.png vẫn được dùng cho ảnh chân dung lớn ở trang Giới thiệu; tệp này độc lập với logo.


MOTION UPDATE — 2026-12-28
- Lenis 1.3.32 is loaded from unpkg as a progressive enhancement for smooth wheel scrolling.
- If the CDN is unavailable or reduced motion is enabled, native browser scrolling remains available.
- The desktop navigation condenses into a floating glass capsule after scrolling.
- The homepage project overview uses a sticky intro and a six-step progress indicator.
- Hero copy enters in a gentle sequence; only the ambient background glow follows the pointer.
- The portrait remains completely stationary.
- Project cards, scroll reveals and existing page transitions are retained.

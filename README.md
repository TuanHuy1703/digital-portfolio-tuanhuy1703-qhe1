# digital-portfolio-tuanhuy1703-qhe1
Personal Digital Portfolio – UEB VNU – Nguyễn Tuấn Huy – QHE 1

## Theme and first-visit guide
- A first-time visitor starts in Dark Mode.
- The topbar guide contains six steps.
- The guide's final step requires the user to switch from Dark Mode to Light Mode using the actual theme switch.
- There is no Finish or Skip button; the guide completes only after that theme-switch action.
- After completion, the saved Light/Dark preference is preserved across pages and tabs.

## PDF reader
- PDF files open in a custom responsive reader powered by Mozilla PDF.js.
- The reader supports page navigation, direct page entry, zoom, fit-to-width, opening the original PDF, and downloading.
- PDF.js is loaded on demand from jsDelivr the first time a PDF is opened, so it does not add weight to the initial page load.
- An internet connection is required to load the PDF.js library; the PDF documents themselves remain hosted in this site bundle.

## PDF Reader v10

Trình xem PDF tích hợp sử dụng PDF.js 6.5.438 và thử lần lượt unpkg, jsDelivr, esm.sh nếu một CDN không truy cập được. PDF.js nhận URL tài liệu trực tiếp thay vì phụ thuộc vào một lệnh `fetch()` riêng, giảm lỗi tải do redirect/CORS và cho phép PDF.js tự quản lý việc tải tài liệu. `netlify.toml` bổ sung CORS và Cross-Origin-Resource-Policy cho PDF ở thư mục gốc và `assets/`. Khi lỗi, trình đọc hiển thị thông báo cùng hướng xử lý phù hợp và có nút thử tải lại.


## Chạy thử cục bộ trên Windows

Không mở `index.html` bằng cách nhấp đúp nếu muốn thử trình đọc PDF.js. Khi trang chạy từ `file://`, trình duyệt chặn JavaScript tải PDF cục bộ; các liên kết PDF sẽ được để cho trình xem PDF mặc định của trình duyệt xử lý.

Để thử đúng trình đọc PDF.js, mở CMD hoặc PowerShell tại thư mục dự án và chạy:

```powershell
py -m http.server 8000
```

Sau đó mở `http://localhost:8000/` trong trình duyệt. Khi deploy lên Netlify, mở URL HTTPS của website như bình thường.


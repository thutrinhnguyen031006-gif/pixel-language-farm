# Làng Mầm

Game web pixel, giao diện tiếng Việt, học tiếng Anh và tiếng Hàn. Dùng chuột hoặc chạm vào địa điểm trên bản đồ để chơi.

## Chạy trên GitHub Pages

Có hai cách đưa game lên GitHub Pages.

- Bản một file: dùng `lang-mam-index.html`, đổi tên thành `index.html` rồi tải lên thư mục gốc. Cũng có thể sao chép toàn bộ nội dung vào `index.html` trên GitHub.
- Bản tách file: tải `index.html`, `style.css`, `art.js`, `lessons.js` và `game.js` lên cùng thư mục gốc. Commit vào nhánh mà Pages đang dùng. Để giữ trang tải mã nguồn, tải thêm `tai-game.html`, `lang-mam-index.html`, `README.md` và gói `lang-mam.zip`. Nếu chỉ đăng game, có thể bỏ liên kết đến `tai-game.html` ở cuối `index.html`.

Nếu repo đã có `index.html`, lưu bản cũ trước nếu muốn giữ nó.

## Chỉnh game

- `index.html`: bố cục, tiêu đề và nút trên bản đồ.
- `style.css`: màu, font, kích thước nút và bố cục điện thoại. Font tự chuyển về font dự phòng nếu trình duyệt không tải được Google Fonts.
- `art.js`: bản đồ và sprite pixel vẽ bằng Canvas.
- `game.js`: ngân sách, vườn, nhiệm vụ, mini game và logic luyện tập.
- `lessons.js`: thêm từ hoặc câu theo thứ tự tiếng Anh, tiếng Hàn, nghĩa tiếng Việt. Tình huống tham chiếu các mục bằng chỉ số bắt đầu từ 0. Chỉ số đầu tiên là đáp án đúng. Nếu sắp xếp lại thẻ, cập nhật chỉ số tình huống cùng lúc.

## Ngày và đêm

Chế độ tự động dùng giờ Việt Nam. Bản đồ vào ban ngày từ 06:00 đến trước 18:00, ban đêm từ 18:00 đến trước 06:00. Chọn Ban ngày hoặc Ban đêm bên cạnh đồng hồ để giữ cảnh đó. Đổi giờ chuyển cảnh tại `daylightStarts` và `nightStarts` trong `game.js`. Để cập nhật từ phiên bản cũ trên GitHub Pages, thay bốn file `index.html`, `style.css`, `art.js` và `game.js` bằng bản mới cùng lúc.

## Học trong game

Sổ học từ có bốn chủ đề, mỗi lượt luyện gồm năm câu. Chợ có hội thoại và tình huống marketing. Kho có tình huống kế toán–kiểm toán.

Từ vựng thông thường được chọn lọc từ PDF **2000 từ vựng tiếng Anh B2**. Mẫu giao tiếp được chọn lọc và biên tập từ PDF **600 Câu Giao Tiếp Tiếng Anh Thông Dụng**. Thuật ngữ kế toán–kiểm toán được chọn lọc từ PDF **Từ vựng tiếng Anh KTT1 cho Tài chính và Kế toán**. Bộ marketing, tình huống trong làng và bản tiếng Hàn được biên soạn bổ sung cho game.

Tiến độ dùng localStorage của trang. Mỗi trình duyệt và mỗi địa chỉ web có dữ liệu riêng.

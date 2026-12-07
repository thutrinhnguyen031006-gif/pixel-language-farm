# Làng Mầm

Game web pixel, giao diện tiếng Việt, học tiếng Anh và tiếng Hàn. Dùng chuột hoặc chạm vào địa điểm trên bản đồ để chơi.

## Chạy trên GitHub Pages

GitHub Pages chạy sáu file `index.html`, `style.css`, `art.js`, `lessons.js`, `game.js`, `district.js`, `world.js` và `friends.js` từ thư mục gốc của nhánh `main`. Khi cập nhật game, có thể đưa thay đổi lên nhánh riêng và gộp vào `main` sau khi kiểm tra.

## Chỉnh game

- `index.html`: bố cục, tiêu đề và nút trên bản đồ.
- `style.css`: màu, font, kích thước nút và bố cục điện thoại. Font tự chuyển về font dự phòng nếu trình duyệt không tải được Google Fonts.
- `art.js`: bản đồ và sprite pixel vẽ bằng Canvas.
- `game.js`: ngân sách, vườn, nhiệm vụ, mini game và logic luyện tập.
- `world.js`: camera, nút điều khiển, nhân vật, mèo, các điểm đến và đường đi.
- `lessons.js`: thêm từ hoặc câu theo thứ tự tiếng Anh, tiếng Hàn, nghĩa tiếng Việt. Tình huống tham chiếu các mục bằng chỉ số bắt đầu từ 0. Chỉ số đầu tiên là đáp án đúng. Nếu sắp xếp lại thẻ, cập nhật chỉ số tình huống cùng lúc.

## Khám phá làng

Dùng WASD hoặc phím mũi tên trên bàn phím. Trên điện thoại, giữ nút mũi tên hoặc chạm vào mặt đất. Chạm biển hiệu để mở cửa sổ địa điểm. Nút **Bản đồ** cho phép chọn nơi đến để nhân vật tự đi. Nút **Nhân vật** đổi diện mạo và lưu lựa chọn trên trình duyệt.

## Ngày và đêm

Chế độ tự động dùng giờ Việt Nam. Bản đồ vào ban ngày từ 06:00 đến trước 18:00, ban đêm từ 18:00 đến trước 06:00. Chọn Ban ngày hoặc Ban đêm bên cạnh đồng hồ để giữ cảnh đó. Đổi giờ chuyển cảnh tại `daylightStarts` và `nightStarts` trong `game.js`.

## Học trong game

Sổ học từ có bốn chủ đề, mỗi lượt luyện gồm năm câu. Chợ có hội thoại và tình huống marketing. Kho có tình huống kế toán–kiểm toán.

Từ vựng thông thường được chọn lọc từ PDF **2000 từ vựng tiếng Anh B2**. Mẫu giao tiếp được chọn lọc và biên tập từ PDF **600 Câu Giao Tiếp Tiếng Anh Thông Dụng**. Thuật ngữ kế toán–kiểm toán được chọn lọc từ PDF **Từ vựng tiếng Anh KTT1 cho Tài chính và Kế toán**. Bộ marketing, tình huống trong làng và bản tiếng Hàn được biên soạn bổ sung cho game.

Tiến độ dùng localStorage của trang. Mỗi trình duyệt và mỗi địa chỉ web có dữ liệu riêng.

## Nhà học và bạn bè

- `district.js` chứa bốn nhà học, các chủ đề, bảng màu và nội thất pixel. `lessons.js` chứa thẻ từ và tình huống. Mỗi bàn mở một nhóm bài ở cả hai ngôn ngữ.
- Đổi bảng màu trong **Nhân vật → Bảng màu**. Chế độ ngày và đêm tiếp tục hoạt động với mỗi bảng màu.
- Chọn **Bạn bè → Tạo link mời**. Bạn mở link và gửi lại mã phản hồi. Dán mã vào phòng đã tạo để ghép hai trình duyệt. Danh sách bạn được lưu trên thiết bị. Hai người nhìn thấy nhau khi ở cùng khu và học theo tiến độ riêng.
- `friends.js` dùng WebRTC và STUN. Bản tĩnh chưa có dịch vụ chuyển tiếp TURN. Một số mạng có thể cần hai người dùng cùng Wi-Fi.

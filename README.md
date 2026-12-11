# Làng Mầm

Game web pixel, giao diện tiếng Việt, học tiếng Anh và tiếng Hàn. Dùng chuột hoặc chạm vào địa điểm trên bản đồ để chơi.

## Chạy trên GitHub Pages

GitHub Pages chạy game từ thư mục gốc của nhánh `main`. Giữ các file HTML, CSS, JavaScript và thư mục `assets` ở cùng phiên bản. Khi cập nhật game, đưa thay đổi lên nhánh riêng để kiểm tra trước khi gộp vào `main`.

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

## Vườn học từ, nghe và ôn tập

learn.js chứa cây trồng, chủ đề Nông trại, giọng đọc, nhận giọng nói và lịch ôn tập.

- Vườn trồng được cà rốt, bắp cải, ngô, cà chua và bí ngô. Mua hạt và bán nông sản ở chợ. Sau khi gieo, mỗi bước tưới, chăm và thu hoạch là một câu hỏi ngoại ngữ. Bước chăm mầm là câu hỏi nghe. Đúng ngay lần đầu cả ba bước thì được thu gấp đôi.
- Nút loa cạnh mỗi từ đọc từ đó bằng giọng của trình duyệt (en-US hoặc ko-KR). Nếu máy chưa cài giọng tiếng Hàn, game báo một lần.
- Phát âm dùng micro và nhận giọng nói của Chrome hoặc Edge. Đọc khớp khoảng 75% trở lên thì đạt.
- Ôn tập dùng hộp Leitner 0–6. Đúng ngay lần đầu thì từ lên một hộp, lần ôn sau giãn ra 10 phút, 1, 3, 7, 16 rồi 35 ngày. Sai thì từ về hộp 0 và được hỏi lại sau một phút. Lượt luyện ưu tiên từ đến hạn, sau đó tới từ mới. Màn Ôn tập có chuỗi ngày học, tỷ lệ đúng, mức thuộc từng chủ đề (hộp 3 trở lên) và các từ hay nhầm.
- Thêm cây trồng ở `crops`, thêm từ ở `lessons['Nông trại']` trong learn.js.

Nhà học và bạn bè

- `district.js` chứa bốn nhà học, các chủ đề, bảng màu và nội thất pixel. `lessons.js` chứa thẻ từ và tình huống. Mỗi bàn mở một nhóm bài ở cả hai ngôn ngữ.
- Màu nền và đồ vật được phối theo từng khu. Đồng hồ điều khiển ánh sáng ban ngày và ban đêm.
- Chọn **Bạn bè → Tạo link mời**. Bạn mở link và gửi lại mã phản hồi. Dán mã vào phòng đã tạo để ghép hai trình duyệt. Danh sách bạn được lưu trên thiết bị. Hai người nhìn thấy nhau khi ở cùng khu và học theo tiến độ riêng.
- `friends.js` dùng WebRTC và STUN. Bản tĩnh chưa có dịch vụ chuyển tiếp TURN. Một số mạng có thể cần hai người dùng cùng Wi-Fi.

## Đồ họa làng ven suối

Bản đồ dùng sprite riêng cho bốn loại cây, bốn nhà học, nhà bà, kho, chợ và giếng. Nội thất có bàn đọc, bàn trà, bàn thiết kế, bàn kế toán, tủ sách và chậu hoa. Thảm cỏ, đường, dòng nước, luống trồng và ánh đèn được vẽ bằng Canvas để dùng với chế độ ngày–đêm và bảng màu. Xem cách sắp xếp sprite trong [assets/README.md](assets/README.md).

## Thị trấn và chuyến giao đầu tiên

- Dùng **Bản đồ** để tìm trường, bệnh viện, trại và bến xe. Tại bến, một chuyến taxi tốn 2 xu.
- Sau khi mở quầy hội chợ, nói chuyện với cô Hà để nhận giấy mời. Giao cho y tá Vy, sau đó mang một quả trứng gà đến chị Nhi. Các bước có trong **Nhiệm vụ**.
- Trong **Chăn nuôi**, mua con giống và cám, cho ăn rồi chờ thu sản phẩm. Sản phẩm bán được ở chợ. Đồng hồ nuôi tiếp tục tính thời gian khi đóng game.
- Trường, bệnh viện và chợ có lượt thoại tiếng Anh hoặc tiếng Hàn. Trong phòng bạn bè, hai người có thể chọn **Chơi hội thoại hai người** rồi thay phiên chọn câu đáp.
- `town.js` chứa nội dung, tiến độ câu chuyện và chăn nuôi. `town-art.js` chứa màu từng khu, xe, người đi chợ và sprite vật nuôi.

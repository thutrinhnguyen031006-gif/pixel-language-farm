# Làng Mầm

Game web pixel, giao diện tiếng Việt, học tiếng Anh và tiếng Hàn. Dùng chuột hoặc chạm vào địa điểm trên bản đồ để chơi.

## Chạy trên GitHub Pages

GitHub Pages chạy game từ thư mục gốc của nhánh `main`. Giữ các file HTML, CSS, JavaScript và thư mục `assets` ở cùng phiên bản. Khi cập nhật game, đưa thay đổi lên nhánh riêng để kiểm tra trước khi gộp vào `main`.

## Chỉnh game

- `index.html`: bố cục, tiêu đề và nút trên bản đồ.
- `style.css`: màu, font, kích thước nút và bố cục điện thoại. Chữ dùng font pixel Super Pixel (bản thêm dấu tiếng Việt) trong `assets/fonts`. Cỡ chữ được tính theo mật độ điểm ảnh của màn hình để chữ luôn sắc nét.
- `pixel-kit.js`: bộ vẽ pixel chung cho nhà, cây, xe, vật nuôi và nội thất, cùng một kiểu viền và bảng màu.
- `characters.js`: nhân vật chibi đầu to, tủ đồ (tóc, áo, quần váy, mũ, kính) và diện mạo dân làng.
- `farm.js`: nông trại kiểu Township, nhà máy, kho, bảng đơn hàng, cấp độ và màn Lộ trình.
- `path.js`: lộ trình học A1 → B2.
- `art.js`: bản đồ và sprite pixel vẽ bằng Canvas.
- `game.js`: ngân sách, vườn, nhiệm vụ, mini game và logic luyện tập.
- `world.js`: camera, nút điều khiển, nhân vật, mèo, các điểm đến và đường đi.
- `lessons.js`: thêm từ hoặc câu theo thứ tự tiếng Anh, tiếng Hàn, nghĩa tiếng Việt. Tình huống tham chiếu các mục bằng chỉ số bắt đầu từ 0. Chỉ số đầu tiên là đáp án đúng. Nếu sắp xếp lại thẻ, cập nhật chỉ số tình huống cùng lúc.

## Khám phá làng

Dùng WASD hoặc phím mũi tên trên bàn phím. Trên điện thoại, giữ nút mũi tên hoặc chạm vào mặt đất. Đi tới cửa một địa điểm là tự vào, không cần bấm. Chạm biển tên thì nhân vật tự đi tới cửa rồi vào. Trong nhà học, bước tới bàn là mở bài, bước xuống cửa là ra làng. Biển tên nằm dưới nhân vật nên không che ai. Nút **Tủ đồ** phối tóc, áo, quần váy, mũ và màu sắc. Một số món mua bằng xu, mua một lần là dùng mãi.

## Lộ trình học

Nút **Lộ trình** chia bài theo Khung tham chiếu chung châu Âu (CEFR): A1 Khởi đầu, A2 Sơ cấp, B1 Trung cấp, B2 Trung cao cấp. Tiếng Hàn đặt tương ứng TOPIK cấp 1–4. Mỗi bậc có bốn bài với mục tiêu "làm được", tám thẻ từ và ba bước Học → Luyện → Kiểm tra. Bài kiểm tra có tám câu gồm chọn nghĩa, chọn từ và nghe. Đúng ngay lần đầu từ 6/8 câu là qua bài, mở bài tiếp theo và được 20 xu cùng 30 XP; 7/8 được hai sao, 8/8 được ba sao. Bậc B2 dùng lại bộ Marketing, Kế toán – Kiểm toán và từ vựng B2 có sẵn. Thêm hoặc sửa bài trong `pathStages` ở `path.js`.

## Nông trại kiểu Township

- Ruộng lớn theo thời gian thật. Gieo hạt tốn xu, mỗi ô thu 2 nông sản. Có nút gieo hết và thu hoạch hết. Mua thêm ô ruộng bằng xu, tối đa 12 ô.
- Cây mở khóa theo cấp: lúa mì và cà rốt (cấp 1), ngô (2), bắp cải (3), cà chua (4), bí ngô (5).
- **Tưới nhanh**: trả lời một câu của bài đang học trên lộ trình. Đúng ngay lần đầu thì thời gian còn lại giảm một nửa.
- Nhà máy: Lò bánh, Xưởng cám (cám cho vật nuôi ở trại), Xưởng sữa, Bếp làng, Khung dệt. Mỗi nhà máy làm một mẻ một lúc.
- **Đơn hàng** viết bằng ngoại ngữ đang học. Giao mà không bấm Dịch được thêm 5 XP. Nút Nghe đọc to đơn hàng.
- Cấp độ tính từ XP kiếm được khi học, thu hoạch, chế biến và giao hàng. Thay giá, thời gian và công thức trong `farmCrops` và `farmFactories` ở `farm.js`.

## Ngày và đêm

Chế độ tự động dùng giờ Việt Nam. Bản đồ vào ban ngày từ 06:00 đến trước 18:00, ban đêm từ 18:00 đến trước 06:00. Chọn Ban ngày hoặc Ban đêm bên cạnh đồng hồ để giữ cảnh đó. Đổi giờ chuyển cảnh tại `daylightStarts` và `nightStarts` trong `game.js`.

## Học trong game

Sổ học từ có bốn chủ đề, mỗi lượt luyện gồm năm câu. Chợ có hội thoại và tình huống marketing. Kho có tình huống kế toán–kiểm toán.

Từ vựng thông thường được chọn lọc từ PDF **2000 từ vựng tiếng Anh B2**. Mẫu giao tiếp được chọn lọc và biên tập từ PDF **600 Câu Giao Tiếp Tiếng Anh Thông Dụng**. Thuật ngữ kế toán–kiểm toán được chọn lọc từ PDF **Từ vựng tiếng Anh KTT1 cho Tài chính và Kế toán**. Bộ marketing, tình huống trong làng và bản tiếng Hàn được biên soạn bổ sung cho game.

Tiến độ dùng localStorage của trang. Mỗi trình duyệt và mỗi địa chỉ web có dữ liệu riêng.

## Vườn học từ, nghe và ôn tập

learn.js chứa chủ đề Nông trại, icon nông sản, giọng đọc, nhận giọng nói và lịch ôn tập.

- Nút loa cạnh mỗi từ đọc từ đó bằng giọng của trình duyệt (en-US hoặc ko-KR). Nếu máy chưa cài giọng tiếng Hàn, game báo một lần.
- Phát âm dùng micro và nhận giọng nói của Chrome hoặc Edge. Đọc khớp khoảng 75% trở lên thì đạt.
- Ôn tập dùng hộp Leitner 0–6. Đúng ngay lần đầu thì từ lên một hộp, lần ôn sau giãn ra 10 phút, 1, 3, 7, 16 rồi 35 ngày. Sai thì từ về hộp 0 và được hỏi lại sau một phút. Lượt luyện ưu tiên từ đến hạn, sau đó tới từ mới. Màn Ôn tập có chuỗi ngày học, tỷ lệ đúng, mức thuộc từng chủ đề (hộp 3 trở lên) và các từ hay nhầm.
- Thêm từ ở `lessons['Nông trại']` trong learn.js.

Nhà học và bạn bè

- `district.js` chứa bốn nhà học, các chủ đề, bảng màu và nội thất pixel. `lessons.js` chứa thẻ từ và tình huống. Mỗi bàn mở một nhóm bài ở cả hai ngôn ngữ.
- Màu nền và đồ vật được phối theo từng khu. Đồng hồ điều khiển ánh sáng ban ngày và ban đêm.
- Chọn **Bạn bè → Tạo link mời**. Bạn mở link và gửi lại mã phản hồi. Dán mã vào phòng đã tạo để ghép hai trình duyệt. Danh sách bạn được lưu trên thiết bị. Hai người nhìn thấy nhau khi ở cùng khu và học theo tiến độ riêng.
- `friends.js` dùng WebRTC và STUN. Bản tĩnh chưa có dịch vụ chuyển tiếp TURN. Một số mạng có thể cần hai người dùng cùng Wi-Fi.

## Đồ họa làng ven suối

Nhà, cây, cỏ, xe, vật nuôi và nội thất được vẽ cùng một kiểu: màu phẳng tươi, viền đậm một điểm ảnh, mái bậc và cửa sổ có hộp hoa. Mọi thứ vẽ bằng Canvas trong `pixel-kit.js`, không cần tệp ảnh, để dùng được với chế độ ngày–đêm. Xem giấy phép font trong [assets/README.md](assets/README.md).

## Thị trấn và chuyến giao đầu tiên

- Dùng **Bản đồ** để tìm trường, bệnh viện, trại và bến xe. Tại bến, một chuyến taxi tốn 2 xu.
- Sau khi mở quầy hội chợ, nói chuyện với cô Hà để nhận giấy mời. Giao cho y tá Vy, sau đó mang một quả trứng gà đến chị Nhi. Các bước có trong **Nhiệm vụ**.
- Trong **Chăn nuôi**, mua con giống và cám, cho ăn rồi chờ thu sản phẩm. Sản phẩm bán được ở chợ. Đồng hồ nuôi tiếp tục tính thời gian khi đóng game.
- Trường, bệnh viện và chợ có lượt thoại tiếng Anh hoặc tiếng Hàn. Trong phòng bạn bè, hai người có thể chọn **Chơi hội thoại hai người** rồi thay phiên chọn câu đáp.
- `town.js` chứa nội dung, tiến độ câu chuyện và chăn nuôi. `town-art.js` chứa màu từng khu, xe, người đi chợ và sprite vật nuôi.

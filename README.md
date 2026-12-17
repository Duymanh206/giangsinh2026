# ★ Merry Christmas ★ — Thiệp Giáng Sinh 3D Tương Tác

Website thiệp Giáng sinh 3D tương tác lung linh xây dựng bằng **Vite + React + Three.js**, tối ưu sẵn để deploy trực tiếp lên **Vercel**.

## Tính năng nổi bật
- **Màn hình khóa mùa đông (`2512`)**: Nền xanh tuyết rơi nhẹ, ảnh đại diện bo góc bên trái, bàn phím số bên phải, rung khi nhập sai và hiệu ứng ngôi sao vàng lóe sáng khi mở khóa.
- **Bầu trời đêm & Không gian 3D huyền ảo**:
  - **Ông già Noel & Cỗ xe tuần lộc 3D** (có chú tuần lộc đầu đàn Rudolph mũi đỏ phát sáng) bay lượn vòng cung ngang qua mặt trăng, để lại vệt bụi sao vàng lấp lánh rơi dần xuống.
  - **Cực quang (Aurora Borealis)** xanh ngọc – tím nhạt uốn lượn mềm mại phía sau cây thông.
  - **Sao băng** thi thoảng xẹt ngang bầu trời đêm & **hạt bụi vàng phép thuật** bay lơ lửng quanh cây thông.
  - **Ánh sáng nâng cấp với Selective Bloom**: Ngôi sao vàng đỉnh cây rực rỡ, dây đèn LED đổi màu mềm mại, quả châu phản chiếu ánh sáng và mặt tuyết lấp lánh dưới ánh đèn.
  - **Tuyết rơi đa lớp**: Kết hợp tuyết mịn, bông tuyết vừa và lớp tuyết **bokeh mờ** gần camera tạo chiều sâu.
- **Khung ảnh Polaroid treo quanh cây thông**: Tự động quét toàn bộ ảnh thật trong `public/images/`, bấm vào ảnh bất kỳ để mở Lightbox xem ảnh lớn và lướt `<` `>`.
- **Bức thư tình dành cho người yêu**: Bấm vào người tuyết, bong bóng chat hoặc hộp quà để mở phong thư giấy kem có hoa văn Giáng sinh, trái tim & bông tuyết bay lên dịu dàng, chữ chạy typewriter và dải ảnh thu nhỏ của hai đứa phía dưới.
- **Nhạc nền linh hoạt**: Tự động phát file `.mp3` trong `public/music/` (hoặc phát giai điệu hộp nhạc Giáng sinh dịu nhẹ nếu chưa có file `.mp3`), kèm nút bật/tắt nhạc ở góc trên bên phải.

## Tùy chỉnh nhanh
Mở file `src/config.js` để thay đổi:
- Mật khẩu mở khóa (`passcode`, mặc định `2512`)
- Tốc độ & quỹ đạo bay của ông già Noel (`santaSleigh`)
- Lời nhắn bong bóng chat người tuyết (`snowmanMessages`)
- Nội dung bức thư tình (`letter`)
- Danh sách ảnh (`images` — tự động quét từ `public/images/`) và nhạc nền (`music` — chỉ cần thả file `.mp3` vào `public/music/`)

## Chạy cục bộ & Build
```bash
npm install
npm run dev
npm run build
```

# ★ Merry Christmas ★ — Thiệp Giáng Sinh 3D Tương Tác

Website thiệp Giáng sinh 3D tương tác xây dựng bằng **Vite + React + Three.js**, tối ưu sẵn để deploy trực tiếp lên **Vercel**.

## Tính năng nổi bật
- **Màn hình khóa mùa đông (`2512`)**: Nền xanh tuyết rơi nhẹ, ảnh đại diện bo góc bên trái, bàn phím số bên phải, rung khi nhập sai và hiệu ứng ngôi sao vàng lóe sáng khi mở khóa.
- **Không gian 3D tương tác 360°**: Trời đêm đầy sao, mặt trăng sáng, đồi tuyết, rừng thông, tuyết rơi 3D, cây thông Noel lớn với ngôi sao phát sáng, đèn LED nhiều màu, quả châu, hộp quà và người tuyết đội mũ chóp quàng khăn đỏ.
- **Khung ảnh Polaroid treo quanh cây thông**: Tự động quét toàn bộ ảnh thật trong `public/images/`, bấm vào ảnh bất kỳ để mở Lightbox xem ảnh lớn và lướt `<` `>`.
- **Thư Giáng sinh hiệu ứng Typewriter**: Bấm vào người tuyết, bong bóng chat hoặc hộp quà để mở bức thư giấy kem ấm áp kèm dải ảnh thu nhỏ.
- **Nhạc nền linh hoạt**: Tự động phát file `.mp3` trong `public/music/` (hoặc phát giai điệu hộp nhạc Giáng sinh nhẹ nhàng nếu chưa có file `.mp3`), kèm nút bật/tắt nhạc ở góc trên bên phải.

## Tùy chỉnh nhanh
Mở file `src/config.js` để thay đổi:
- Mật khẩu mở khóa (`passcode`, mặc định `2512`)
- Danh sách câu nhắn của người tuyết (`snowmanMessages`)
- Nội dung bức thư Giáng sinh (`letter`)
- Danh sách ảnh (`images` — tự động quét từ `public/images/`)
- Nhạc nền (`music` — chỉ cần thả file `.mp3` vào `public/music/`)

## Chạy cục bộ & Build
```bash
npm install
npm run dev
npm run build
```

import { discoveredImages, discoveredMusic } from 'virtual:public-assets';

/**
 * ============================================================================
 * CẤU HÌNH THIỆP GIÁNG SINH 3D (Dễ dàng chỉnh sửa tại đây)
 * ============================================================================
 */

// Danh sách ảnh thực tế được quét từ thư mục public/images/
// Bạn có thể tự thay đổi thứ tự, thêm hoặc bớt đường dẫn ảnh tại đây.
const DEFAULT_IMAGES = [
  '/images/1.jpg',
  '/images/1797488870331_546458836576710944_5003133198152435931_e5dcf73130584a35a9fb24f0a980e59b.jpg',
  '/images/1797488870361_546458836576710944_5003133198152435931_ec7b0553af77af4565bb51f96df5e4c4.jpg',
  '/images/1797488870377_546458836576710944_5003133198152435931_cedfbf4047c002dccd76bc77bb0af11a.jpg',
  '/images/1797488870388_546458836576710944_5003133198152435931_e6b068a36e8551e64c5e668ea7ca819f.jpg',
  '/images/1797488870399_546458836576710944_5003133198152435931_b2ba0db35756510f7095104f16857762.jpg',
  '/images/1797488870408_546458836576710944_5003133198152435931_d9442c6e1f79c842366b5a00f111ebe9.jpg',
  '/images/1797488870415_546458836576710944_5003133198152435931_ca12f425f73df5dccc646be8776cd808.jpg',
  '/images/1797488870422_546458836576710944_5003133198152435931_287c65924549b4403bd764b4072b2550.jpg',
  '/images/1797488870430_546458836576710944_5003133198152435931_3687e61ad086f0b543fe1c2349fc2045.jpg',
  '/images/1797488870436_546458836576710944_5003133198152435931_f6de4da5ce8764951145e4f7b139a154.jpg',
  '/images/1797488870442_546458836576710944_5003133198152435931_0f921bcd52b63b34b520ee0590b9f939.jpg',
  '/images/1797488870448_546458836576710944_5003133198152435931_e4a55aeb77474af015e841dfe1f7a293.jpg',
  '/images/1797488870454_546458836576710944_5003133198152435931_a9eaec90c42b3c730d403cd19a58d756.jpg',
  '/images/1797488870463_546458836576710944_5003133198152435931_ec06513bdd16a7f6f303bc9003e7fa60.jpg',
  '/images/1797488870468_546458836576710944_5003133198152435931_53ffec2537f545aaa39d4c7a5f2eddb8.jpg',
  '/images/1797488870474_546458836576710944_5003133198152435931_610444c03b8d0c56a5f59c99b09358ef.jpg',
  '/images/1797488870479_546458836576710944_5003133198152435931_0fb31503b780aa37b5ef7e4a59d5f796.jpg',
  '/images/1797488870488_546458836576710944_5003133198152435931_5167d2610032ced6e4bf5d3d13acd40d.jpg',
];

const RESOLVED_IMAGES =
  discoveredImages && discoveredImages.length > 0 ? discoveredImages : DEFAULT_IMAGES;

export const CONFIG = {
  // Mật khẩu 4 chữ số để mở khóa màn hình
  passcode: '2512',

  // Tiêu đề chính
  title: 'MERRY CHRISTMAS',
  subtitle: 'Chúc bạn một mùa Giáng sinh an lành và ấm áp',

  // Ảnh đại diện trên màn hình khóa (ưu tiên avatar.jpg nếu có, mặc định ảnh đầu tiên)
  avatar:
    RESOLVED_IMAGES.find((img) => img.toLowerCase().endsWith('/avatar.jpg')) ||
    RESOLVED_IMAGES[0] ||
    '/images/1.jpg',

  // Danh sách toàn bộ ảnh treo trên cây thông và hiển thị trong Lightbox
  images: RESOLVED_IMAGES,

  // Nhạc nền: tự động lấy file .mp3 đầu tiên trong thư mục public/music/
  // Hoặc bạn có thể gán cứng đường dẫn, ví dụ: '/music/christmas.mp3'
  music: {
    src: discoveredMusic && discoveredMusic.length > 0 ? discoveredMusic[0] : null,
    volume: 0.45,
    // Nếu chưa có file .mp3 trong public/music/, phát giai điệu hộp nhạc Giáng sinh nhẹ nhàng
    enableFallbackMusicBox: true,
  },

  // Các dòng lời nhắn ngắn lần lượt hiện trên bong bóng chat của người tuyết
  snowmanMessages: [
    'Xin chào người đó! ⛄',
    'Giáng sinh ấm áp nhé! 🎄',
    'Bấm vào tớ hoặc hộp quà để đọc thư nha! 💌',
    'Nhấn vào các khung ảnh trên cây thông để xem rõ hơn nhé! ✨',
    'Merry Christmas! 🎅❄️',
  ],
  snowmanMessageIntervalMs: 3600,

  // Nội dung bức thư khi bấm vào người tuyết / bong bóng chat / hộp quà
  letter: {
    title: 'MERRY CHRISTMAS',
    greeting: 'Gửi người đặc biệt nhất mùa đông này,',
    paragraphs: [
      'Giữa rất nhiều người, thật vui vì chúng ta đã có cơ hội gặp gỡ và quen biết nhau. Có những khoảnh khắc rất nhỏ nhưng lại khiến những ngày đông lạnh giá trở nên thật ấm áp.',
      'Mùa Giáng sinh này, mong rằng nụ cười rạng rỡ vẫn luôn ở trên môi bạn, mọi điều bình yên và dịu dàng nhất sẽ luôn tìm đến bên bạn.',
      'Hãy luôn vui vẻ, thật khỏe mạnh và cùng lưu giữ thật nhiều kỷ niệm đáng yêu như những khung ảnh lung linh trên cây thông này nhé!',
    ],
    signature: 'Giáng sinh an lành & thật nhiều yêu thương ✨',
    typewriterSpeedMs: 28,
  },
};

export default CONFIG;

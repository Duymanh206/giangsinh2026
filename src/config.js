import {
  discoveredHoldHands,
  discoveredImages,
  discoveredMusic,
  discoveredSantaFace,
} from 'virtual:public-assets';

/**
 * ============================================================================
 * CẤU HÌNH THIỆP GIÁNG SINH 3D — CHỈNH SỬA DỄ DÀNG TẠI FILE NÀY
 * ----------------------------------------------------------------------------
 * Mục lục nhanh:
 *   1. Mật khẩu mở khóa & Màn hình khóa   -> CONFIG.passcode, CONFIG.lockScreen
 *   2. Bộ đếm ngày yêu nhau & Giáng sinh  -> CONFIG.loveCounter
 *   3. Nhạc nền & Quỹ đạo ông già Noel    -> CONFIG.music, CONFIG.santaSleigh
 *   4. Lời nhắn bong bóng người tuyết     -> CONFIG.snowmanMessages
 *   5. BỨC THƯ CHUNG gửi người yêu        -> CONFIG.letter
 *   6. LỜI CHÚC RIÊNG CHO TỪNG BỨC ẢNH    -> CONFIG.photoCaptions
 * ============================================================================
 */

// Danh sách ảnh thực tế được quét từ thư mục public/images/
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

// Lời chúc ngọt ngào mặc định (tự động dùng nếu bạn thêm ảnh mới mà chưa kịp ghi chú thích)
const FALLBACK_ROMANTIC_CAPTIONS = [
  'Nụ cười của em làm sáng bừng cả mùa đông ♥',
  'Cảm ơn em vì đã luôn ở bên cạnh anh ✨',
  'Mãi luôn rạng rỡ và hạnh phúc em nhé! ♥',
  'Có em bên cạnh, ngày lạnh nhất cũng hóa thật ấm áp ❄️♥',
  'Thế giới của anh trở nên dịu dàng hơn từ ngày có em 🎄',
];

export const CONFIG = {
  /* ==========================================================================
   * 1. MẬT KHẨU MỞ KHÓA & GIAO DIỆN MÀN HÌNH KHÓA
   * ========================================================================== */
  // Mật khẩu mở khóa (hỗ trợ 4 chữ số như '2512' hoặc 8 chữ số như ngày kỷ niệm '04122026')
  passcode: '04122026',
  title: 'MERRY CHRISTMAS',
  subtitle: 'Gửi người anh thương nhất mùa đông này ♥',

  lockScreen: {
    // Dòng chữ nhỏ ấm áp nằm ngay phía dưới ảnh đại diện ở màn hình khóa
    avatarCaption: 'Mùa đông này thật ấm áp vì có em ♥',
    // Gợi ý mật khẩu hiển thị bên dưới bàn phím số
    hintText: 'Gợi ý: Ngày Giáng sinh hoặc ngày kỷ niệm của hai đứa ♥',
  },

  // Ảnh đại diện trên màn hình khóa (ưu tiên avatar.jpg nếu có, mặc định ảnh đầu tiên)
  avatar:
    RESOLVED_IMAGES.find((img) => img.toLowerCase().endsWith('/avatar.jpg')) ||
    RESOLVED_IMAGES[0] ||
    '/images/1.jpg',

  // Ảnh đặc biệt "Anh & Em nắm tay" (tự động nhận public/images/hold-hands.jpg nếu có)
  holdHands: {
    image:
      discoveredHoldHands ||
      RESOLVED_IMAGES[0] ||
      '/images/1.jpg',
    caption: 'Nắm tay nhau đi qua thật nhiều mùa đông nữa em nhé ♥',
  },

  // Danh sách toàn bộ ảnh treo trên cây thông và hiển thị trong Lightbox
  images: RESOLVED_IMAGES,

  /* ==========================================================================
   * 2. BỘ ĐẾM NGÀY YÊU NHAU & ĐẾM NGƯỢC GIÁNG SINH (múi giờ Việt Nam UTC+7)
   * ========================================================================== */
  loveCounter: {
    enabled: true,
    // Ngày bắt đầu yêu nhau theo định dạng 'YYYY-MM-DD' (ví dụ: '2026-12-04' hoặc '2025-12-04')
    anniversaryDate: '2026-12-04',
    // Nhãn hiển thị
    label: 'Bên nhau',
    // Hiển thị thêm dòng đếm ngược thông minh đến Giáng sinh 25/12
    showChristmasCountdown: true,
  },

  /* ==========================================================================
   * 2B. LỜI CHÚC NGẪU NHIÊN KHI BẤM NÚT "THẢ ĐIỀU ƯỚC / PHÁO HOA TUYẾT" ✨
   * ========================================================================== */
  wishMessages: [
    'Ước cho mọi mùa đông sau này, chúng ta vẫn luôn có nhau ♥',
    'Chúc cô gái của anh luôn mỉm cười thật rạng rỡ và bình an ✨',
    'Điều ước Giáng sinh đẹp nhất của anh chính là em ♥🎄',
    'Mong mọi điều dịu dàng và hạnh phúc nhất sẽ luôn đến bên em 🌠',
    'Cảm ơn em vì đã làm mùa đông năm nay ấm áp đến thế ♥❄️',
    'Yêu em nhiều hơn cả những vì sao trên bầu trời đêm nay ✨♥',
  ],

  /* ==========================================================================
   * 3. NHẠC NỀN & QUỸ ĐẠO BAY CỦA ÔNG GIÀ NOEL
   * ========================================================================== */
  music: {
    // Tự động nhận file .mp3 trong public/music/ (hoặc gán cứng '/music/ten-bai-hat.mp3')
    src: discoveredMusic && discoveredMusic.length > 0 ? discoveredMusic[0] : null,
    volume: 0.5,
    enableFallbackMusicBox: true,
  },

  // Email nhận thông báo khi người yêu bấm "Nhận phiếu" (qua FormSubmit AJAX)
  notificationEmail: 'manhvipsv@gmail.com',

  santaSleigh: {
    enabled: true,
    // Ảnh khuôn mặt của bạn ghép lên Ông già Noel (tự nhận public/images/santa-face.jpg hoặc .png)
    faceImage: discoveredSantaFace || '/images/santa-face.jpg',
    // Kích thước cân đối cho cả máy tính và điện thoại
    scale: 1.65,
    // Tốc độ bay qua lại hai chiều trên bầu trời (radian/giây)
    speed: 0.22,
    // Độ rộng vòng cung bay ngang bầu trời (trái <-> phải)
    spanX: 11.8,
    // Vị trí chiều sâu phía sau cây thông & phía trước mặt trăng
    centerZ: -7.6,
    depthZ: 2.2,
    // Độ cao vòng cung thấp hơn — lướt ngay trên đỉnh ngôi sao cây thông & ngang tầm mặt trăng
    baseHeight: 7.55,
    arcHeight: 0.55,
  },

  /* ==========================================================================
   * 4. LỜI NHẮN BONG BÓNG CHAT PHÍA TRÊN ĐẦU NGƯỜI TUYẾT
   * ========================================================================== */
  snowmanMessages: [
    'Chào cô gái xinh đẹp! ⛄♥',
    'Nhìn lên trời kìa, ông già Noel đang bay qua lại đó! 🛷✨',
    'Bấm vào tớ để mở bức thư anh gửi em nhé! 💌',
    'Chạm vào từng bức ảnh trên cây thông để đọc lời chúc riêng nha! 📸',
    'Merry Christmas, yêu em thật nhiều! ♥❄️',
  ],
  snowmanMessageIntervalMs: 3600,

  /* ==========================================================================
   * 5. BỨC THƯ CHUNG GỬI NGƯỜI YÊU (mở khi bấm vào người tuyết / bong bóng chat)
   * ========================================================================== */
  letter: {
    title: 'Gửi người anh thương nhất ♥',
    paragraphs: [
      'Giáng sinh năm nay thật đặc biệt vì có em bên cạnh.',
      'Cảm ơn em đã đến, mang theo nụ cười và sự ấm áp làm dịu đi cả mùa đông lạnh giá.',
      'Chúc cô gái của anh một mùa Giáng sinh thật bình an, luôn rạng rỡ và hạnh phúc.',
      'Không chỉ Giáng sinh năm nay, mà mong là thật nhiều mùa đông sau nữa, chúng ta vẫn sẽ cùng nhau đón những khoảnh khắc tuyệt vời như thế này.',
      'Yêu em thật nhiều! ♥',
    ],
    // Dòng chữ ký phát sáng nhẹ hiện ra khi chữ chạy xong
    signature: '— Chàng trai mùa đông của em ♥ —',
    typewriterSpeedMs: 30,
  },

  /* ==========================================================================
   * 5B. PHIẾU QUÀ TẶNG / VOUCHER TÌNH YÊU (mở khi bấm vào hộp quà phát sáng)
   * ========================================================================== */
  loveVouchers: [
    {
      badge: 'SPECIAL COUPON ♥ 01',
      title: '1 buổi đi ăn món em thích cùng anh ♥',
      description: 'Bất cứ món gì em thèm — lẩu, nướng hay trà sữa — anh đều sẵn sàng đưa em đi ngay lập tức!',
      note: 'Có giá trị vô thời hạn • Chỉ dành riêng cho em',
      icon: '🍽️',
    },
    {
      badge: 'SPECIAL COUPON ♥ 02',
      title: '1 cái ôm thật chặt bất cứ khi nào em cần',
      description: 'Dù trời lạnh hay những ngày em thấy mệt mỏi, chỉ cần nói với anh, anh sẽ ở bên ôm em thật ấm.',
      note: 'Áp dụng mọi lúc, mọi nơi • Không giới hạn số lần',
      icon: '🫂',
    },
    {
      badge: 'SPECIAL COUPON ♥ 03',
      title: '1 buổi hẹn hò & xem phim cuối tuần ✨',
      description: 'Em chọn bộ phim em thích, còn bắp nước, vé xem phim và cả buổi tối lãng mạn cứ để anh lo!',
      note: 'Kèm theo nụ cười và cái nắm tay suốt buổi ♥',
      icon: '🎬',
    },
    {
      badge: 'SPECIAL COUPON ♥ 04',
      title: '1 điều ước nhỏ xinh hoàn toàn miễn phí 🎁',
      description: 'Hôm nay em là công chúa — mọi yêu cầu dễ thương của em đều được anh duyệt ngay không cần suy nghĩ!',
      note: 'Quà Giáng sinh đặc biệt từ anh ♥',
      icon: '👑',
    },
  ],

  /* ==========================================================================
   * 6. LỜI CHÚC RIÊNG CHO TỪNG BỨC ẢNH (hiện phía dưới ảnh khi mở Lightbox)
   *    Mỗi dòng tương ứng với thứ tự bức ảnh thứ 1, 2, 3... trong public/images/
   *    Bạn có thể tự do sửa từng câu theo kỷ niệm của hai đứa nhé!
   * ========================================================================== */
  photoCaptions: [
    'Nụ cười của em làm sáng bừng cả mùa đông ♥',
    'Cảm ơn em vì đã luôn ở bên cạnh và sưởi ấm trái tim anh ✨',
    'Mãi luôn rạng rỡ, hồn nhiên và hạnh phúc em nhé! ♥',
    'Khoảnh khắc nhỏ bé bên em là điều quý giá nhất với anh 🎄',
    'Giữa mùa đông lạnh giá, chỉ cần nhìn thấy em là thấy ấm áp rồi ❄️♥',
    'Chúc cô gái anh thương luôn bình an và gặp thật nhiều điều dịu dàng ✨',
    'Mỗi tấm ảnh của em đều là một kỷ niệm ngọt ngào anh muốn giữ mãi ♥',
    'Cảm ơn em đã bước vào cuộc đời anh và làm mọi ngày đều đáng nhớ 🌟',
    'Mong rằng nụ cười xinh đẹp này sẽ mãi nở trên môi em mỗi ngày ♥',
    'Không cần quà Giáng sinh gì cả, vì có em đã là món quà tuyệt nhất rồi 🎁♥',
    'Chỉ mong thật nhiều mùa Noel sau nữa, chúng ta vẫn luôn bên nhau ⛄✨',
    'Em lúc nào cũng xinh đẹp và đáng yêu theo cách thật riêng của mình ♥',
    'Chúc cho mọi ước mơ nhỏ xinh của em mùa đông này đều thành hiện thực 🌠',
    'Ở bên em, từng giây phút bình thường nhất cũng trở nên thật đặc biệt ♥',
    'Gửi đến em ngàn cái ôm thật ấm cho những ngày đông se lạnh 🧣♥',
    'Mong ánh mắt em luôn lấp lánh niềm vui như ánh đèn đêm Giáng sinh ✨',
    'Anh luôn tự hào và trân trọng từng khoảnh khắc chúng mình có nhau ♥',
    'Dù ngoài kia có lạnh đến đâu, anh vẫn luôn là chốn ấm áp của em 🔥♥',
    'Merry Christmas cô gái nhỏ của anh — yêu em thật nhiều! ♥🎄',
  ],
};

/**
 * Lấy lời chúc riêng cho bức ảnh theo chỉ số (tự gắn lời chúc mặc định nếu thiếu)
 */
export function getPhotoCaption(index) {
  const custom = CONFIG.photoCaptions?.[index];
  if (typeof custom === 'string' && custom.trim().length > 0) {
    return custom;
  }
  return FALLBACK_ROMANTIC_CAPTIONS[index % FALLBACK_ROMANTIC_CAPTIONS.length];
}

export default CONFIG;

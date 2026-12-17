/**
 * Tiện ích xử lý ngày tháng chuẩn theo múi giờ Việt Nam (Asia/Ho_Chi_Minh / UTC+7)
 */

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Lấy ngày/tháng/năm hiện tại theo múi giờ Việt Nam (UTC+7)
 */
export function getVietnamDateParts(now = new Date()) {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    const parts = formatter.formatToParts(now);
    const year = Number(parts.find((p) => p.type === 'year')?.value);
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    if (year && month && day) {
      return { year, month, day };
    }
  } catch {
    // Fallback sang tính thủ công UTC+7 nếu trình duyệt cũ không hỗ trợ timeZone
  }

  const vnMs = now.getTime() + 7 * 60 * 60 * 1000;
  const vnDate = new Date(vnMs);
  return {
    year: vnDate.getUTCFullYear(),
    month: vnDate.getUTCMonth() + 1,
    day: vnDate.getUTCDate(),
  };
}

/**
 * Tính chính xác số ngày yêu nhau theo lịch Việt Nam từ anniversaryDate ('YYYY-MM-DD')
 */
export function getLoveDaysInfo(anniversaryDateStr, now = new Date()) {
  const vn = getVietnamDateParts(now);
  const todayUtc = Date.UTC(vn.year, vn.month - 1, vn.day);

  if (typeof anniversaryDateStr === 'string') {
    const match = anniversaryDateStr.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (match) {
      const y = Number(match[1]);
      const m = Number(match[2]);
      const d = Number(match[3]);
      const startUtc = Date.UTC(y, m - 1, d);
      const diffDays = Math.round((todayUtc - startUtc) / MS_PER_DAY);

      if (diffDays >= 0) {
        return { days: diffDays + 1, isFuture: false };
      }
      return { days: Math.abs(diffDays), isFuture: true };
    }
  }

  return { days: 1, isFuture: false };
}

/**
 * Thông điệp đếm ngược đến Giáng sinh 25/12 thông minh theo đúng các mốc lịch Việt Nam:
 * - Trước 24/12: "Còn X ngày đến Noel 🎄"
 * - Ngày 24/12: "Chào đêm Giáng sinh an lành! ♥"
 * - Ngày 25/12: "Merry Christmas! Hôm nay là Noel rồi ♥" (kèm hiệu ứng phát sáng nhẹ)
 * - Từ 26/12 đến 31/12: "Mùa Giáng sinh ấm áp bên em ♥" (không bao giờ hiện số âm hay 364 ngày)
 */
export function getChristmasCountdownStatus(now = new Date()) {
  const { year, month, day } = getVietnamDateParts(now);

  if (month === 12) {
    if (day === 24) {
      return {
        text: 'Chào đêm Giáng sinh an lành! ♥',
        daysLeft: 1,
        isChristmasEve: true,
        isChristmasDay: false,
        isSpecialHoliday: true,
      };
    }
    if (day === 25) {
      return {
        text: 'Merry Christmas! Hôm nay là Noel rồi ♥',
        daysLeft: 0,
        isChristmasEve: false,
        isChristmasDay: true,
        isSpecialHoliday: true,
      };
    }
    if (day >= 26) {
      return {
        text: 'Mùa Giáng sinh ấm áp bên em ♥',
        daysLeft: 0,
        isChristmasEve: false,
        isChristmasDay: false,
        isSpecialHoliday: false,
      };
    }
  }

  const todayUtc = Date.UTC(year, month - 1, day);
  const xmasUtc = Date.UTC(year, 11, 25);
  const daysLeft = Math.max(1, Math.round((xmasUtc - todayUtc) / MS_PER_DAY));

  return {
    text: `Còn ${daysLeft} ngày đến Noel 🎄`,
    daysLeft,
    isChristmasEve: false,
    isChristmasDay: false,
    isSpecialHoliday: false,
  };
}

/**
 * Kiểm tra xem hôm nay (theo giờ Việt Nam) có đúng dịp 24/12 hoặc 25/12 không
 */
export function isVietnamChristmasEveOrDay(now = new Date()) {
  const { month, day } = getVietnamDateParts(now);
  return month === 12 && (day === 24 || day === 25);
}

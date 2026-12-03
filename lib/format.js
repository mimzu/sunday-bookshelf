// 날짜·시간을 보기 좋게 바꾸는 도우미

// 오늘 날짜 "2026-12-03" (내 컴퓨터 시간 기준)
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// "2026-12-01T22:30:00" → "2일 전"
export function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "방금";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}일 전`;
  return iso.slice(0, 10).replaceAll("-", ".");
}

// 최근 n일 안에 활동했는지 (굴뚝 연기 표시용)
export function isRecent(dateStr, days = 7) {
  if (!dateStr) return false;
  return Date.now() - new Date(dateStr).getTime() < days * 86400 * 1000;
}

export function stars(n = 0) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

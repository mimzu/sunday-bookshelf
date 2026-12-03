// ─────────────────────────────────────────────
// 가짜(목업) 데이터
// Supabase를 연결하기 전까지 화면을 확인하기 위한 데이터예요.
// 책 제목과 작가는 모두 지어낸 것이고, 표지는 색깔로 대신합니다.
// ─────────────────────────────────────────────

// 공개 범위: 'public'(전체공개) | 'friends'(친구공개 = 맞팔) | 'private'(나만 보기)
export const VISIBILITY = {
  public: { label: "전체공개", icon: "🌐" },
  friends: { label: "친구공개", icon: "👥" },
  private: { label: "나만 보기", icon: "🔒" },
};

// 지금은 로그인 대신 이 사람으로 로그인했다고 가정해요. (로그인 화면에서 바꿔 볼 수 있어요)
export const DEMO_CURRENT_USER = "mimuzu";

// lastActive: 최근에 책을 꽂거나 후기를 쓴 날 → 마을에서 굴뚝 연기로 보여요
export const users = [
  { id: "mimuzu", name: "미무주", bio: "일요일마다 책 펼쳐 놓고 수다 떠는 모임", isCreator: true, lastActive: "2026-12-02" },
  { id: "yunju", name: "윤주", bio: "소설만 읽는 사람", lastActive: "2026-12-01" },
  { id: "minju", name: "민주", bio: "시집 수집가", lastActive: "2026-11-20" },
  { id: "jihee", name: "지희", bio: "지하철 독서파", lastActive: "2026-11-29" },
  { id: "reoyoung", name: "러영", bio: "에세이 편식 중", lastActive: "2026-11-10" },
  { id: "saebom", name: "새봄", bio: "방금 이사 온 새 이웃", lastActive: "2026-12-03" },
];

// [팔로우하는 사람, 팔로우 받는 사람]
export const follows = [
  ["mimuzu", "yunju"],
  ["yunju", "mimuzu"],
  ["mimuzu", "minju"],
  ["minju", "mimuzu"],
  ["jihee", "mimuzu"],
  ["reoyoung", "mimuzu"],
  ["mimuzu", "reoyoung"],
];

// 책 정보 (실제로는 카카오/알라딘 책 검색 API에서 가져와요)
export const books = [
  { id: "b1", title: "일요일의 문장들", author: "한서윤", color: "#c8553d" },
  { id: "b2", title: "겨울 서점의 고양이", author: "오다은", color: "#4f6d7a" },
  { id: "b3", title: "느리게 걷는 지도", author: "박지후", color: "#7a9e7e" },
  { id: "b4", title: "바다로 간 편지", author: "이하람", color: "#3d5a80" },
  { id: "b5", title: "오래된 레시피 노트", author: "정소율", color: "#d4a373" },
  { id: "b6", title: "밤의 도서관", author: "김도윤", color: "#2b2d42" },
  { id: "b7", title: "작은 정원 일기", author: "최나래", color: "#99b77a" },
  { id: "b8", title: "달리는 여름", author: "윤시우", color: "#e09f3e" },
  { id: "b9", title: "눈 오는 날의 우체국", author: "서하은", color: "#6c7a9c" },
  { id: "b10", title: "아홉 번째 계절", author: "문태오", color: "#8e5572" },
  { id: "b11", title: "창가의 뜨개질", author: "류소담", color: "#b5838d" },
  { id: "b12", title: "새벽 세 시의 부엌", author: "강이든", color: "#5e548e" },
  { id: "b13", title: "지하철 2호선 연대기", author: "임채원", color: "#3a7d44" },
  { id: "b14", title: "시를 쓰지 않는 시인", author: "백은결", color: "#9a8c98" },
  { id: "b15", title: "엄마의 책갈피", author: "노윤슬", color: "#c08552" },
  { id: "b16", title: "섬에서 보낸 일 년", author: "조한결", color: "#277da1" },
];

// 책장에 꽂힌 책 = (누가, 어떤 책을, 언제 읽었는지, 별점, 한 줄 평, 공개 범위)
export const shelfItems = [
  { id: "s1", userId: "mimuzu", bookId: "b1", year: 2026, month: 3, rating: 5, oneLine: "첫 장부터 밑줄 긋느라 바빴던 책", visibility: "public", createdAt: "2026-03-20" },
  { id: "s2", userId: "mimuzu", bookId: "b2", year: 2026, month: 1, rating: 4, oneLine: "겨울에 읽어서 더 좋았다", visibility: "public", createdAt: "2026-01-12" },
  { id: "s3", userId: "mimuzu", bookId: "b3", year: 2026, month: 6, rating: 4, oneLine: "산책하고 싶어지는 책", visibility: "public", createdAt: "2026-06-08" },
  { id: "s4", userId: "mimuzu", bookId: "b6", year: 2026, month: 11, rating: 5, oneLine: "지하철에서 내릴 역 지나침", visibility: "friends", createdAt: "2026-11-21" },
  { id: "s10", userId: "mimuzu", bookId: "b11", year: 2026, month: 11, rating: 3, oneLine: "뜨개하면서 읽기 딱", visibility: "public", createdAt: "2026-11-28" },
  { id: "s11", userId: "mimuzu", bookId: "b15", year: 2026, month: 9, rating: 5, oneLine: "엄마한테 빌려줬다가 못 돌려받음", visibility: "public", createdAt: "2026-09-14" },
  { id: "s5", userId: "yunju", bookId: "b1", year: 2026, month: 4, rating: 5, oneLine: "미무주 추천으로 읽음, 성공", visibility: "public", createdAt: "2026-04-30" },
  { id: "s6", userId: "yunju", bookId: "b4", year: 2026, month: 8, rating: 4, oneLine: "여름에 울면서 읽음", visibility: "public", createdAt: "2026-08-15" },
  { id: "s12", userId: "yunju", bookId: "b10", year: 2026, month: 12, rating: 4, oneLine: "계절이 하나 더 있었으면", visibility: "public", createdAt: "2026-12-01" },
  { id: "s7", userId: "minju", bookId: "b7", year: 2026, month: 5, rating: 5, oneLine: "시 같은 산문", visibility: "public", createdAt: "2026-05-18" },
  { id: "s8", userId: "minju", bookId: "b5", year: 2026, month: 9, rating: 3, oneLine: "배고파지는 책 주의", visibility: "public", createdAt: "2026-09-02" },
  { id: "s13", userId: "minju", bookId: "b14", year: 2026, month: 11, rating: 4, oneLine: "제목에 속지 마세요", visibility: "public", createdAt: "2026-11-20" },
  { id: "s9", userId: "jihee", bookId: "b8", year: 2026, month: 7, rating: 4, oneLine: "출퇴근길 2주 완독", visibility: "public", createdAt: "2026-07-21" },
  { id: "s14", userId: "jihee", bookId: "b13", year: 2026, month: 11, rating: 5, oneLine: "내 얘기인 줄", visibility: "public", createdAt: "2026-11-29" },
  { id: "s15", userId: "reoyoung", bookId: "b1", year: 2026, month: 10, rating: 4, oneLine: "일독모에서 같이 읽음", visibility: "public", createdAt: "2026-10-25" },
];

// "나도 읽었어" 도장
export const stamps = [
  { itemId: "s1", userId: "yunju" },
  { itemId: "s1", userId: "jihee" },
  { itemId: "s1", userId: "reoyoung" },
  { itemId: "s2", userId: "minju" },
  { itemId: "s11", userId: "yunju" },
  { itemId: "s6", userId: "mimuzu" },
];

// "후기 궁금해요" 신청
export const reviewRequests = [
  { itemId: "s3", userId: "yunju" },
  { itemId: "s3", userId: "jihee" },
  { itemId: "s7", userId: "mimuzu" },
];

// 박제된 후기 (itemId → 후기)
export const reviews = {
  s1: { text: "모임에서 다 같이 읽었는데 각자 밑줄 친 문장이 하나도 안 겹쳐서 웃겼어요. 그래서 이 책은 두 번 읽어야 해요.", requestedBy: ["yunju", "jihee"], visibility: "public" },
  s5: { text: "문장이 짧아서 지하철에서 읽기 좋았어요. 3장 마지막 문단은 꼭 소리 내서 읽어 보세요.", requestedBy: [], visibility: "public" },
};

// 책 추천 (status: 'inbox' 추천함 | 'bucket' 버킷리스트 | 'done' 다 읽음 | 'dismissed' 넘김)
// from === to 이면 내가 직접 버킷리스트에 담은 책이에요.
export const recommendations = [
  { id: "r1", from: "yunju", to: "mimuzu", bookId: "b4", note: "이거 읽고 같이 울자", status: "inbox" },
  { id: "r2", from: "minju", to: "mimuzu", bookId: "b7", note: "너 정원 좋아하잖아", status: "bucket" },
  { id: "r3", from: "yunju", to: "mimuzu", bookId: "b8", note: "여름에 읽으면 최고", status: "bucket" },
  { id: "r4", from: "mimuzu", to: "mimuzu", bookId: "b16", note: "", status: "bucket" },
];

// 우편함 알림 (type: stamp | request | review | recommend | follow)
export const notifications = [
  { id: "n1", to: "mimuzu", type: "follow", from: "reoyoung", createdAt: "2026-11-10T20:00:00", read: true },
  { id: "n2", to: "mimuzu", type: "stamp", from: "reoyoung", itemId: "s1", createdAt: "2026-11-11T21:00:00", read: true },
  { id: "n3", to: "mimuzu", type: "request", from: "jihee", itemId: "s3", createdAt: "2026-11-30T08:10:00", read: false },
  { id: "n4", to: "mimuzu", type: "recommend", from: "yunju", bookId: "b4", createdAt: "2026-12-01T22:30:00", read: false },
  { id: "n5", to: "mimuzu", type: "stamp", from: "yunju", itemId: "s11", createdAt: "2026-12-02T19:45:00", read: false },
];

// 차단 [차단한 사람, 차단당한 사람]
export const blocks = [];

// 사람별 공개 설정. 기본값은 모두 전체공개예요.
export const DEFAULT_SETTINGS = {
  shelf: "public", // 내 서재
  reviews: "public", // 내 후기
  bucket: "public", // 2027 버킷리스트
  stamps: "public", // 다른 사람 카드에 내 도장(이름) 보이기
  acceptReviewRequests: "everyone", // 후기 신청 받기: everyone | friends | none
  acceptRecommendations: "friends", // 책 추천 받기: everyone | friends | none
};

export const settings = {
  mimuzu: { ...DEFAULT_SETTINGS },
  yunju: { ...DEFAULT_SETTINGS },
  minju: { ...DEFAULT_SETTINGS, bucket: "friends" },
  jihee: { ...DEFAULT_SETTINGS, stamps: "private" },
  reoyoung: { ...DEFAULT_SETTINGS },
  saebom: { ...DEFAULT_SETTINGS },
};

// 처음 온 사람을 위한 안내 (사람별로 다 했는지/닫았는지 기록)
export const onboarding = {
  mimuzu: { visitedNeighbor: true, dismissed: false },
};

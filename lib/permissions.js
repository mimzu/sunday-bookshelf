// ─────────────────────────────────────────────
// 공개 범위 규칙을 한곳에 모아 둔 파일이에요.
// Supabase를 붙일 때도 같은 규칙을 DB 정책(RLS)으로 옮기면 돼요.
// ─────────────────────────────────────────────

// a가 b를 팔로우하는지
export function isFollowing(follows, a, b) {
  return follows.some(([from, to]) => from === a && to === b);
}

// 친구 = 서로 팔로우(맞팔)
export function isFriend(follows, a, b) {
  return isFollowing(follows, a, b) && isFollowing(follows, b, a);
}

// 둘 중 한 명이라도 상대를 차단했는지
export function isBlockedBetween(blocks, a, b) {
  return blocks.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

// viewer가 owner의 '공개 범위 level' 콘텐츠를 볼 수 있는지
export function canView({ follows, blocks = [], viewer, owner, level }) {
  if (viewer === owner) return true; // 내 것은 항상 보여요
  if (isBlockedBetween(blocks, viewer, owner)) return false;
  if (level === "public") return true;
  if (level === "friends") return isFriend(follows, viewer, owner);
  return false; // private
}

// viewer가 owner에게 '받기 설정 setting'(everyone | friends | none)에 따라 보낼 수 있는지
export function canSend({ follows, blocks = [], viewer, owner, setting }) {
  if (viewer === owner) return false; // 나에게는 보낼 수 없어요
  if (isBlockedBetween(blocks, viewer, owner)) return false;
  if (setting === "everyone") return true;
  if (setting === "friends") return isFriend(follows, viewer, owner);
  return false;
}

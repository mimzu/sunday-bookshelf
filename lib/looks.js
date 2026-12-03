// 집 색과 눈사람 캐릭터 정의

// 멤버별 집 색: wall(벽) · roof(지붕) · door(문) · accent(눈사람 소품 색)
export const HOUSE_COLORS = {
  mint: { label: "연두민트", wall: "#c9ead6", roof: "#6fb193", door: "#97cdb2", accent: "#4f9a79" },
  pink: { label: "핑크", wall: "#f9d0d8", roof: "#e2849a", door: "#efa9b8", accent: "#d96a84" },
  yellow: { label: "노랑", wall: "#fbe7a6", roof: "#e0ad45", door: "#f0cb73", accent: "#d39a2c" },
  sky: { label: "하늘", wall: "#cde5f6", roof: "#6fa3d2", door: "#9cc3e6", accent: "#4f8ac2" },
  orange: { label: "주황", wall: "#f9cfae", roof: "#e5824d", door: "#f0a77c", accent: "#d96b33" },
  lavender: { label: "라벤더", wall: "#e0d6f3", roof: "#9a86cc", door: "#bcaee0", accent: "#8670c2" },
  beige: { label: "베이지", wall: "#efe2cf", roof: "#b08865", door: "#d0b394", accent: "#9c7350" },
};
const FALLBACK = ["lavender", "beige", "sky", "pink", "mint", "yellow", "orange"];

// 사용자 집 색 (정해진 색이 없으면 이름으로 골라요)
export function houseColor(user) {
  if (user?.color && HOUSE_COLORS[user.color]) return HOUSE_COLORS[user.color];
  let x = 5381;
  for (const ch of user?.id ?? "") x = (x * 33 + ch.charCodeAt(0)) >>> 0;
  return HOUSE_COLORS[FALLBACK[x % FALLBACK.length]];
}

// 고를 수 있는 눈사람 다섯
export const CHARACTERS = {
  knit: { name: "털모자 독서가", desc: "폭신한 털모자를 쓰고 책을 꼭 안고 있어요" },
  glasses: { name: "안경 책벌레", desc: "동그란 안경에 목도리를 두른 책벌레" },
  earmuff: { name: "귀마개 산책러", desc: "귀마개를 하고 서점 산책을 다녀요" },
  ribbon: { name: "리본 낭독가", desc: "리본을 달고 좋아하는 문장을 소리 내 읽어요" },
  beret: { name: "베레모 작가", desc: "베레모를 쓰고 연필로 밑줄을 그어요" },
};

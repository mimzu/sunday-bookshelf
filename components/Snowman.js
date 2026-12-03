// 눈사람 캐릭터 (5종). 소품 색은 그 사람의 집 색을 따라가요.
// 손으로 그린 느낌이 나도록 동그라미 대신 살짝 찌그러진 모양으로 그렸어요.

const INK = "#5a3a2a"; // 눈·입·나뭇가지 색
const SNOW = "#fdfcf8";

const BODY = "M13 55 C12.5 43 21.5 36.5 32.5 36.2 C43.5 36 51.5 43 51 55.5 C50.6 66.5 42.5 72.3 32 72 C21 71.8 13.4 66 13 55 Z";
const HEAD = "M19 26.5 C18.6 17.8 25 12 32.4 12.2 C40.2 12.4 46 18.2 45.6 27 C45.2 35 39.4 40.2 32 40 C24.4 39.8 19.3 34.6 19 26.5 Z";

function Face({ glasses = false }) {
  return (
    <g>
      <circle cx="27" cy="26" r="1.8" fill={INK} />
      <circle cx="37.5" cy="26" r="1.8" fill={INK} />
      <path d="M32 29 L38.5 31 L32 33 Z" fill="#e8893a" />
      <circle cx="23.5" cy="31.5" r="2.4" fill="#f4a6a6" opacity="0.75" />
      <circle cx="41.5" cy="31.5" r="2.4" fill="#f4a6a6" opacity="0.75" />
      <path d="M29.5 35 Q32.5 37.2 35.5 35" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {glasses && (
        <g stroke={INK} strokeWidth="1.3" fill="none">
          <circle cx="27" cy="26" r="4.6" />
          <circle cx="37.5" cy="26" r="4.6" />
          <path d="M31.6 26 L32.9 26" />
        </g>
      )}
    </g>
  );
}

const Buttons = () => (
  <g fill={INK}>
    <circle cx="32" cy="49" r="1.7" />
    <circle cx="32.3" cy="57" r="1.7" />
  </g>
);

function Accessory({ type, c }) {
  switch (type) {
    case "knit": // 털모자 + 책
      return (
        <g>
          <path d="M18.5 21.5 C18 9.5 46.5 9 46 21.5 Z" fill={c} />
          <rect x="17" y="18.5" width="30.5" height="6" rx="3" fill={c} />
          <g stroke="#fff" strokeOpacity="0.35" strokeWidth="1.1">
            <path d="M22 19.5 V23.5 M26 19.5 V23.5 M30 19.5 V23.5 M34 19.5 V23.5 M38 19.5 V23.5 M42 19.5 V23.5" />
          </g>
          <circle cx="32" cy="8" r="4.2" fill="#fff" />
          <rect x="23.5" y="47" width="17.5" height="13" rx="1.6" fill="#d8553a" transform="rotate(-6 32 53)" />
          <path d="M26 50 H38" stroke="#fff" strokeWidth="1" opacity="0.7" transform="rotate(-6 32 53)" />
          <path d="M15 50 L9 45 M49.5 50 L55 45" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case "glasses": // 안경 + 목도리
      return (
        <g>
          <path d="M18 37.5 Q32.5 44 47 37.5 L47 42.5 Q32.5 49 18 42.5 Z" fill={c} />
          <rect x="37" y="40" width="6.5" height="13" rx="2.2" fill={c} transform="rotate(8 40 46)" />
          <path d="M38.5 53 v2.5 M40.5 53.3 v2.5 M42.5 53.6 v2.5" stroke={c} strokeWidth="1" transform="rotate(8 40 46)" />
          <path d="M15 51 L8.5 46.5 M50 51 L56.5 46.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case "earmuff": // 귀마개
      return (
        <g>
          <path d="M19.5 24 C19 8.5 45.5 8.5 45 24" stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="18.8" cy="26.5" r="5.2" fill={c} />
          <circle cx="45.8" cy="26.5" r="5.2" fill={c} />
          <path d="M15 51 L8.5 46.5 M50 51 L56.5 46.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case "ribbon": // 리본 + 벙어리장갑
      return (
        <g>
          <path d="M38 14 L30.5 8.5 L30.8 19 Z" fill={c} />
          <path d="M38 14 L45.5 8.8 L45 19.2 Z" fill={c} />
          <circle cx="38" cy="14" r="2.3" fill={c} />
          <path d="M15 51 L9.5 46 M50 51 L55.5 46" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="8" cy="44.5" rx="3.6" ry="4.2" fill={c} />
          <ellipse cx="57" cy="44.5" rx="3.6" ry="4.2" fill={c} />
        </g>
      );
    case "beret": // 베레모 + 연필
      return (
        <g>
          <ellipse cx="33" cy="14.5" rx="13.5" ry="5.2" fill={c} transform="rotate(-9 33 14.5)" />
          <rect x="32.3" y="7" width="2.4" height="4" rx="1" fill={c} />
          <path d="M15 51 L9 46" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M49.5 52 L57.5 39" stroke="#e0ad45" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M57.5 39 L59.3 36" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

export default function Snowman({ type = "knit", color = "#d8553a", size = 48, title }) {
  return (
    <svg
      viewBox="0 0 64 76"
      width={size}
      height={(size * 76) / 64}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className="snowman"
    >
      <ellipse cx="32.5" cy="72" rx="17" ry="3" fill="#000" opacity="0.18" />
      <path d={BODY} fill={SNOW} />
      <path d={HEAD} fill={SNOW} />
      {type !== "knit" && <Buttons />}
      <Face glasses={type === "glasses"} />
      <Accessory type={type} c={color} />
    </svg>
  );
}

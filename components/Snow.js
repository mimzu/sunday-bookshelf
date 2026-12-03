// 잔잔하게 내리는 눈. 그림책처럼 동글동글한 눈송이가 천천히 내려요 (과하지 않게 개수는 적게).
// 위치·속도는 순서(i)로 계산해서 서버와 브라우저 화면이 똑같이 그려지게 해요.
const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100, // 가로 위치 (%)
  size: 3 + ((i * 5) % 6), // 3~8px
  duration: 18 + ((i * 7) % 14), // 18~31초 동안 떨어짐
  delay: -((i * 3.3) % 30), // 처음부터 화면 곳곳에 흩어져 있게
  drift: (i % 2 ? 1 : -1) * (10 + (i % 4) * 6), // 좌우로 살짝 흔들림
  opacity: 0.55 + (i % 4) * 0.12,
}));

export default function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            "--drift": `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

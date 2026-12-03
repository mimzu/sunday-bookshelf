// 잔잔하게 내리는 눈. 개수를 적게, 천천히, 은은하게 해서 과하지 않게 했어요.
// 위치·속도는 순서(i)로 계산해서 서버와 브라우저 화면이 똑같이 그려지게 해요.
const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100, // 가로 위치 (%)
  size: 2 + (i % 3), // 2~4px
  duration: 14 + ((i * 7) % 12), // 14~25초 동안 떨어짐
  delay: -((i * 3.3) % 25), // 처음부터 화면 곳곳에 흩어져 있게
  drift: (i % 2 ? 1 : -1) * (10 + (i % 4) * 6), // 좌우로 살짝 흔들림
  opacity: 0.35 + (i % 4) * 0.12,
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

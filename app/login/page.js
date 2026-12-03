// 로그인 화면 (자리만 잡아 둠). Supabase를 연결한 뒤 카카오 로그인 버튼을 실제로 동작하게 만들어요.
export default function LoginPage() {
  return (
    <div className="panel" style={{ maxWidth: 420, margin: "40px auto", textAlign: "center" }}>
      <h1 className="page-title">일요 서재 마을 2026</h1>
      <p className="page-desc">팔로우할 때마다 내 마을에 집이 생겨요. 서로의 서재에 놀러 가 도장을 찍어요.</p>
      <button className="btn primary" disabled title="Supabase 연결 후 동작해요">
        카카오로 시작하기
      </button>
      <p className="notice">내 서재는 기본으로 전체공개예요. 설정에서 언제든 바꿀 수 있어요.</p>
    </div>
  );
}

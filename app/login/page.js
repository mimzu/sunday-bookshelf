"use client";

// 로그인 화면. Supabase를 연결한 뒤 카카오 로그인 버튼을 실제로 동작하게 만들어요.
// 지금은 미리보기라서, 아래에서 이웃을 골라 그 사람 시점으로 둘러볼 수 있어요.
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { useToast } from "@/components/Toast";

export default function LoginPage() {
  const app = useApp();
  const toast = useToast();

  return (
    <div className="login">
      <div className="panel">
        <h1 className="page-title">일요 서재 마을 2026</h1>
        <p className="page-desc">팔로우할 때마다 내 마을에 집이 생겨요. 서로의 서재에 놀러 가 도장을 찍어요.</p>
        <button className="btn kakao" disabled title="Supabase 연결 후 동작해요">
          카카오로 시작하기
        </button>
        <p className="notice">내 서재는 기본으로 전체공개예요. 설정에서 언제든 바꿀 수 있어요.</p>
      </div>

      <div className="panel">
        <h2 className="mini-title light">미리보기: 누구로 둘러볼까요?</h2>
        <ul className="who-list">
          {app.users.map((u) => (
            <li key={u.id}>
              <button
                className={u.id === app.me ? "active" : ""}
                onClick={() => {
                  app.switchUser(u.id);
                  toast(`${u.name}(으)로 둘러보는 중이에요`);
                }}
              >
                <b>{u.name}</b>
                <small>{u.id === "saebom" ? "방금 가입한 새 이웃 (빈 서재)" : u.bio}</small>
              </button>
            </li>
          ))}
        </ul>
        <Link href="/" className="btn primary">
          마을로 가기
        </Link>
      </div>
    </div>
  );
}

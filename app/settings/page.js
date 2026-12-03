"use client";

// 내 집 > 설정: 공개 범위(기본 전체공개), 차단한 이웃, 계정(로그인)
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import HouseNav from "@/components/HouseNav";
import { ConfirmSheet } from "@/components/Sheet";
import { useToast } from "@/components/Toast";
import { VISIBILITY } from "@/lib/mockData";
import CharacterPicker from "@/components/CharacterPicker";
import { houseColor } from "@/lib/looks";

const LEVEL_OPTIONS = Object.entries(VISIBILITY).map(([value, v]) => ({ value, label: `${v.icon} ${v.label}` }));
const SEND_OPTIONS = [
  { value: "everyone", label: "누구나" },
  { value: "friends", label: "친구만 (맞팔)" },
  { value: "none", label: "받지 않음" },
];

const DETAIL_ROWS = [
  { key: "reviews", title: "새 후기 기본 공개 범위", desc: "후기마다 '자세히'에서 따로 바꿀 수 있어요", options: LEVEL_OPTIONS },
  { key: "bucket", title: "2027 버킷리스트", desc: "내 집에 놀러 온 이웃에게 보일지", options: LEVEL_OPTIONS },
  { key: "stamps", title: "내 도장 이름", desc: "다른 사람 카드에 내 이름이 보일지 (숨기면 '익명'으로 표시)", options: LEVEL_OPTIONS },
  { key: "acceptReviewRequests", title: "후기 신청 받기", desc: "누가 내 책에 '후기 궁금해요'를 누를 수 있는지", options: SEND_OPTIONS },
  { key: "acceptRecommendations", title: "책 추천 받기", desc: "누가 나에게 추천 쪽지를 보낼 수 있는지", options: SEND_OPTIONS },
];

function Row({ title, desc, value, options, onChange, id }) {
  return (
    <div className="setting-row">
      <label htmlFor={id}>
        <b>{title}</b>
        <small>{desc}</small>
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function SettingsPage() {
  const app = useApp();
  const toast = useToast();
  const [resetOpen, setResetOpen] = useState(false);
  const s = app.settingsOf(app.me);

  return (
    <>
      <div className="profile">
        <div>
          <h1>내 집</h1>
          <p>처음에는 모두 전체공개예요. 언제든 바꿀 수 있어요.</p>
        </div>
      </div>
      <HouseNav />

      <h2 className="section-title" id="snowman">내 눈사람</h2>
      <p className="hint" style={{ marginBottom: 12 }}>
        마을에서 내 집 앞에 서 있는 눈사람이에요. 소품 색은 내 집 색({houseColor(app.getUser(app.me)).label})을 따라가요.
      </p>
      <CharacterPicker />

      <h2 className="section-title">공개 범위</h2>
      <div className="panel">
        <Row
          id="set-shelf"
          title="내 서재 전체"
          desc="서재에 누가 들어올 수 있는지 (책마다 따로 바꾸려면 카드의 '자세히'에서)"
          value={s.shelf}
          options={LEVEL_OPTIONS}
          onChange={(v) => app.updateSetting("shelf", v)}
        />
      </div>
      <details>
        <summary>세부 설정</summary>
        <div className="panel" style={{ marginTop: 12 }}>
          {DETAIL_ROWS.map((r) => (
            <Row key={r.key} id={`set-${r.key}`} {...r} value={s[r.key]} onChange={(v) => app.updateSetting(r.key, v)} />
          ))}
        </div>
      </details>

      <h2 className="section-title">차단한 이웃</h2>
      <div className="panel">
        {app.myBlocks.length === 0 ? (
          <p className="hint">차단한 이웃이 없어요.</p>
        ) : (
          app.myBlocks.map((id) => (
            <div key={id} className="setting-row">
              <b>{app.getUser(id).name}</b>
              <button className="btn small" onClick={() => { app.unblock(id); toast("차단을 풀었어요"); }}>
                차단 풀기
              </button>
            </div>
          ))
        )}
      </div>

      <h2 className="section-title">계정</h2>
      <div className="panel">
        <div className="setting-row">
          <span>
            <b>{app.getUser(app.me).name}</b>
            <small>미리보기에서는 다른 이웃으로 바꿔서 둘러볼 수 있어요</small>
          </span>
          <Link className="btn small" href="/login">
            로그인 · 계정 바꾸기
          </Link>
        </div>
        <div className="setting-row">
          <span>
            <b>미리보기 데이터 처음으로</b>
            <small>도장·후기·책 꽂기 등 이 브라우저에서 바꾼 내용을 모두 지워요</small>
          </span>
          <button className="btn small ghost" onClick={() => setResetOpen(true)}>
            초기화
          </button>
        </div>
      </div>

      <ConfirmSheet
        open={resetOpen}
        title="미리보기 데이터를 초기화할까요?"
        message="이 브라우저에서 바꾼 내용이 모두 사라지고 처음 상태로 돌아가요."
        confirmLabel="초기화"
        danger
        onConfirm={() => {
          app.resetDemo();
          toast("처음 상태로 돌아갔어요");
        }}
        onClose={() => setResetOpen(false)}
      />
    </>
  );
}

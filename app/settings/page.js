"use client";

// 공개 설정: 기본은 모두 전체공개, 여기서 바꿀 수 있어요.
import { useApp } from "@/components/AppProvider";
import { VISIBILITY } from "@/lib/mockData";

const LEVEL_OPTIONS = Object.entries(VISIBILITY).map(([value, v]) => ({ value, label: `${v.icon} ${v.label}` }));
const SEND_OPTIONS = [
  { value: "everyone", label: "누구나" },
  { value: "friends", label: "친구만 (맞팔)" },
  { value: "none", label: "받지 않음" },
];

const DETAIL_ROWS = [
  { key: "reviews", title: "내 후기", desc: "카드에 박제된 후기를 누가 볼 수 있는지", options: LEVEL_OPTIONS },
  { key: "bucket", title: "2027 버킷리스트", desc: "내 책장 페이지의 버킷리스트", options: LEVEL_OPTIONS },
  { key: "stamps", title: "내 도장 이름", desc: "다른 사람 카드에 내 이름이 보일지 (숨기면 '익명'으로 표시)", options: LEVEL_OPTIONS },
  { key: "acceptReviewRequests", title: "후기 신청 받기", desc: "누가 내 책에 '후기 궁금해요'를 누를 수 있는지", options: SEND_OPTIONS },
  { key: "acceptRecommendations", title: "책 추천 받기", desc: "누가 나에게 추천 쪽지를 보낼 수 있는지", options: SEND_OPTIONS },
];

function Row({ title, desc, value, options, onChange }) {
  return (
    <div className="setting-row">
      <div>
        <b>{title}</b>
        <small>{desc}</small>
      </div>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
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
  const s = app.settingsOf(app.currentUser);

  return (
    <>
      <h1 className="page-title">공개 설정</h1>
      <p className="page-desc">처음에는 모두 전체공개예요. 언제든 바꿀 수 있어요.</p>

      <div className="panel">
        <Row
          title="내 책장 전체"
          desc="책장 자체를 누가 볼 수 있는지 (책마다 따로 바꾸려면 카드 뒷면에서)"
          value={s.shelf}
          options={LEVEL_OPTIONS}
          onChange={(v) => app.updateSetting("shelf", v)}
        />
      </div>

      <details>
        <summary>세부 설정</summary>
        <div className="panel" style={{ marginTop: 12 }}>
          {DETAIL_ROWS.map((r) => (
            <Row key={r.key} {...r} value={s[r.key]} onChange={(v) => app.updateSetting(r.key, v)} />
          ))}
        </div>
      </details>
    </>
  );
}

"use client";

// 마을의 집 한 채 + 집 앞에 선 눈사람. 누르면 그 사람의 서재(/shelf/닉네임)로 들어가요.
// - 집 색은 멤버마다 정해진 색 (lib/looks.js)
// - 창문 불빛: 서재에 들어갈 수 있으면 켜져 있고, 못 들어가면 꺼져 있어요
// - 굴뚝 연기: 일주일 안에 새 책이나 후기를 올린 집
import Link from "next/link";
import Snowman from "@/components/Snowman";
import { houseColor } from "@/lib/looks";
import styles from "./House.module.css";

function HouseSvg({ c, locked }) {
  const light = locked ? "#3b4566" : "#ffd98a";
  return (
    <svg viewBox="0 0 120 104" className={styles.svg} aria-hidden="true">
      <ellipse cx="60" cy="101" rx="50" ry="4" fill="#000" opacity="0.16" />
      {/* 굴뚝 */}
      <rect x="80" y="20" width="12" height="24" rx="2.5" fill={c.roof} />
      <rect x="78" y="16.5" width="16" height="7" rx="3.5" fill="#fdfcf8" />
      {/* 몸통 */}
      <path d="M20 52 H100 V93 Q100 100 93 100 H27 Q20 100 20 93 Z" fill={c.wall} />
      {/* 지붕 (둥근 모서리) */}
      <path d="M60 14 L106 54 Q108 57.5 104 58 H16 Q12 57.5 14 54 Z" fill={c.roof} stroke={c.roof} strokeWidth="5" strokeLinejoin="round" />
      {/* 지붕 위 눈 */}
      <path
        d="M60 11.5 C66 14 80 25 92 37 C88 41 84 37.5 80 40.5 C76 43.5 72 38.5 67 41.5 C62 44.5 58 39.5 53 42 C48 44.5 44 39 39.5 41.5 C35 44 31.5 40.5 27.5 39.5 C38 29 52 15 60 11.5 Z"
        fill="#fdfcf8"
      />
      {/* 동그란 창문 */}
      <circle cx="40" cy="73" r="10" fill={light} />
      {!locked && <circle cx="40" cy="73" r="15" fill="#ffd98a" opacity="0.18" />}
      <path d="M40 63 V83 M30 73 H50" stroke={c.wall} strokeWidth="2.4" />
      <circle cx="40" cy="73" r="10" fill="none" stroke={c.door} strokeWidth="2.6" />
      {/* 문 + 크리스마스 리스 */}
      <path d="M66 100 V80 Q66 68 77 68 Q88 68 88 80 V100 Z" fill={c.door} />
      <circle cx="84" cy="86" r="1.6" fill={c.roof} />
      <circle cx="77" cy="78" r="5" fill="none" stroke="#3e7a52" strokeWidth="2.6" />
      <circle cx="77" cy="83" r="1.6" fill="#d8553a" />
    </svg>
  );
}

export default function House({ user, bookCount, locked = false, isMe = false, small = false, note, active = false }) {
  const c = houseColor(user);
  return (
    <Link href={`/shelf/${user.id}`} className={`${styles.house} ${small ? styles.small : ""}`} aria-label={`${user.name}의 서재로 들어가기`}>
      <div className={styles.scene}>
        {active && (
          <span className={styles.smoke} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
        <HouseSvg c={c} locked={locked} />
        <span className={styles.snowman}>
          <Snowman type={user.character} color={c.accent} size={small ? 32 : 44} />
        </span>
      </div>
      <span className={styles.sign}>
        {user.name}
        {isMe && <em> (나)</em>}
      </span>
      <span className={styles.sub}>{locked ? "🔒 맞팔하면 열려요" : (note ?? `책 ${bookCount}권`)}</span>
    </Link>
  );
}

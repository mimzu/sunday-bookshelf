"use client";

// 마을의 집 한 채. 누르면 그 사람의 서재(/shelf/닉네임)로 들어가요.
// 지붕엔 눈이 쌓여 있고, 창문 불빛은 서재를 볼 수 있으면 켜져 있어요.
// 최근 일주일 안에 책을 꽂았거나 후기를 쓴 집은 굴뚝에서 연기가 나요.
import Link from "next/link";
import styles from "./House.module.css";

// 집마다 벽 색을 다르게. 마을에서는 들어온 순서(order)로, 그 밖에서는 이름으로 정해요.
const WALLS = ["#9a6b5a", "#6f8a78", "#7a7ea3", "#a88a5f", "#8a6f8f", "#5f7f91"];
const ROOFS = ["#4a3230", "#38463d", "#3c3f58", "#5a4630", "#46374b", "#33444f"];

function colorIndex(id) {
  let x = 5381;
  for (const ch of id) x = (x * 33 + ch.charCodeAt(0)) >>> 0;
  return x % WALLS.length;
}

export default function House({ user, bookCount, locked = false, isMe = false, small = false, note, order, active = false }) {
  const c = order !== undefined ? order % WALLS.length : colorIndex(user.id);
  return (
    <Link href={`/shelf/${user.id}`} className={`${styles.house} ${small ? styles.small : ""}`} aria-label={`${user.name}의 서재로 들어가기`}>
      <div className={styles.building} style={{ "--wall": WALLS[c], "--roof": ROOFS[c] }}>
        {active && (
          <span className={styles.smoke} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
        <span className={styles.chimney} />
        <span className={styles.roof} />
        <span className={styles.roofSnow} />
        <span className={styles.body}>
          <span className={`${styles.window} ${locked ? styles.dark : ""}`} />
          <span className={styles.door} />
          <span className={`${styles.window} ${locked ? styles.dark : ""}`} />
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

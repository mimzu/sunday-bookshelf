"use client";

// ─────────────────────────────────────────────
// 앱 전체에서 함께 쓰는 데이터와 동작(책 꽂기, 도장, 후기, 알림 등)을 담는 곳이에요.
// 지금은 이 브라우저(localStorage)에만 저장돼요. 다른 사람과 공유되진 않아요.
// 나중에 이 파일의 함수 안쪽만 Supabase 호출로 바꾸면 화면 코드는 그대로 쓸 수 있어요.
// ─────────────────────────────────────────────

import { createContext, useContext, useEffect, useRef, useState } from "react";
import * as mock from "@/lib/mockData";
import { canView, canSend, isFollowing, isFriend, isBlockedBetween } from "@/lib/permissions";
import { today } from "@/lib/format";

const AppContext = createContext(null);
const STORAGE_KEY = "sunday-village-demo-v3";
const COVER_COLORS = ["#d8553a", "#5f95c4", "#3e7a52", "#d9a441", "#b5677a", "#6a5a9e", "#4f9a79", "#e5824d"];

// 처음 상태 (가짜 데이터)
function initialDb() {
  return {
    currentUser: mock.DEMO_CURRENT_USER,
    users: mock.users,
    follows: mock.follows,
    books: mock.books,
    shelfItems: mock.shelfItems,
    stamps: mock.stamps,
    reviewRequests: mock.reviewRequests,
    reviews: mock.reviews,
    recommendations: mock.recommendations,
    notifications: mock.notifications,
    blocks: mock.blocks,
    reports: [],
    settings: mock.settings,
    onboarding: mock.onboarding,
  };
}

const newId = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const nowIso = () => new Date().toISOString();

export function AppProvider({ children }) {
  const [db, setDb] = useState(initialDb);
  const [ready, setReady] = useState(false); // 브라우저에서 데이터를 불러온 뒤에 화면을 그려요
  const loaded = useRef(false);

  // ── 브라우저에 저장된 데모 데이터 불러오기 / 저장하기 ──
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setDb({ ...initialDb(), ...JSON.parse(saved) });
    } catch {
      /* 저장소를 못 쓰는 환경이면 그냥 가짜 데이터로 시작 */
    }
    loaded.current = true;
    setReady(true);
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      /* 무시 */
    }
  }, [db]);

  const me = db.currentUser;
  const update = (fn) => setDb((prev) => ({ ...prev, ...fn(prev) }));

  // 알림 하나 만들기 (나 자신에게는 안 보내요)
  const notify = (prev, to, type, extra) =>
    to === prev.currentUser
      ? prev.notifications
      : [{ id: newId("n"), to, type, from: prev.currentUser, createdAt: nowIso(), read: false, ...extra }, ...prev.notifications];

  // 사용자의 최근 활동일 갱신 (굴뚝 연기)
  const touch = (prev) => prev.users.map((u) => (u.id === prev.currentUser ? { ...u, lastActive: today() } : u));

  // 검색 결과처럼 처음 보는 책이면 책 목록에 추가
  const withBook = (prev, book) =>
    prev.books.some((b) => b.id === book.id)
      ? prev.books
      : [...prev.books, { ...book, color: book.color ?? COVER_COLORS[prev.books.length % COVER_COLORS.length] }];

  // ── 찾기 도우미 ──
  const getUser = (id) => db.users.find((u) => u.id === id);
  const getBook = (id) => db.books.find((b) => b.id === id);
  const settingsOf = (id) => db.settings[id] ?? mock.DEFAULT_SETTINGS;
  const blocked = (a, b) => isBlockedBetween(db.blocks, a, b);
  const canViewLevel = (owner, level) => canView({ follows: db.follows, blocks: db.blocks, viewer: me, owner, level });

  // 내가 볼 수 있는 owner의 서재 (못 들어가면 null)
  function visibleShelf(ownerId) {
    if (!canViewLevel(ownerId, settingsOf(ownerId).shelf)) return null;
    return db.shelfItems
      .filter((i) => i.userId === ownerId && canViewLevel(ownerId, i.visibility))
      .sort((a, b) => b.year - a.year || b.month - a.month);
  }
  // 내 서재에 이 책이 있는지
  const myItemForBook = (bookId) => db.shelfItems.find((i) => i.userId === me && i.bookId === bookId);

  // ── 책 꽂기 / 고치기 / 빼기 ──
  function addShelfItem({ book, month, rating, oneLine, visibility }) {
    const id = newId("s");
    update((prev) => {
      const existing = prev.shelfItems.find((i) => i.userId === prev.currentUser && i.bookId === book.id);
      const shelfItems = existing
        ? prev.shelfItems.map((i) => (i.id === existing.id ? { ...i, month, rating, oneLine, visibility } : i))
        : [
            ...prev.shelfItems,
            { id, userId: prev.currentUser, bookId: book.id, year: new Date().getFullYear(), month, rating, oneLine, visibility, createdAt: today() },
          ];
      return { books: withBook(prev, book), shelfItems, users: touch(prev) };
    });
    return id;
  }
  function updateShelfItem(itemId, patch) {
    update((prev) => ({ shelfItems: prev.shelfItems.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) }));
  }
  function removeShelfItem(itemId) {
    update((prev) => {
      const reviews = { ...prev.reviews };
      delete reviews[itemId];
      return {
        shelfItems: prev.shelfItems.filter((i) => i.id !== itemId),
        stamps: prev.stamps.filter((s) => s.itemId !== itemId),
        reviewRequests: prev.reviewRequests.filter((r) => r.itemId !== itemId),
        reviews,
      };
    });
  }

  // ── 도장 ──
  function toggleStamp(itemId) {
    const item = db.shelfItems.find((i) => i.id === itemId);
    const already = db.stamps.some((s) => s.itemId === itemId && s.userId === me);
    update((prev) => ({
      stamps: already
        ? prev.stamps.filter((s) => !(s.itemId === itemId && s.userId === prev.currentUser))
        : [...prev.stamps, { itemId, userId: prev.currentUser }],
      notifications: already ? prev.notifications : notify(prev, item.userId, "stamp", { itemId }),
    }));
    return !already; // 새로 찍었으면 true
  }

  // ── 후기 신청 ──
  const canRequestReview = (item) =>
    canSend({ follows: db.follows, blocks: db.blocks, viewer: me, owner: item.userId, setting: settingsOf(item.userId).acceptReviewRequests });
  function toggleReviewRequest(itemId) {
    const item = db.shelfItems.find((i) => i.id === itemId);
    const already = db.reviewRequests.some((r) => r.itemId === itemId && r.userId === me);
    update((prev) => ({
      reviewRequests: already
        ? prev.reviewRequests.filter((r) => !(r.itemId === itemId && r.userId === prev.currentUser))
        : [...prev.reviewRequests, { itemId, userId: prev.currentUser }],
      notifications: already ? prev.notifications : notify(prev, item.userId, "request", { itemId }),
    }));
  }

  // ── 후기 쓰기 / 고치기 / 지우기 (신청이 없어도 직접 쓸 수 있어요) ──
  function saveReview(itemId, text) {
    update((prev) => {
      const old = prev.reviews[itemId];
      const waiting = prev.reviewRequests.filter((r) => r.itemId === itemId).map((r) => r.userId);
      const requestedBy = [...new Set([...(old?.requestedBy ?? []), ...waiting])];
      let notifications = prev.notifications;
      waiting.forEach((uid) => (notifications = notify({ ...prev, notifications }, uid, "review", { itemId })));
      return {
        reviews: {
          ...prev.reviews,
          [itemId]: { text, requestedBy, visibility: old?.visibility ?? (prev.settings[prev.currentUser] ?? mock.DEFAULT_SETTINGS).reviews },
        },
        reviewRequests: prev.reviewRequests.filter((r) => r.itemId !== itemId),
        notifications,
        users: touch(prev),
      };
    });
  }
  function setReviewVisibility(itemId, visibility) {
    update((prev) => ({ reviews: { ...prev.reviews, [itemId]: { ...prev.reviews[itemId], visibility } } }));
  }
  function deleteReview(itemId) {
    update((prev) => {
      const reviews = { ...prev.reviews };
      delete reviews[itemId];
      return { reviews };
    });
  }

  // ── 팔로우 ──
  function toggleFollow(targetId) {
    const already = isFollowing(db.follows, me, targetId);
    update((prev) => ({
      follows: already
        ? prev.follows.filter(([a, b]) => !(a === prev.currentUser && b === targetId))
        : [...prev.follows, [prev.currentUser, targetId]],
      notifications: already ? prev.notifications : notify(prev, targetId, "follow"),
    }));
  }

  // ── 책 추천 · 버킷리스트 ──
  const canRecommendTo = (targetId) =>
    canSend({ follows: db.follows, blocks: db.blocks, viewer: me, owner: targetId, setting: settingsOf(targetId).acceptRecommendations });
  function recommend(targetId, book, note) {
    update((prev) => ({
      books: withBook(prev, book),
      recommendations: [...prev.recommendations, { id: newId("r"), from: prev.currentUser, to: targetId, bookId: book.id, note, status: "inbox" }],
      notifications: notify(prev, targetId, "recommend", { bookId: book.id }),
    }));
  }
  function addToBucket(book) {
    update((prev) => {
      const exists = prev.recommendations.some(
        (r) => r.to === prev.currentUser && r.bookId === book.id && (r.status === "bucket" || r.status === "done")
      );
      if (exists) return {};
      return {
        books: withBook(prev, book),
        recommendations: [...prev.recommendations, { id: newId("r"), from: prev.currentUser, to: prev.currentUser, bookId: book.id, note: "", status: "bucket" }],
      };
    });
  }
  function setRecommendationStatus(recId, status) {
    update((prev) => ({ recommendations: prev.recommendations.map((r) => (r.id === recId ? { ...r, status } : r)) }));
  }
  const inBucket = (bookId) =>
    db.recommendations.some((r) => r.to === me && r.bookId === bookId && (r.status === "bucket" || r.status === "done"));

  // ── 우편함(알림) ──
  const myNotifications = db.notifications
    .filter((n) => n.to === me && !blocked(me, n.from))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const unreadCount = myNotifications.filter((n) => !n.read).length;
  function markAllRead() {
    update((prev) => ({ notifications: prev.notifications.map((n) => (n.to === prev.currentUser ? { ...n, read: true } : n)) }));
  }

  // ── 차단 · 신고 ──
  function block(targetId) {
    update((prev) => ({
      blocks: [...prev.blocks, [prev.currentUser, targetId]],
      follows: prev.follows.filter(([a, b]) => !((a === prev.currentUser && b === targetId) || (a === targetId && b === prev.currentUser))),
    }));
  }
  function unblock(targetId) {
    update((prev) => ({ blocks: prev.blocks.filter(([a, b]) => !(a === prev.currentUser && b === targetId)) }));
  }
  const myBlocks = db.blocks.filter(([a]) => a === me).map(([, b]) => b);
  function report(targetId, reason, detail) {
    update((prev) => ({ reports: [...prev.reports, { id: newId("rp"), from: prev.currentUser, target: targetId, reason, detail, createdAt: nowIso() }] }));
  }

  // ── 처음 온 사람 안내 ──
  const onboardingState = db.onboarding[me] ?? { visitedNeighbor: false, dismissed: false };
  function setOnboarding(patch) {
    update((prev) => ({
      onboarding: { ...prev.onboarding, [prev.currentUser]: { ...(prev.onboarding[prev.currentUser] ?? {}), ...patch } },
    }));
  }

  // ── 공개 설정 ──
  function updateSetting(key, value) {
    update((prev) => ({
      settings: { ...prev.settings, [prev.currentUser]: { ...(prev.settings[prev.currentUser] ?? mock.DEFAULT_SETTINGS), [key]: value } },
    }));
  }

  // ── 내 눈사람 고르기 ──
  function setCharacter(character) {
    update((prev) => ({
      users: prev.users.map((u) => (u.id === prev.currentUser ? { ...u, character } : u)),
      onboarding: { ...prev.onboarding, [prev.currentUser]: { ...(prev.onboarding[prev.currentUser] ?? {}), pickedSnowman: true } },
    }));
  }

  // ── 데모 전용 ──
  const switchUser = (id) => update(() => ({ currentUser: id }));
  const resetDemo = () => setDb(initialDb());

  const value = {
    ...db,
    me,
    currentUser: me,
    getUser,
    getBook,
    settingsOf,
    visibleShelf,
    myItemForBook,
    isFollowing: (a, b) => isFollowing(db.follows, a, b),
    isFriend: (a, b) => isFriend(db.follows, a, b),
    isBlocked: blocked,
    canViewLevel,
    addShelfItem,
    updateShelfItem,
    removeShelfItem,
    setItemVisibility: (id, visibility) => updateShelfItem(id, { visibility }),
    toggleStamp,
    canRequestReview,
    toggleReviewRequest,
    saveReview,
    setReviewVisibility,
    deleteReview,
    toggleFollow,
    canRecommendTo,
    recommend,
    addToBucket,
    inBucket,
    setRecommendationStatus,
    myNotifications,
    unreadCount,
    markAllRead,
    block,
    unblock,
    myBlocks,
    report,
    onboardingState,
    setOnboarding,
    updateSetting,
    setCharacter,
    switchUser,
    resetDemo,
  };

  // 데이터는 이 브라우저에 있어서, 서버가 미리 그린 화면과 달라지지 않게 불러온 뒤에 그려요
  return (
    <AppContext.Provider value={value}>
      {ready ? children : <p className="locked" style={{ textAlign: "center", paddingTop: 80 }}>마을을 불러오는 중…</p>}
    </AppContext.Provider>
  );
}

// 다른 컴포넌트에서 const app = useApp(); 으로 꺼내 써요.
export function useApp() {
  return useContext(AppContext);
}

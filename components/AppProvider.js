"use client";

// ─────────────────────────────────────────────
// 앱 전체에서 함께 쓰는 데이터와 동작(도장 찍기, 후기 신청 등)을 담는 곳이에요.
// 지금은 브라우저 메모리에만 저장돼서 새로고침하면 처음으로 돌아가요.
// 나중에 이 파일의 함수 안쪽만 Supabase 호출로 바꾸면 화면 코드는 그대로 쓸 수 있어요.
// ─────────────────────────────────────────────

import { createContext, useContext, useState } from "react";
import * as mock from "@/lib/mockData";
import { canView, canSend, isFollowing, isFriend } from "@/lib/permissions";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser] = useState(mock.DEMO_CURRENT_USER);
  const [follows, setFollows] = useState(mock.follows);
  const [shelfItems, setShelfItems] = useState(mock.shelfItems);
  const [stamps, setStamps] = useState(mock.stamps);
  const [reviewRequests, setReviewRequests] = useState(mock.reviewRequests);
  const [reviews, setReviews] = useState(mock.reviews);
  const [recommendations, setRecommendations] = useState(mock.recommendations);
  const [settings, setSettings] = useState(mock.settings);

  // ── 찾기 도우미 ──
  const getUser = (id) => mock.users.find((u) => u.id === id);
  const getBook = (id) => mock.books.find((b) => b.id === id);
  const settingsOf = (id) => settings[id] ?? mock.DEFAULT_SETTINGS;

  // viewer(=나)가 볼 수 있는 owner의 책장 목록
  function visibleShelf(ownerId) {
    const shelfLevel = settingsOf(ownerId).shelf;
    if (!canView({ follows, viewer: currentUser, owner: ownerId, level: shelfLevel })) return null; // 책장 자체를 못 봄
    return shelfItems.filter(
      (item) =>
        item.userId === ownerId &&
        canView({ follows, viewer: currentUser, owner: ownerId, level: item.visibility })
    );
  }

  // ── 도장: 이미 찍었으면 취소, 아니면 찍기 ──
  function toggleStamp(itemId) {
    const already = stamps.some((s) => s.itemId === itemId && s.userId === currentUser);
    setStamps(
      already
        ? stamps.filter((s) => !(s.itemId === itemId && s.userId === currentUser))
        : [...stamps, { itemId, userId: currentUser }]
    );
  }

  // ── 후기 신청 ──
  function canRequestReview(item) {
    return canSend({ follows, viewer: currentUser, owner: item.userId, setting: settingsOf(item.userId).acceptReviewRequests });
  }
  function toggleReviewRequest(itemId) {
    const already = reviewRequests.some((r) => r.itemId === itemId && r.userId === currentUser);
    setReviewRequests(
      already
        ? reviewRequests.filter((r) => !(r.itemId === itemId && r.userId === currentUser))
        : [...reviewRequests, { itemId, userId: currentUser }]
    );
  }

  // ── 후기 박제: 책 주인이 후기를 쓰면 신청자 이름과 함께 카드에 남아요 ──
  function writeReview(itemId, text) {
    const requestedBy = reviewRequests.filter((r) => r.itemId === itemId).map((r) => r.userId);
    setReviews({ ...reviews, [itemId]: { text, requestedBy, visibility: settingsOf(currentUser).reviews } });
    setReviewRequests(reviewRequests.filter((r) => r.itemId !== itemId));
  }

  // ── 팔로우 ──
  function toggleFollow(targetId) {
    const already = isFollowing(follows, currentUser, targetId);
    setFollows(
      already
        ? follows.filter(([a, b]) => !(a === currentUser && b === targetId))
        : [...follows, [currentUser, targetId]]
    );
  }

  // ── 책 추천 ──
  function canRecommendTo(targetId) {
    return canSend({ follows, viewer: currentUser, owner: targetId, setting: settingsOf(targetId).acceptRecommendations });
  }
  function recommend(targetId, bookId, note) {
    setRecommendations([
      ...recommendations,
      { id: `r${Date.now()}`, from: currentUser, to: targetId, bookId, note, status: "inbox" },
    ]);
  }
  function setRecommendationStatus(recId, status) {
    setRecommendations(recommendations.map((r) => (r.id === recId ? { ...r, status } : r)));
  }

  // ── 공개 설정 ──
  function updateSetting(key, value) {
    setSettings({ ...settings, [currentUser]: { ...settingsOf(currentUser), [key]: value } });
  }
  function setItemVisibility(itemId, visibility) {
    setShelfItems(shelfItems.map((i) => (i.id === itemId ? { ...i, visibility } : i)));
  }

  const value = {
    currentUser,
    users: mock.users,
    books: mock.books,
    follows,
    shelfItems,
    stamps,
    reviewRequests,
    reviews,
    recommendations,
    getUser,
    getBook,
    settingsOf,
    visibleShelf,
    isFollowing: (a, b) => isFollowing(follows, a, b),
    isFriend: (a, b) => isFriend(follows, a, b),
    canViewLevel: (owner, level) => canView({ follows, viewer: currentUser, owner, level }),
    toggleStamp,
    canRequestReview,
    toggleReviewRequest,
    writeReview,
    toggleFollow,
    canRecommendTo,
    recommend,
    setRecommendationStatus,
    updateSetting,
    setItemVisibility,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// 다른 컴포넌트에서 const app = useApp(); 으로 꺼내 써요.
export function useApp() {
  return useContext(AppContext);
}

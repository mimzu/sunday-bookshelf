"use client";

import { useApp } from "@/components/AppProvider";

// 도장(또는 신청자) 이름: 그 사람이 '도장 이름 공개'를 막아 뒀으면 "익명"으로 보여요
export function useStampName() {
  const app = useApp();
  return (userId) => {
    const user = app.getUser(userId);
    if (!user) return "익명";
    if (userId === app.me) return user.name;
    return app.canViewLevel(userId, app.settingsOf(userId).stamps) ? user.name : "익명";
  };
}

import { Suspense } from "react";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { ToastProvider } from "@/components/Toast";
import Header from "@/components/Header";
import Snow from "@/components/Snow";

export const metadata = {
  title: "일요 서재 마을 2026",
  description: "팔로우하면 집이 늘어나는 마을에서, 서로의 서재에 도장 찍고 후기를 나누는 연말 독서 공간",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        {/* 글씨체: 고운돋움(제목) + Noto Sans KR(본문) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Gowun+Dodum&family=Noto+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Snow />
        <AppProvider>
          <ToastProvider>
            {/* 헤더도 지금 주소(usePathname)를 읽어서 Suspense로 감싸요 */}
            <Suspense fallback={<div className="header" />}>
              <Header />
            </Suspense>
            {/* 화면 내용은 브라우저에 저장된 데이터·현재 시간으로 그려서 Suspense로 감싸요 */}
            <main className="main">
              <Suspense fallback={<p className="locked">마을을 불러오는 중…</p>}>{children}</Suspense>
            </main>
          </ToastProvider>
        </AppProvider>
      </body>
    </html>
  );
}

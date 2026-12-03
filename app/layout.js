import { Suspense } from "react";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import Header from "@/components/Header";
import Snow from "@/components/Snow";

export const metadata = {
  title: "일요 서재 마을 2026",
  description: "팔로우하면 집이 늘어나는 마을에서, 서로의 서재에 도장 찍고 후기를 나누는 연말 독서 공간",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <Snow />
        <AppProvider>
          {/* 헤더도 지금 주소(usePathname)를 읽어서 Suspense로 감싸요 */}
          <Suspense fallback={<div className="header" />}>
            <Header />
          </Suspense>
          <main className="main">{children}</main>
        </AppProvider>
      </body>
    </html>
  );
}

import { Suspense } from "react";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import Header from "@/components/Header";

export const metadata = {
  title: "일요 책장 2026",
  description: "올해 읽은 책을 모아 보고, 도장 찍고, 후기를 나누는 연말 책장",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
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

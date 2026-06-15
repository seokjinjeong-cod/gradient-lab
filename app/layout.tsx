import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gradient Lab — 컬러 팔레트 & 그라데이션 메이커",
  description:
    "클릭 한 번에 조화로운 색 팔레트와 CSS 그라데이션을 만드는 디자이너 도구. HSL 색조 조화 알고리즘 기반.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

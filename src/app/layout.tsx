import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "制作烤宽面条 - 休闲烹饪小游戏",
  description: "一款适合小朋友的卡通风格休闲烹饪小游戏，学习制作美味的烤宽面条！",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

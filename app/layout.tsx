import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "客户邮件管理系统",
  description: "管理客户邮件的简单工具",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}

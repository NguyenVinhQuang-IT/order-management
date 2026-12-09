import { CryptoPolyfill } from "@/polyfills/crypto";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Quản lý đơn hàng",
    template: "%s · Quản lý đơn hàng",
  },
  description: "Hệ thống quản lý công đoạn và quy trình",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${inter.variable} font-sans antialiased`}>
        <CryptoPolyfill />
        {children}
      </body>
    </html>
  );
}

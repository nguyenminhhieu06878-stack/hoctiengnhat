import type { Metadata } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import AuthGuard from "@/components/AuthGuard";

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansJP = Noto_Sans_JP({ 
  subsets: ["latin"],
  variable: '--font-noto-sans-jp',
  display: 'swap',
  weight: ['400', '500', '700', '900'],
});

export const metadata: Metadata = {
  title: "Japanese Learning App - Học tiếng Nhật thông minh",
  description: "Ứng dụng học tiếng Nhật với AI Agent, phân tích văn bản, YouTube immersion, và SRS flashcards",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${inter.variable} ${notoSansJP.variable}`}>
      <body className={inter.className}>
        <AuthGuard>
          <Nav />
          {children}
        </AuthGuard>
      </body>
    </html>
  );
}

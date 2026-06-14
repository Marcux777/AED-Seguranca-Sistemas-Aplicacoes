import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SecurityHeader from "@/components/SecurityHeader";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "SQLi Lab — OWASP Gamified Security",
  description:
    "Laboratório gamificado de SQL Injection para fins educacionais em segurança de aplicações (AppSec). Aprenda sobre injeção SQL e como preveni-la.",
  keywords: ["SQL Injection", "OWASP", "AppSec", "Segurança", "Educação"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.variable} antialiased min-h-screen`}>
        <div className="scan-line" />
        <SecurityHeader />
        <main>{children}</main>
      </body>
    </html>
  );
}

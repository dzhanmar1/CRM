import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "LogiCRM — CRM для логистических компаний",
  description: "Современная CRM-платформа для управления грузоперевозками, клиентами и документами. Канбан-доска сделок, трекинг грузов, финансовая аналитика.",
  keywords: ["CRM", "логистика", "грузоперевозки", "Казахстан", "экспедирование", "SaaS"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="dark">
      <body className={`${inter.variable} font-sans`}>
        {children}
      </body>
    </html>
  );
}

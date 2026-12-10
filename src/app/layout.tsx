import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

// Variable Inter (no fixed weights), so the theme's in-between Medium (560)
// renders as set.
const inter = Inter({
  subsets: ["latin"],
});

const fraunces = Fraunces({ subsets: ["latin"], variable: "--dd-serif" });

export const metadata: Metadata = {
  title: "Decision Desk",
  description: "Answers that are screens you tune, then a journal that tells you whether your decisions were any good.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${fraunces.variable}`}>{children}</body>
    </html>
  );
}

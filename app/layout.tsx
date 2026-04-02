import type { Metadata } from "next";
import { Khand } from "next/font/google";
import "./globals.css";

const khand = Khand({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-khand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Counselor — Ed-Tech Sales Intelligence",
  description:
    "Generate personalized, AI-powered sales pitches for your leads.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={khand.variable}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=switzer@400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

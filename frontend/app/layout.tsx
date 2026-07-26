import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "INTERVIEW.AI — Practice like it's the real thing",
  description:
    "An AI interview simulator: adaptive HR, technical, and coding rounds with live voice, resume-based personalization, and a detailed performance report.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/*
          Using a direct <link> tag rather than next/font/google so this
          builds without a network call to Google Fonts at compile time.
          Swap for next/font/google in production if you'd like the
          self-hosted/optimized version.
        */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

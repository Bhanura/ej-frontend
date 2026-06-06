import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EJ — English With Jothi | AI Language Acquisition Platform",
  description: "Acquire any language naturally through Krashen's proven comprehensible input method. EJ is your AI-powered language acquisition partner.",
  keywords: "language acquisition, comprehensible input, Krashen, English learning, AI language",
  openGraph: {
    title: "EJ — English With Jothi",
    description: "Acquire any language naturally with AI",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}

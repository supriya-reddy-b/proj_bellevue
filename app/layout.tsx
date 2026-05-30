import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OfferOS",
  description: "AI-powered candidate offer portal built on Box"
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

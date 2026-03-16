import type { Metadata } from "next";

import "@/app/globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "GiftMe",
  description:
    "GiftMe helps you create a public wishlist profile that friends can use to find the perfect gift.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
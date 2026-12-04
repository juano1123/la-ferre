"use client";

import Header from "@/components/Header/Header";
import "@/styles/globals.css";
import { Providers } from "./providers";

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <Providers>
        <Header />
        <div className="m-auto mt-4 flex w-3/4 p-4">{children}</div>
      </Providers>
    </html>
  );
}

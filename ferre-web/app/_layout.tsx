import "@/styles/globals.css";

import { Inter } from "next/font/google";

import type { Metadata } from "next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ferre Web",
  description: "Ferre Web application"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.className} w-full overflow-x-hidden overflow-y-scroll scroll-smooth text-base antialiased`}
    >
      <body className="_min-h-screen bg-slate-50 relative flex flex-grow flex-col">
        <div className="grow bg-white pt-0">{children}</div>
      </body>
    </html>
  );
}

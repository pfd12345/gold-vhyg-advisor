import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gold vs VHYG Swap Advisor",
  description:
    "AI-powered advisor for tactical swaps between gold and Vanguard FTSE All-World ETF (VHYG)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}

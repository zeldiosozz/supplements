import type { Metadata } from "next";
import { IfitFrame } from "@/components/sites/ifit-eg/ifit-home";
import "./globals.css";

export const metadata: Metadata = {
  title: "Supplements Online Egypt – Authentic Sports Nutrition | iFIT",
  description:
    "Buy 100% authentic supplements online in Egypt. Shop whey protein, vitamins, creatine, and more from iFIT Egypt.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body><IfitFrame>{children}</IfitFrame></body>
    </html>
  );
}

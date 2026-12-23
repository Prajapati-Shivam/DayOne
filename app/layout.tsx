import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DayOne",
  description: "Experience the work before choosing a career.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

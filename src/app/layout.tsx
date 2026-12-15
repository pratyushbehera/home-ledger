import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HomeLedger · My home",
  description: "Your home's digital passport. Explore a sample household.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}

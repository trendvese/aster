import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Antar — Your personal astrology space",
  description: "A thoughtful personal Vedic astrology workspace. Explore your birth chart, Vimshottari dashas, planetary transits, panchang, and meaningful reflections.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

import type { Metadata } from "next";
import { Archivo, Caveat, Instrument_Serif } from "next/font/google";
import "./globals.css";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-sans" });
// scrittura a mano, solo per il "back to" del menu
const hand = Caveat({ subsets: ["latin"], weight: ["600"], variable: "--f-hand" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-serif" });

export const metadata: Metadata = {
  title: "Stefano Zanolli · Firmware developer",
  description:
    "Firmware developer working on embedded security: C on custom boards, FreeRTOS on ESP32 and STM32, device identity with X.509 and mutual TLS. MSc thesis on the EU Cyber Resilience Act.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}

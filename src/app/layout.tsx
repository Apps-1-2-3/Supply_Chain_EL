import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Cadence", description: "Dynamic pricing & revenue management for perishables" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }

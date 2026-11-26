import type { Metadata } from "next";
import { IBM_Plex_Mono, Roboto } from "next/font/google";
import { DevSwitcher } from "@/components/dev/DevSwitcher";
import "./globals.css";

// One font for all text, like the AppSheet app (owner 2026-11-14).
const roboto = Roboto({
  variable: "--font-roboto",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["500"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "J&S Sportswear Portal",
  description: "Mockups, orders and production status for J&S Sportswear.",
  // The J&S logo in the browser tab (owner 2026-11-25).
  // The iPhone / iPad home-screen icon too (owner 2026-11-26).
  icons: { icon: { url: "/jns_logo.svg", type: "image/svg+xml" }, apple: "/icons/apple-touch-icon.png" },
  // Added to the iPhone / iPad home screen it opens full screen like on Android; the status bar keeps its default.
  appleWebApp: { capable: true, title: "J&S Portal", statusBarStyle: "default" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${roboto.variable} ${plexMono.variable}`}>
      <body>
        {children}
        {/* Test deploy too when TEST_SWITCH_KEY is set; it stays hidden until /dev/unlock (owner 2026-11-23). */}
        {(process.env.NODE_ENV === "development" || process.env.TEST_SWITCH_KEY) && <DevSwitcher />}
      </body>
    </html>
  );
}

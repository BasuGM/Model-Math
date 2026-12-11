import type { Metadata } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import "./globals.css";

const ibmPlexMono = localFont({
  src: "./fonts/IBMPlexMono-Regular.woff2",
  weight: "400",
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "ModelMath", template: "%s · ModelMath" },
  description: "Learn the math behind AI through twelve interactive lessons and a next-word playground.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${ibmPlexMono.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

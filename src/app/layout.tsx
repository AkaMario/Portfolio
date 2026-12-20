import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import LanguageProvider from "@/components/LanguageProvider";
import AsideNav from "@/components/AsideNav";
import TuxGuide from "@/components/TuxGuide";
import TerminalBackground from "@/components/TerminalBackground";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://marioupareladev.vercel.app"),
  title: "Mario Uparela · Software Architect",
  description: "Software architect and full-stack engineer. MCP servers for AI agents, offline-first apps and AI data pipelines.",
  // The share image itself comes from app/opengraph-image.png and app/twitter-image.png.
  openGraph: {
    type: "website",
    title: "Mario Uparela · Software Architect",
    description: "Software architect and full-stack engineer. MCP servers for AI agents, offline-first apps and AI data pipelines.",
    siteName: "Mario Uparela",
    locale: "en_US",
    alternateLocale: ["es_CO"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mario Uparela · Software Architect",
    description: "Software architect and full-stack engineer. MCP servers for AI agents, offline-first apps and AI data pipelines.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${plexSans.variable} ${jetbrains.variable} antialiased`}
      >
        <LanguageProvider>
          <TerminalBackground />
          <AsideNav />
          <TuxGuide />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}

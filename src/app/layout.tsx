import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import LanguageProvider from "@/components/LanguageProvider";
import AsideNav from "@/components/AsideNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LanguageProvider>
          <AsideNav />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import PatchField from "@/components/PatchField";
import "./globals.css";

const description = "Where to find Nord Modular G1 and Micro Modular patches, editors, format docs and reading.";
// Vercel sets the production host at build time; the share card needs an absolute URL
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: "G1 PATCH ATLAS",
  description,
  openGraph: {
    type: "website",
    title: "G1 Patch Atlas",
    description,
    images: [{ url: "/og-share.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "G1 Patch Atlas", description, images: ["/og-share.png"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PatchField />
        {/* Above the fixed background canvas, which would otherwise paint over unpositioned content */}
        <div className="relative z-[1]">{children}</div>
      </body>
    </html>
  );
}

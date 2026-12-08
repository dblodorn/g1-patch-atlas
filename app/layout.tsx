import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import PatchField from "@/components/PatchField";
import "./globals.css";

const title = "Nord Modular G1 Patch Atlas";
const description = "A collection of patches, references and information on the Nord Modular G1 system by Clavia.";
// The share card needs an absolute URL: the site's own domain in production, the deployment's own on previews
const SITE = "https://nord-modular.dmbk.io";
const preview = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL;
const base = process.env.VERCEL_ENV === "production" ? SITE : preview ? `https://${preview}` : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title,
  description,
  openGraph: {
    type: "website",
    title,
    description,
    images: [{ url: "/og-share.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-share.png"] },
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

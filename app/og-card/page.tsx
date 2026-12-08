import { notFound } from "next/navigation";
import ShareCard from "@/components/ShareCard";

// Not on Vercel: draws the share card for a screenshot (see components/ShareCard.tsx)
export default function OgCardPage() {
  if (process.env.VERCEL) notFound();
  return <ShareCard />;
}

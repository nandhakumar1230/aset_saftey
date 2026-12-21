import type { Metadata } from "next";
import { CampusLocationPage } from "@/components/location/CampusLocationPage";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta(
  "ASET College Chennai Campus | Aviation, Safety, Logistics & Management",
  "Explore career-focused programmes in Aviation, Fire & Industrial Safety, Logistics & Shipping, Business Analytics and Management at ASET College, Chennai.",
  "/chennai",
);

export default function ChennaiCampusPage() {
  return <CampusLocationPage city="chennai" />;
}

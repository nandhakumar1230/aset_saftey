import type { Metadata } from "next";
import { CampusLocationPage } from "@/components/location/CampusLocationPage";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta(
  "ASET College Coimbatore Campus | Aviation, Safety, Logistics & Management",
  "Explore career-focused programmes in Aviation, Fire & Industrial Safety, Logistics & Shipping, Business Analytics and Management at ASET College, Coimbatore.",
  "/coimbatore",
);

export default function CoimbatoreCampusPage() {
  return <CampusLocationPage city="coimbatore" />;
}

import { notFound } from "next/navigation";

/** Any address on the admin host that isn't a section: the admin's own "not found" (not-found.tsx). */
export default function Missing() {
  notFound();
}

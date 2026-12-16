import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentSeoPage, departmentSeoMetadata } from "@/components/department-seo/DepartmentSeoPage";
import { departmentSeoByRoute } from "@/lib/department-seo/catalog";

const route = "/aviation/bsc-aviation";

export async function generateMetadata(): Promise<Metadata> {
  const entry = departmentSeoByRoute.get(route);
  return entry ? departmentSeoMetadata(entry) : {};
}

export default function BScAviationPage() {
  const entry = departmentSeoByRoute.get(route);
  if (!entry) notFound();
  return <DepartmentSeoPage entry={entry} />;
}

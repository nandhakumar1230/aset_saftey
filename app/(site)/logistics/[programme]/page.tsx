import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentSeoPage, departmentSeoMetadata } from "@/components/department-seo/DepartmentSeoPage";
import { logisticsProgrammes } from "@/lib/courses/logistics-programmes";
import { departmentSeoByRoute } from "@/lib/department-seo/catalog";

type Props = { params: Promise<{ programme: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return logisticsProgrammes.map(({ slug }) => ({ programme: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { programme } = await params;
  const entry = departmentSeoByRoute.get(`/logistics/${programme}`);
  return entry ? departmentSeoMetadata(entry) : {};
}

export default async function LogisticsProgrammePage({ params }: Props) {
  const { programme } = await params;
  const entry = departmentSeoByRoute.get(`/logistics/${programme}`);
  if (!entry) notFound();
  return <DepartmentSeoPage entry={entry} />;
}

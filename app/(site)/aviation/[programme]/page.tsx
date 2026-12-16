import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentSeoPage, departmentSeoMetadata } from "@/components/department-seo/DepartmentSeoPage";
import { aviationProgrammes } from "@/lib/courses/aviation-programmes";
import { departmentSeoByRoute } from "@/lib/department-seo/catalog";

type Props = { params: Promise<{ programme: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return aviationProgrammes.map(({ slug }) => ({ programme: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { programme } = await params;
  const entry = departmentSeoByRoute.get(`/aviation/${programme}`);
  return entry ? departmentSeoMetadata(entry) : {};
}

export default async function AviationProgrammePage({ params }: Props) {
  const { programme } = await params;
  const entry = departmentSeoByRoute.get(`/aviation/${programme}`);
  if (!entry) notFound();
  return <DepartmentSeoPage entry={entry} />;
}

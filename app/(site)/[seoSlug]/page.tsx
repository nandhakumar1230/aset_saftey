import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentSeoPage, departmentSeoMetadata } from "@/components/department-seo/DepartmentSeoPage";
import { departmentSeoBySlug } from "@/lib/department-seo/catalog";

type Props = { params: Promise<{ seoSlug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...departmentSeoBySlug.keys()].map((seoSlug) => ({ seoSlug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { seoSlug } = await params;
  const entry = departmentSeoBySlug.get(seoSlug);
  return entry ? departmentSeoMetadata(entry) : {};
}

export default async function DepartmentSeoSlugPage({ params }: Props) {
  const { seoSlug } = await params;
  const entry = departmentSeoBySlug.get(seoSlug);
  if (!entry) notFound();
  return <DepartmentSeoPage entry={entry} />;
}

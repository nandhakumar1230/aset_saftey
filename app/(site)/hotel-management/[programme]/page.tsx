import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentSeoPage, departmentSeoMetadata } from "@/components/department-seo/DepartmentSeoPage";
import { departmentStaticParams } from "@/components/DepartmentProgrammePage";
import { departmentSeoByRoute } from "@/lib/department-seo/catalog";

const department = "hotel-management";
type Props = { params: Promise<{ programme: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return departmentStaticParams(department);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { programme } = await params;
  const entry = departmentSeoByRoute.get(`/${department}/${programme}`);
  return entry ? departmentSeoMetadata(entry) : {};
}

export default async function Page({ params }: Props) {
  const { programme } = await params;
  const entry = departmentSeoByRoute.get(`/${department}/${programme}`);
  if (!entry) notFound();
  return <DepartmentSeoPage entry={entry} />;
}

import { JsonLd } from "@/components/about/JsonLd";
import { PageMain } from "@/components/PageMain";
import { pageMeta } from "@/lib/meta";
import type { DepartmentSeoEntry } from "@/lib/department-seo/catalog";
import { localizeHtmlForCoimbatore } from "@/lib/department-seo/coimbatore";
import { departmentSeoTsxModules } from "@/lib/department-seo/tsx";
import { DepartmentSeoBody } from "./DepartmentSeoBody";
import "@/app/styles/pages/home.css";
import "@/app/styles/pages/landing.css";
import "@/app/styles/pages/bsc-aviation.css";

export function departmentSeoMetadata(entry: DepartmentSeoEntry) {
  return {
    ...pageMeta(entry.title, entry.description, entry.seoPath || entry.route),
    robots: { index: true, follow: true },
  };
}

export function DepartmentSeoPage({ entry }: { entry: DepartmentSeoEntry }) {
  const mod = departmentSeoTsxModules[entry.file];
  const rawHtml = mod?.html ?? "";
  const html = entry.location === "coimbatore" ? localizeHtmlForCoimbatore(rawHtml, entry) : rawHtml;
  const css = mod?.css ?? "";
  return (
    <PageMain css="home" bodyClass={entry.bodyClass}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <DepartmentSeoBody html={html} />
      {entry.jsonLd ? <JsonLd data={entry.jsonLd} /> : null}
    </PageMain>
  );
}

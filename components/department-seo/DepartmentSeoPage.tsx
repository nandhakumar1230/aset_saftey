import fs from "fs";
import path from "path";
import { JsonLd } from "@/components/about/JsonLd";
import { PageMain } from "@/components/PageMain";
import { pageMeta } from "@/lib/meta";
import type { DepartmentSeoEntry } from "@/lib/department-seo/catalog";
import { localizeHtmlForCoimbatore } from "@/lib/department-seo/coimbatore";
import { DepartmentSeoBody } from "./DepartmentSeoBody";
import "@/app/styles/pages/home.css";
import "@/app/styles/pages/landing.css";
import "@/app/styles/pages/bsc-aviation.css";

export function departmentSeoMetadata(entry: DepartmentSeoEntry) {
  return pageMeta(entry.title, entry.description, entry.seoPath || entry.route);
}

export function DepartmentSeoPage({ entry }: { entry: DepartmentSeoEntry }) {
  const dir = path.join(process.cwd(), "lib/department-seo/pages");
  const rawHtml = fs.readFileSync(path.join(dir, entry.file), "utf8");
  const html = entry.location === "coimbatore" ? localizeHtmlForCoimbatore(rawHtml, entry) : rawHtml;
  const css = fs.readFileSync(path.join(dir, entry.file.replace(/\.html$/, ".css")), "utf8");
  return (
    <PageMain css="home" bodyClass={entry.bodyClass}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <DepartmentSeoBody html={html} />
      {entry.jsonLd ? <JsonLd data={entry.jsonLd} /> : null}
    </PageMain>
  );
}

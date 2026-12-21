import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import Article1Page, { generateMetadata as article1GenerateMetadata } from "../article-1/page";
import { ArticleReveal } from "../article-2/ArticleReveal";
import { article5Html } from "./content";

export function generateMetadata(): Metadata {
  const base = article1GenerateMetadata();
  return {
    ...base,
    ...pageMeta(
      "Aviation Courses After 12th: Complete Guide to Courses, Eligibility and Career Opportunities | ASET College",
      "Explore aviation courses after 12th including BBA Aviation, B.Sc. Aviation, Commercial Pilot Training, AME, Airport Management, Cabin Crew, eligibility, and career options.",
      "/articles/article-5",
    ),
  };
}

const article5Css = `
  /* Article 5 styles matching Article 2 design system */
  .article-1-page .a5-layout .bsc-hero {
    min-height: 0;
    padding: 28px 32px 36px;
  }
  .article-1-page .a5-layout .bsc-hero__grid {
    display: grid !important;
    grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.18fr) !important;
    column-gap: 32px;
    align-items: center !important;
    width: 100% !important;
    max-width: none !important;
    box-sizing: border-box;
  }
  .article-1-page .a5-layout .bsc-hero__copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }
  .article-1-page .a5-layout .article-1-image-space {
    width: 100%;
    height: clamp(480px, 39vw, 560px);
    min-height: 0;
    align-self: center !important;
    justify-self: stretch !important;
    margin: 0 !important;
    transform: translateY(32px);
    box-sizing: border-box;
    overflow: hidden;
    border-radius: 22px;
    background: #fff;
    border: 1px solid #eadfdf;
    box-shadow: 0 18px 45px rgba(90, 20, 25, 0.07);
  }
  .article-1-page .a5-layout .article-1-image-space img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    object-position: center;
  }
  .article-1-page .a5-layout #programme-title {
    margin: 0;
    width: 100%;
    max-width: 100%;
    font: 700 clamp(28px, 2.8vw, 40px)/1.08 var(--f-cond);
    letter-spacing: -0.02em;
    text-transform: uppercase;
    text-align: left;
    color: #181818;
  }
  .article-1-page .a5-layout #programme-title .article-1-title-dark,
  .article-1-page .a5-layout #programme-title .article-1-title-red {
    display: block;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    text-align: left;
    white-space: normal;
    overflow-wrap: break-word;
    margin-top: 0;
  }
  .article-1-page .a5-layout #programme-title .article-1-title-dark {
    color: #181818;
  }
  .article-1-page .a5-layout #programme-title .article-1-title-red {
    color: #bd2d20;
  }
  @media (max-width: 700px) {
    .article-1-page .a5-layout #programme-title {
      font-size: clamp(26px, 6.8vw, 36px);
      line-height: 1.1;
    }
  }
  .article-1-page .a5-layout .a2-hero-intro {
    margin-top: 18px;
    max-width: 100%;
  }
  .article-1-page .a5-layout .a2-hero-intro-h2 {
    margin: 0 0 12px !important;
    color: #181818;
    font-family: var(--f-display);
    font-size: clamp(20px, 1.9vw, 24px);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.015em;
    text-align: left;
  }
  .article-1-page .a5-layout .a2-hero-intro > p {
    margin: 0 0 12px;
    color: #3b3838;
    font-size: 16.5px;
    line-height: 1.7;
    text-align: justify;
    text-justify: inter-word;
  }
  .article-1-page .a5-layout .a2-hero-intro > p:last-child {
    margin-bottom: 0;
  }
  .article-1-page .a5-layout .article-1-section-card,
  .article-1-page .a5-layout .article-1-section-card .hr-prose {
    width: 100%;
    max-width: none;
  }
  .article-1-page .a5-layout .hr-prose > p,
  .article-1-page .a5-layout .a2-career-block > p,
  .article-1-page .a5-layout .a2-edu-body p {
    font-size: 16.5px;
    line-height: 1.72;
    margin: 0 0 14px;
    text-align: justify;
    text-justify: inter-word;
  }
  .article-1-page .a5-layout .a2-edu-body p:last-child {
    margin-bottom: 0;
  }
  .article-1-page .a5-layout .hr-prose h2.a2-career-h2 {
    margin: 0 0 18px !important;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0e6e5;
  }
  .article-1-page .a5-layout .a2-career-block {
    margin-top: 22px;
  }
  .article-1-page .a5-layout .a2-career-block > h3 {
    margin: 0 0 12px;
    color: #181818;
    font-family: var(--f-display);
    font-size: 20px;
    font-weight: 700;
    line-height: 1.3;
  }
  .article-1-page .a5-layout .a2-table-wrap {
    width: 100%;
    overflow-x: auto;
    margin: 8px 0 28px;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }
  .article-1-page .a5-layout .a2-table-wrap .hr-table {
    width: 100%;
    margin: 0;
    border-collapse: collapse;
    table-layout: auto;
    font-size: 16px;
  }
  .article-1-page .a5-layout .a2-table-wrap .hr-table th,
  .article-1-page .a5-layout .a2-table-wrap .hr-table td {
    border: 1px solid #eadfdf;
    padding: 12px 14px;
    font-size: 16px;
    line-height: 1.5;
    text-align: left;
    vertical-align: top;
  }
  .article-1-page .a5-layout .a2-table-wrap .hr-table th {
    background: #b51e20;
    color: #fff;
    font-weight: 600;
  }
  .article-1-page .a5-layout .a2-table-wrap .hr-table td {
    background: #fff;
    color: #3b3838;
  }
  .article-1-page .a5-layout .a2-table-wrap .hr-table tr:nth-child(even) td {
    background: #faf6f3;
  }
  .article-1-page .a5-layout .a2-cat-pill {
    display: inline;
    padding: 0;
    border-radius: 0;
    background: transparent;
    color: inherit;
    font: inherit;
  }
  .article-1-page .a5-layout .a2-point-grid,
  .article-1-page .a5-layout .a2-skill-grid,
  .article-1-page .a5-layout .a2-role-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 12px 0 18px;
  }
  .article-1-page .a5-layout .a2-point-card {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 76px;
    padding: 14px 16px;
    border: 1px solid rgba(28, 28, 28, 0.08);
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.4);
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  }
  .article-1-page .a5-layout .a2-point-card:hover {
    transform: translateY(-3px);
    border-color: rgba(215, 25, 32, 0.45);
    box-shadow: 0 14px 28px -20px rgba(181, 30, 32, 0.35);
  }
  .article-1-page .a5-layout .a2-point-num {
    flex: none;
    color: #d71920;
    font-family: var(--f-cond);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    min-width: 24px;
  }
  .article-1-page .a5-layout .hr-prose .a2-point-card p {
    margin: 0;
    color: #3b3838;
    font-family: var(--f-display);
    font-size: 15px;
    font-weight: 500;
    line-height: 1.4;
    text-align: left;
  }
  .article-1-page .a5-layout .a2-skill-card {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 76px;
    padding: 14px 16px;
    border: 1px solid rgba(28, 28, 28, 0.08);
    border-radius: 16px;
    background: #fffafa;
    box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.4);
    transition: transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
  }
  .article-1-page .a5-layout .a2-skill-card:hover {
    transform: translateY(-2px);
    border-color: #e9c5c7;
    background: #fff;
  }
  .article-1-page .a5-layout .a2-skill-icon {
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #fcebec;
    color: #a51e25;
    display: grid;
    place-items: center;
  }
  .article-1-page .a5-layout .a2-skill-icon svg {
    width: 17px;
    height: 17px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-1-page .a5-layout .hr-prose .a2-skill-card p {
    margin: 0;
    color: #202020;
    font-family: var(--f-display);
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    text-align: left;
  }
  .article-1-page .a5-layout .a2-role-card {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 76px;
    padding: 14px 16px;
    border: 1px solid rgba(28, 28, 28, 0.08);
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.4);
    transition: transform 0.2s ease, border-color 0.2s ease;
  }
  .article-1-page .a5-layout .a2-role-card:hover {
    transform: translateY(-2px);
    border-color: rgba(215, 25, 32, 0.45);
  }
  .article-1-page .a5-layout .a2-role-step {
    flex: none;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: #fcebec;
    color: #b51e20;
    font-family: var(--f-cond);
    font-size: 16px;
    font-weight: 700;
    display: grid;
    place-items: center;
    line-height: 1;
  }
  .article-1-page .a5-layout .hr-prose .a2-role-card p {
    margin: 0;
    color: #202020;
    font-family: var(--f-display);
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    text-align: left;
  }
  .article-1-page .a5-layout .a2-edu-card {
    margin: 22px 0;
    padding: 22px 24px;
    border: 1px solid #f0e2e1;
    border-left: 4px solid #b51e20;
    border-radius: 16px;
    background: #faf6f3;
  }
  .article-1-page .a5-layout .a2-edu-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }
  .article-1-page .a5-layout .a2-edu-icon {
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #fff;
    color: #b51e20;
    display: grid;
    place-items: center;
    box-shadow: 0 4px 12px rgba(90, 20, 25, 0.08);
  }
  .article-1-page .a5-layout .a2-edu-icon svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-1-page .a5-layout .a2-edu-head h3 {
    margin: 0 !important;
    color: #181818;
    font-size: 19px;
    font-weight: 700;
  }
  .article-1-page .a5-layout .hr-prose ul.a2-simple-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 6px 0 14px;
    padding: 0;
    list-style: none;
    counter-reset: none;
  }
  .article-1-page .a5-layout .hr-prose ul.a2-simple-list > li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-height: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    color: #3b3838;
    font-family: var(--f-display);
    font-size: 16px;
    font-weight: 400;
    line-height: 1.65;
    text-align: justify;
    text-justify: inter-word;
    transform: none;
  }
  .article-1-page .a5-layout .hr-prose ul.a2-simple-list > li:hover {
    transform: none;
    border-color: transparent;
    box-shadow: none;
  }
  .article-1-page .a5-layout .hr-prose ul.a2-simple-list > li::before {
    content: "";
    flex: none;
    width: 6px;
    height: 6px;
    margin-top: 10px;
    border-radius: 50%;
    background: #b51e20;
    align-self: flex-start;
  }
  .article-1-page .a5-layout .a2-icon-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: 1fr;
    align-items: stretch;
    gap: 22px;
    margin: 20px 0 18px;
  }
  .article-1-page .a5-layout .a2-icon-card {
    min-width: 0;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 26px;
    border: 1px solid #eeeeee;
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.035);
    transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
  }
  .article-1-page .a5-layout .a2-icon-card:hover {
    transform: translateY(-5px);
    border-color: #e9c5c7;
    box-shadow: 0 12px 28px rgba(90, 20, 25, 0.09);
  }
  .article-1-page .a5-layout .a2-icon-badge {
    width: 52px;
    height: 52px;
    display: grid;
    place-items: center;
    flex: none;
    margin-bottom: 18px;
    border-radius: 50%;
    background: #fcebec;
    color: #a51e25;
    transition: background-color 0.3s ease;
  }
  .article-1-page .a5-layout .a2-icon-card:hover .a2-icon-badge {
    background: #f8d8da;
  }
  .article-1-page .a5-layout .a2-icon-badge svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-1-page .a5-layout .a2-icon-card h3 {
    margin: 0 0 12px !important;
    color: #202020;
    font-family: var(--f-display);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.35;
    text-align: left;
  }
  .article-1-page .a5-layout .hr-prose .a2-icon-card p {
    margin: 0;
    color: #666666;
    font-size: 15px;
    line-height: 1.7;
    text-align: left;
  }
  .article-1-page .a5-layout .a2-big-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: 1fr;
    align-items: stretch;
    gap: 22px;
    margin: 20px 0 18px;
  }
  .article-1-page .a5-layout .a2-big-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    padding: 26px;
    border: 0;
    border-radius: 16px;
    background: linear-gradient(165deg, #a11f24 0%, #6d1216 100%);
    box-shadow: 0 14px 30px rgba(90, 12, 16, 0.24);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }
  .article-1-page .a5-layout .a2-big-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 18px 36px rgba(90, 12, 16, 0.34);
  }
  .article-1-page .a5-layout .a2-big-icon {
    flex: none;
    width: 52px;
    height: 52px;
    margin-bottom: 18px;
    border-radius: 50%;
    background: #fff;
    color: #a51e25;
    display: grid;
    place-items: center;
  }
  .article-1-page .a5-layout .a2-big-num {
    font-family: var(--f-cond);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.01em;
  }
  .article-1-page .a5-layout .a2-big-card h3 {
    margin: 0 0 12px !important;
    color: #fff !important;
    font-family: var(--f-display);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.35;
    text-align: left;
  }
  .article-1-page .a5-layout .hr-prose .a2-big-card p {
    margin: 0;
    color: rgba(255, 255, 255, 0.92) !important;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.7;
    text-align: left;
  }
  @media (max-width: 1180px) {
    .article-1-page .a5-layout .bsc-hero__grid {
      grid-template-columns: minmax(0, 1fr) !important;
      row-gap: 22px;
    }
    .article-1-page .a5-layout .article-1-image-space {
      height: auto !important;
      min-height: 0 !important;
      transform: none !important;
    }
    .article-1-page .a5-layout .article-1-image-space img {
      height: auto !important;
      object-fit: contain !important;
    }
  }
  @media (max-width: 720px) {
    .article-1-page .a5-layout #programme-title {
      font-size: clamp(24px, 6.8vw, 34px);
      line-height: 1.1;
    }
    .article-1-page .a5-layout .a2-point-grid,
    .article-1-page .a5-layout .a2-skill-grid,
    .article-1-page .a5-layout .a2-role-grid,
    .article-1-page .a5-layout .a2-icon-grid,
    .article-1-page .a5-layout .a2-big-grid {
      grid-template-columns: 1fr;
      grid-auto-rows: auto;
      gap: 14px;
    }
    .article-1-page .a5-layout .a2-point-card,
    .article-1-page .a5-layout .a2-skill-card,
    .article-1-page .a5-layout .a2-role-card {
      min-height: 0;
      padding: 12px 14px;
    }
    .article-1-page .a5-layout .a2-icon-card,
    .article-1-page .a5-layout .a2-big-card {
      min-height: 0;
      padding: 18px;
    }
  }
`;

export default function Article5Page() {
  return (
    <>
      <Article1Page articleNumber={5} articleHtml={article5Html} />
      <ArticleReveal scope=".a5-layout" />
      <style dangerouslySetInnerHTML={{ __html: article5Css }} />
    </>
  );
}

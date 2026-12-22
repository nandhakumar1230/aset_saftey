import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import Article1Page, { generateMetadata as article1GenerateMetadata } from "../article-1/page";
import { ArticleReveal } from "../article-2/ArticleReveal";
import { SiteVisitSlider } from "./SiteVisitSlider";
import { article7Html } from "./content";

export function generateMetadata(): Metadata {
  const base = article1GenerateMetadata();
  return {
    ...base,
    ...pageMeta(
      "Industrial Safety Site Visit Report | Global Infocity, Chennai | ASET College",
      "Industrial safety site visit report at Global Infocity, Perungudi, Chennai covering electrical safety, LOTO procedures, rescue hooks, fire protection systems, and sewage transportation.",
      "/articles/article-7",
    ),
  };
}

const article7Css = `
  /* Article 7 styles matching Article 2 design system */
  .article-1-page .a7-layout .bsc-hero {
    min-height: 0;
    padding: 28px 32px 36px;
  }
  .article-1-page .a7-layout .bsc-hero__grid {
    display: grid !important;
    grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.18fr) !important;
    column-gap: 32px;
    align-items: center !important;
    width: 100% !important;
    max-width: none !important;
    box-sizing: border-box;
  }
  .article-1-page .a7-layout .bsc-hero__copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }
  .article-1-page .a7-layout .article-1-image-space {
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
  .article-1-page .a7-layout .article-1-image-space img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    object-position: center;
  }
  .article-1-page .a7-layout #programme-title {
    margin: 0;
    width: 100%;
    max-width: 100%;
    font: 700 clamp(28px, 2.8vw, 40px)/1.08 var(--f-cond);
    letter-spacing: -0.02em;
    text-transform: uppercase;
    text-align: left;
    color: #181818;
  }
  .article-1-page .a7-layout #programme-title .article-1-title-dark,
  .article-1-page .a7-layout #programme-title .article-1-title-red {
    display: block;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    text-align: left;
    white-space: normal;
    overflow-wrap: break-word;
    margin-top: 0;
  }
  .article-1-page .a7-layout #programme-title .article-1-title-dark {
    color: #181818;
  }
  .article-1-page .a7-layout #programme-title .article-1-title-red {
    color: #bd2d20;
  }
  .article-1-page .a7-layout .a7-meta-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 6px;
    margin: 0 0 18px;
    padding: 14px 16px;
    border: 1px solid #eadfdf;
    border-left: 4px solid #b51e20;
    border-radius: 14px;
    background: #faf6f3;
  }
  .article-1-page .a7-layout .a7-meta-item {
    font-size: 15px;
    line-height: 1.5;
    color: #3b3838;
    text-align: left;
  }
  .article-1-page .a7-layout .a7-meta-label {
    font-weight: 700;
    color: #181818;
  }
  .article-1-page .a7-layout .a2-hero-intro {
    margin-top: 18px;
    max-width: 100%;
  }
  .article-1-page .a7-layout .a2-hero-intro-h2 {
    margin: 0 0 12px !important;
    color: #181818;
    font-family: var(--f-display);
    font-size: clamp(20px, 1.9vw, 24px);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.015em;
    text-align: left;
  }
  .article-1-page .a7-layout .a2-hero-intro > p {
    margin: 0 0 12px;
    color: #3b3838;
    font-size: 16.5px;
    line-height: 1.7;
    text-align: justify;
  }
  .article-1-page .a7-layout p,
  .article-1-page .a7-layout li {
    text-justify: auto !important;
    -webkit-hyphens: auto;
    hyphens: auto;
    word-spacing: normal;
  }
  .article-1-page .a7-layout .a2-hero-intro > p:last-child {
    margin-bottom: 0;
  }
  .article-1-page .a7-layout .article-1-section-card,
  .article-1-page .a7-layout .article-1-section-card .hr-prose {
    width: 100%;
    max-width: none;
  }
  .article-1-page .a7-layout .hr-prose > p,
  .article-1-page .a7-layout .a2-career-block > p,
  .article-1-page .a7-layout .a2-edu-body p,
  .article-1-page .a7-layout .a2-conclusion-body p {
    font-size: 16.5px;
    line-height: 1.72;
    margin: 0 0 14px;
    text-align: justify;
    text-justify: inter-word;
  }
  .article-1-page .a7-layout .a2-edu-body p:last-child,
  .article-1-page .a7-layout .a2-conclusion-body p:last-child {
    margin-bottom: 0;
  }
  .article-1-page .a7-layout .hr-prose h2.a2-career-h2 {
    margin: 0 0 18px !important;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0e6e5;
  }
  .article-1-page .a7-layout .a2-career-block {
    margin-top: 22px;
  }
  .article-1-page .a7-layout .a2-career-block > h3 {
    margin: 0 0 12px;
    color: #181818;
    font-family: var(--f-display);
    font-size: 20px;
    font-weight: 700;
    line-height: 1.3;
  }
  .article-1-page .a7-layout .a2-point-grid,
  .article-1-page .a7-layout .a2-skill-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 12px 0 18px;
  }
  .article-1-page .a7-layout .a2-point-card {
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
  .article-1-page .a7-layout .a2-point-card:hover {
    transform: translateY(-3px);
    border-color: rgba(215, 25, 32, 0.45);
    box-shadow: 0 14px 28px -20px rgba(181, 30, 32, 0.35);
  }
  .article-1-page .a7-layout .a2-point-num {
    flex: none;
    color: #d71920;
    font-family: var(--f-cond);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    min-width: 24px;
  }
  .article-1-page .a7-layout .hr-prose .a2-point-card p {
    margin: 0;
    color: #3b3838;
    font-family: var(--f-display);
    font-size: 15px;
    font-weight: 400;
    line-height: 1.4;
    text-align: left;
  }
  .article-1-page .a7-layout .a7-box-lead {
    font-weight: 700;
    color: #181818;
  }
  .article-1-page .a7-layout .a2-skill-card {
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
  .article-1-page .a7-layout .a2-skill-card:hover {
    transform: translateY(-2px);
    border-color: #e9c5c7;
    background: #fff;
  }
  .article-1-page .a7-layout .a2-skill-icon {
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #fcebec;
    color: #a51e25;
    display: grid;
    place-items: center;
  }
  .article-1-page .a7-layout .a2-skill-icon svg {
    width: 17px;
    height: 17px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-1-page .a7-layout .hr-prose .a2-skill-card p {
    margin: 0;
    color: #202020;
    font-family: var(--f-display);
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    text-align: left;
  }
  .article-1-page .a7-layout .a2-edu-card {
    margin: 22px 0 0;
    padding: 20px 24px;
    border: 1px solid #f0e2e1;
    border-left: 4px solid #b51e20;
    border-radius: 16px;
    background: #fff;
  }
  .article-1-page .a7-layout .a2-edu-body p {
    margin: 0 0 6px;
    text-align: left;
  }
  .article-1-page .a7-layout .a2-edu-body p:last-child {
    margin-bottom: 0;
  }
  .article-1-page .a7-layout .a2-icon-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: 1fr;
    align-items: stretch;
    gap: 22px;
    margin: 20px 0 18px;
  }
  .article-1-page .a7-layout .a2-icon-card {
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
  .article-1-page .a7-layout .a2-icon-card:hover {
    transform: translateY(-5px);
    border-color: #e9c5c7;
    box-shadow: 0 12px 28px rgba(90, 20, 25, 0.09);
  }
  .article-1-page .a7-layout .a2-icon-badge {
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
  .article-1-page .a7-layout .a2-icon-card:hover .a2-icon-badge {
    background: #f8d8da;
  }
  .article-1-page .a7-layout .a2-icon-badge svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-1-page .a7-layout .a2-icon-card h3 {
    margin: 0 0 12px !important;
    color: #202020;
    font-family: var(--f-display);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.35;
    text-align: left;
  }
  .article-1-page .a7-layout .hr-prose .a2-icon-card p {
    margin: 0;
    color: #666666;
    font-size: 15px;
    line-height: 1.7;
    text-align: left;
  }
  .article-1-page .a7-layout .a2-big-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: auto;
    align-items: stretch;
    gap: 18px;
    margin: 20px 0 18px;
  }
  .article-1-page .a7-layout .a2-big-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    padding: 22px 24px;
    border: 0;
    border-radius: 16px;
    background: linear-gradient(165deg, #a11f24 0%, #6d1216 100%);
    box-shadow: 0 14px 30px rgba(90, 12, 16, 0.24);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }
  .article-1-page .a7-layout .a2-big-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 18px 36px rgba(90, 12, 16, 0.34);
  }
  .article-1-page .a7-layout .a2-big-icon {
    flex: none;
    width: 44px;
    height: 44px;
    margin-bottom: 14px;
    border-radius: 50%;
    background: #fff;
    color: #a51e25;
    display: grid;
    place-items: center;
  }
  .article-1-page .a7-layout .a2-big-num {
    font-family: var(--f-cond);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.01em;
  }
  .article-1-page .a7-layout .a2-big-card h3 {
    margin: 0 0 12px !important;
    color: #fff !important;
    font-family: var(--f-display);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.35;
    text-align: left;
  }
  .article-1-page .a7-layout .hr-prose .a2-big-card p {
    margin: 0;
    color: rgba(255, 255, 255, 0.92) !important;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.7;
    text-align: left;
  }
  .article-1-page .a7-layout .a7-slider {
    margin: 20px 0 4px;
  }
  .article-1-page .a7-layout .a7-slider__viewport {
    position: relative;
    overflow: hidden;
  }
  .article-1-page .a7-layout .a7-slider__track {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    scroll-behavior: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    padding: 4px 2px 10px;
  }
  .article-1-page .a7-layout .a7-slider__track::-webkit-scrollbar {
    display: none;
  }
  .article-1-page .a7-layout .a7-slider__slide {
    flex: 0 0 calc((100% - 32px) / 3);
    aspect-ratio: 4 / 3;
    margin: 0;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid #eadfdf;
    background: #f6f4f2;
    box-shadow: 0 10px 22px rgba(24, 24, 24, 0.07);
    transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease;
  }
  .article-1-page .a7-layout .a7-slider__slide:hover {
    transform: translateY(-4px);
    border-color: #d9b6b8;
    box-shadow: 0 18px 36px rgba(90, 20, 25, 0.14);
  }
  .article-1-page .a7-layout .a7-slider__slide img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .article-1-page .a7-layout .a7-slider__slide:hover img {
    transform: scale(1.03);
  }
  .article-1-page .a7-layout .a7-slider__controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 12px;
    margin: 0 0 14px;
  }
  .article-1-page .a7-layout .a7-slider__btn {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    border: 1px solid #eadfdf;
    background: #fff;
    color: #181818;
    display: grid;
    place-items: center;
    cursor: pointer;
    box-shadow: 0 6px 16px rgba(24, 24, 24, 0.07);
    transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
  }
  .article-1-page .a7-layout .a7-slider__btn:hover:not(:disabled) {
    background: #b51e20;
    border-color: #b51e20;
    color: #fff;
    transform: translateY(-1px);
    box-shadow: 0 10px 22px rgba(181, 30, 32, 0.24);
  }
  .article-1-page .a7-layout .a7-slider__btn:active:not(:disabled) {
    transform: scale(0.95);
  }
  .article-1-page .a7-layout .a7-slider__btn:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .article-1-page .a7-layout .a7-slider__btn svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  @media (max-width: 980px) {
    .article-1-page .a7-layout .a2-icon-card,
    .article-1-page .a7-layout .a2-big-card {
      padding: 22px;
    }
    .article-1-page .a7-layout .a7-slider__slide {
      flex: 0 0 calc((100% - 14px) / 2);
    }
  }
  @media (max-width: 720px) {
    .article-1-page .a7-layout .a7-slider {
      margin: 16px 0 4px;
    }
    .article-1-page .a7-layout .a7-slider__controls {
      margin: 0 0 10px;
    }
    .article-1-page .a7-layout .a7-slider__track {
      gap: 12px;
    }
    .article-1-page .a7-layout .a7-slider__slide {
      flex: 0 0 76%;
      border-radius: 12px;
    }
    .article-1-page .a7-layout .a7-slider__btn {
      width: 36px;
      height: 36px;
    }
  }
  .article-1-page .a7-layout .article-1-section-card:has(.a2-conclusion-h2) {
    background: linear-gradient(145deg, #fff6f5 0%, #faf6f3 100%);
    border-color: #eee2e1;
    border-bottom: 4px solid #b51e20;
  }
  .article-1-page .a7-layout .article-1-section-card:has(+ .article-1-section-card #transformer-and-electrical-safety) {
    margin-bottom: 0 !important;
    padding-bottom: 0 !important;
    border-bottom: 0 !important;
    border-bottom-left-radius: 0 !important;
    border-bottom-right-radius: 0 !important;
    box-shadow: none !important;
  }
  .article-1-page .a7-layout .article-1-section-card:has(+ .article-1-section-card #transformer-and-electrical-safety) > .bsc-wrap {
    padding-bottom: 14px !important;
  }
  .article-1-page .a7-layout .article-1-section-card:has(+ .article-1-section-card #transformer-and-electrical-safety) .hr-prose > p:last-child {
    margin-bottom: 0 !important;
  }
  .article-1-page .a7-layout .article-1-section-card:has(#transformer-and-electrical-safety) {
    padding-top: 0 !important;
    border-top: 0 !important;
    border-top-left-radius: 0 !important;
    border-top-right-radius: 0 !important;
    box-shadow: none !important;
  }
  .article-1-page .a7-layout .article-1-section-card:has(#transformer-and-electrical-safety) > .bsc-wrap {
    padding-top: 0 !important;
  }
  .article-1-page .a7-layout #transformer-and-electrical-safety {
    margin-top: 0 !important;
  }
  .article-1-page .a7-layout .article-1-section-card:has(+ .article-1-section-card #transformer-and-electrical-safety):hover,
  .article-1-page .a7-layout .article-1-section-card:has(#transformer-and-electrical-safety):hover {
    border-color: #e9e8e5;
    box-shadow: none !important;
  }
  @media (max-width: 1180px) {
    .article-1-page .a7-layout .bsc-hero__grid {
      grid-template-columns: minmax(0, 1fr) !important;
      row-gap: 22px;
    }
    .article-1-page .a7-layout .article-1-image-space {
      height: auto !important;
      min-height: 0 !important;
      transform: none !important;
    }
    .article-1-page .a7-layout .article-1-image-space img {
      height: auto !important;
      object-fit: contain !important;
    }
  }
  @media (max-width: 720px) {
    .article-1-page .a7-layout #programme-title {
      font-size: clamp(24px, 6.8vw, 34px);
      line-height: 1.1;
    }
    .article-1-page .a7-layout .a2-hero-intro {
      width: 100%;
      margin-top: 14px;
    }
    .article-1-page .a7-layout .a7-meta-grid {
      padding: 12px 14px;
      margin-bottom: 14px;
    }
    .article-1-page .a7-layout .a7-meta-item {
      font-size: 14px;
      line-height: 1.45;
    }
    .article-1-page .a7-layout .a2-point-grid,
    .article-1-page .a7-layout .a2-skill-grid,
    .article-1-page .a7-layout .a2-icon-grid,
    .article-1-page .a7-layout .a2-big-grid {
      grid-template-columns: 1fr;
      grid-auto-rows: auto;
      gap: 14px;
    }
    .article-1-page .a7-layout .a2-point-card,
    .article-1-page .a7-layout .a2-skill-card {
      min-height: 0;
      padding: 12px 14px;
    }
    .article-1-page .a7-layout .a2-icon-card,
    .article-1-page .a7-layout .a2-big-card {
      min-height: 0;
      padding: 18px;
    }
    .article-1-page .a7-layout .a2-edu-card {
      padding: 16px;
    }
  }
`;

export default function Article7Page() {
  return (
    <>
      <Article1Page articleNumber={7} articleHtml={article7Html} />
      <ArticleReveal scope=".a7-layout" />
      <SiteVisitSlider scope=".a7-layout" />
      <style dangerouslySetInnerHTML={{ __html: article7Css }} />
    </>
  );
}

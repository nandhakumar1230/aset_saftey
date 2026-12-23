import type { DepartmentSeoEntry } from "./catalog";

type CoimbatoreOverride = {
  seoPath: string;
  title?: string;
  description?: string;
  courseName?: string;
  file?: string;
  bodyClass?: string;
};

/**
 * Exact 32 Coimbatore SEO routes from public_html/sitemap.xml, keyed by the base route
 * in `departmentSeoPages` (28 Chennai programme pages + 4 Hotel Management pages).
 */
export const COIMBATORE_SEO_BY_ROUTE: Record<string, CoimbatoreOverride> = {
  "/aviation/bsc-aviation": {
    seoPath: "/bsc-aviation-training-coimbatore",
    title: "B.Sc Aviation in Coimbatore | B.Sc Aviation Degree in Coimbatore",
    description:
      "Pursue a three-year B.Sc. Aviation degree at ASET College in Coimbatore, covering airline operations, airport management, aircraft systems and aviation safety.",
    file: "aviation__bsc-aviation-coimbatore.html",
  },
  "/aviation/pilot-training": {
    seoPath: "/pilot-training-coimbatore",
    title: "Pilot Training in Coimbatore | Commercial Pilot Training in coimbatore | DGCA Pilot Training in Coimbatore",
    description:
      "Start your pilot career with ASET College through B.Sc. Aviation, CPL ground training, flight training guidance and expert pilot mentorship in Coimbatore.",
    file: "aviation__pilot-training-coimbatore.html",
  },
  "/aviation/dgca-ground-classes": {
    seoPath: "/dgca-ground-classes-coimbatore",
    title: "DGCA Classes in Coimbatore | RTR Training in Coimbatore | DGCA Exam Coaching in Coimbatore",
    description:
      "Start your pilot career with DGCA Ground Classes at ASET College in Coimbatore. Learn aviation theory, navigation, meteorology and RTR exam preparation.",
    file: "aviation__dgca-ground-classes-coimbatore.html",
  },
  "/aviation/bba-airline-airport-management": {
    seoPath: "/bba-airline-airport-management-coimbatore",
    title: "BBA Airline & Airport Management in Coimbatore | BBA Aviation Management in Coimbatore",
    description:
      "ASET College offers a three-year BBA programme in coimbatore, covering airline administration, airport services, cargo operations and aviation management.",
    file: "aviation__bba-airline-airport-management-coimbatore.html",
  },
  "/aviation/mba-airline-airport-management": {
    seoPath: "/mba-airline-airport-management-coimbatore",
    title: "MBA Airline & Airport Management in Coimbatore | MBA in Aviation Management in Coimbatore",
    description:
      "Build your career in aviation management with ASET College's MBA in Coimbatore, covering airline operations, airport administration and business management.",
    file: "aviation__mba-airline-airport-management-coimbatore.html",
  },

  "/logistics/bba-shipping-logistics": {
    seoPath: "/bba-shipping-logistics-coimbatore",
    title: "BBA Logistics and Shipping in Coimbatore | BBA Shipping Colleges in Coimbatore | BBA Logistics Colleges in Coimbatore",
    description:
      "Start your logistics career with BBA Shipping & Logistics at ASET Coimbatore. Develop skills in air cargo, warehousing, shipping and supply chain operations.",
    file: "logistics__bba-shipping-logistics-coimbatore.html",
  },
  "/logistics/mba-shipping-logistics": {
    seoPath: "/mba-shipping-logistics-coimbatore",
    title: "MBA Shipping Colleges in Coimbatore | MBA Logistics Colleges in Coimbatore",
    description:
      "Build knowledge in shipping and logistics with ASET Coimbatore's MBA programme, covering cargo operations, international trade and supply chain management.",
    file: "logistics__mba-shipping-logistics-coimbatore.html",
  },
  "/logistics/diploma-shipping-logistics": {
    seoPath: "/diploma-shipping-logistics-coimbatore",
    title: "Diploma in Logistics and Shipping in Coimbatore | Diploma Courses in Shipping and Logistics Coimbatore",
    description:
      "ASET Coimbatore offers a one-year Diploma in Shipping & Logistics after 10th, helping students learn about cargo handling, warehousing and freight forwarding.",
    file: "logistics__diploma-shipping-logistics-coimbatore.html",
  },

  "/fire-safety/bsc-fire-industrial-safety": {
    seoPath: "/bsc-fire-industrial-safety-management-coimbatore",
    title: "B.Sc. Fire & Industrial Safety Management in Coimbatore | BSc Fire and Safety Course in Coimbatore",
    description:
      "Study fire prevention, industrial safety, risk assessment & disaster management through ASET College's B.Sc. Fire & Industrial Safety Management in Coimbatore.",
    courseName: "B.Sc. Fire & Industrial Safety Management",
    file: "fire-safety__bsc-fire-industrial-safety-coimbatore.html",
  },
  "/fire-safety/bsc-fire-industrial-safety-lateral-entry": {
    seoPath: "/bsc-fire-industrial-safety-lateral-entry-coimbatore",
    title: "B.Sc Fire Safety Lateral Entry in Coimbatore | lateral entry in B.Sc fire & safety in Coimbatore",
    description:
      "Learn fire protection, hazard identification, disaster management and workplace safety through ASET Coimbatore's B.Sc Fire Safety Lateral Entry programme.",
    courseName: "B.Sc. Fire & Industrial Safety Management (Lateral Entry)",
    file: "fire-safety__bsc-fire-industrial-safety-lateral-entry-coimbatore.html",
  },
  "/fire-safety/msc-industrial-safety-hygiene": {
    seoPath: "/msc-industrial-safety-hygiene-coimbatore",
    title: "M.Sc. Industrial Safety & Hygiene in Coimbatore | M.Sc Industrial Safety Colleges in Coimbatore",
    description:
      "Prepare for HSE careers with ASET College's M.Sc. Industrial Safety & Hygiene programme, covering risk assessment and occupational hygiene in Coimbatore.",
    courseName: "M.Sc. Industrial Safety & Hygiene",
    file: "fire-safety__msc-industrial-safety-hygiene-coimbatore.html",
  },
  "/fire-safety/mba-environment-industrial-safety": {
    seoPath: "/mba-environment-industrial-safety-coimbatore",
    title: "MBA environment & industrial safety in Coimbatore | mba environment & industrial safety course in Coimbatore",
    description:
      "Build management knowledge in environmental management, industrial safety, risk assessment and workplace protection through ASET's MBA programme in Coimbatore.",
    courseName: "MBA Environment & Industrial Safety",
    file: "fire-safety__mba-environment-industrial-safety-coimbatore.html",
  },
  "/fire-safety/diploma-fire-industrial-safety": {
    seoPath: "/diploma-fire-industrial-safety-coimbatore",
    title: "Diploma in Fire & Industrial Safety in Coimbatore | Diploma Courses in Fire & industrial safety in Coimbatore",
    description:
      "ASET offers a 3-year Diploma in Fire & Industrial Safety in Coimbatore, covering fire prevention, hazard identification, risk management and emergency response.",
    courseName: "Diploma in Fire & Industrial Safety",
    file: "fire-safety__diploma-fire-industrial-safety-coimbatore.html",
  },
  "/fire-safety/pg-diploma-fire-industrial-safety": {
    seoPath: "/pg-diploma-fire-industrial-safety-coimbatore",
    title: "PG Diploma in Fire & Industrial Safety in Coimbatore | PG Diploma in Fire Safety in Coimbatore | PG Diploma in Industrial Safety in Coimbatore",
    description:
      "Build knowledge in fire and industrial safety with ASET's 1-year PG Diploma, covering fire prevention, machinery safety and risk assessment in Coimbatore.",
    courseName: "Postgraduate Diploma in Fire & Industrial Safety",
    file: "fire-safety__pg-diploma-fire-industrial-safety-coimbatore.html",
  },
  "/fire-safety/diploma-course-fire-industrial-safety": {
    seoPath: "/certificate-course-fire-industrial-safety-coimbatore",
    title: "Certificate Course in Fire & Industrial Safety in Coimbatore | Certificate Course in Fire Safety in Coimbatore",
    description:
      "Pursue ASET's Fire & Industrial Safety Certificate Course in Coimbatore, covering fire prevention, safety check, occupational health and emergency preparedness.",
    courseName: "Certificate Course in Fire & Industrial Safety",
    file: "fire-safety__diploma-course-fire-industrial-safety-coimbatore.html",
  },

  "/management/mba-human-resource-management": {
    seoPath: "/mba-human-resource-management-coimbatore",
    title: "MBA Human Resources Colleges in Coimbatore | MBA HR courses in Coimbatore",
    description:
      "Gain people-management skills with ASET's MBA in Human Resource Management, covering recruitment, employee engagement, training and performance management.",
    file: "management__mba-human-resource-management-coimbatore.html",
  },
  "/management/mba-marketing": {
    seoPath: "/mba-marketing-coimbatore",
    title: "MBA marketing course in Coimbatore | MBA marketing in Coimbatore",
    description:
      "Study an MBA in Marketing at ASET College Coimbatore, covering industrial marketing, market research, product positioning, B2B sales and business development.",
    file: "management__mba-marketing-coimbatore.html",
  },
  "/management/mba-systems": {
    seoPath: "/mba-systems-coimbatore",
    title: "MBA Systems in Coimbatore | MBA systems course in Coimbatore",
    description:
      "Pursue an MBA in Systems at ASET College Coimbatore, exploring ERP, business technology, information management and IT project coordination across industries.",
    file: "management__mba-systems-coimbatore.html",
  },
  "/management/mba-operations": {
    seoPath: "/mba-operations-coimbatore",
    title: "MBA Operations in Coimbatore | MBA operation courses in Coimbatore",
    description:
      "Build operations skills with ASET College Coimbatore's MBA in Operations, featuring production planning, supply chains, inventory and quality management.",
    file: "management__mba-operations-coimbatore.html",
  },
  "/management/mba-finance": {
    seoPath: "/mba-finance-coimbatore",
    title: "MBA Finance in Coimbatore | MBA finance course in Coimbatore",
    description:
      "ASET College Coimbatore's MBA in Finance covers financial management, investment decisions, corporate finance, business budgeting and working capital planning.",
    file: "management__mba-finance-coimbatore.html",
  },
  "/management/mba-business-analytics": {
    seoPath: "/mba-business-analytics-coimbatore",
    title: "MBA Business Analytics in Coimbatore | Postgraduate Business Analytics in Coimbatore",
    description:
      "Turn business data into better decisions with ASET College Coimbatore's MBA in Business Analytics, featuring live projects, internships and industry exposure.",
    file: "management__mba-business-analytics-coimbatore.html",
  },

  "/commerce/aset-trinity": {
    seoPath: "/bcom-ca-cma-coimbatore",
    title: "B.Com CA and CMA in Coimbatore | B.Com CA CMA course in Coimbatore",
    description:
      "ASET Trinity opens career pathways in accounting and finance with B.Com, CA and CMA preparation, covering taxation, auditing and cost management in Coimbatore.",
    file: "commerce__aset-trinity-coimbatore.html",
  },
  "/commerce/aset-vertex": {
    seoPath: "/bcom-ca-coimbatore",
    title: "B.Com CA in Coimbatore | B.Com CA colleges in Coimbatore",
    description:
      "Pursue ASET Vertex at ASET College Coimbatore, combining B.Com with CA preparation, faculty guidance and learning in accounting, auditing, taxation and finance.",
    file: "commerce__aset-vertex-coimbatore.html",
  },
  "/commerce/aset-catalyst": {
    seoPath: "/bcom-cma-coimbatore",
    title: "B.Com CMA course in Coimbatore | B.Com CMA Colleges in Coimbatore",
    description:
      "Build management accounting knowledge with ASET's B.Com with CMA, featuring ICMAI preparation, cost management and financial decision-making in Coimbatore.",
    file: "commerce__aset-catalyst-coimbatore.html",
  },
  "/commerce/cs-bcom": {
    seoPath: "/bcom-cs-coimbatore",
    title: "B.com CS in Coimbatore | B.com CS course in Coimbatore",
    description:
      "Start a Company Secretary career with ASET College, Coimbatore, through B.Com with CS, commerce studies, ICSI preparation, company law and corporate governance.",
    file: "commerce__cs-bcom-coimbatore.html",
  },
  "/commerce/acca-bcom": {
    seoPath: "/bcom-acca-coimbatore",
    title: "B.Com ACCA in Coimbatore | B.Com ACCA course in Coimbatore",
    description:
      "Gain finance knowledge with ASET College's three-year B.Com with ACCA programme in Coimbatore, covering accounting, auditing, taxation and financial management.",
    file: "commerce__acca-bcom-coimbatore.html",
  },
  "/commerce/aset-nexus": {
    seoPath: "/mba-ca-coimbatore",
    title: "MBA CA in Coimbatore | MBA CA course in Coimbatore",
    description:
      "Study management and finance with ASET Nexus, a two-year MBA + CA programme covering accounting, auditing, taxation and business strategy in Coimbatore.",
    file: "commerce__aset-nexus-coimbatore.html",
  },
  "/commerce/aset-vantage": {
    seoPath: "/mba-cma-coimbatore",
    title: "MBA CMA in Coimbatore | MBA CMA courses in Coimbatore",
    description:
      "Pursue a two-year MBA with CMA at ASET College, Coimbatore, and develop knowledge in business management, cost accounting, financial planning and budgeting.",
    file: "commerce__aset-vantage-coimbatore.html",
  },

  "/hotel-management/bsc-catering-hotel-administration": {
    seoPath: "/bsc-catering-hotel-administration-coimbatore",
    title: "Bsc. Catering & Hotel administration in Coimbatore | B.Sc. Hotel Management in Coimbatore | B.Sc. Catering Course in Coimbatore",
    description:
      "Gain practical catering skills at ASET College, Coimbatore, through a B.Sc. programme covering culinary arts, food production and hotel operations",
    courseName: "B.Sc. Catering & Hotel Administration",
    file: "hotel-management__bsc-catering-hotel-administration-coimbatore.html",
    bodyClass: "page-home bsc-aviation aviation-programme department-programme bsc-seo av-page",
  },
  "/hotel-management/bsc-catering-hotel-administration-lateral-entry": {
    seoPath: "/bsc-catering-hotel-administration-lateral-entry-coimbatore",
    title: "B.Sc. Hotel Management lateral entry in Coimbatore | Bsc. Catering course lateral entry in Coimbatore",
    description:
      "Build your career in hotel management with ASET College Coimbatore’s two-year B.Sc. lateral-entry programme, covering culinary arts and practical skills.",
    courseName: "B.Sc. Catering & Hotel Administration (Lateral Entry)",
    file: "hotel-management__bsc-catering-hotel-administration-lateral-entry-coimbatore.html",
    bodyClass: "page-home bsc-aviation aviation-programme department-programme bsc-seo av-page",
  },
  "/hotel-management/mba-hospitality-management": {
    seoPath: "/mba-hospitality-management-coimbatore",
    title: "MBA Hospitality Management in coimbatore | MBA Hospitality Management course in coimbatore",
    description:
      "Study hospitality management with ASET College, Coimbatore, through a two-year MBA programme covering hotel administration, leadership and service operations.",
    courseName: "MBA Hospitality Management",
    file: "hotel-management__mba-hospitality-management-coimbatore.html",
    bodyClass: "page-home bsc-aviation aviation-programme department-programme bsc-seo av-page",
  },
  "/hotel-management/professional-diploma-aviation-hospitality": {
    seoPath: "/professional-diploma-aviation-hospitality-management-coimbatore",
    title: "Diploma in Hospitality management in coimbatore | Hospitality management course in coimbatore",
    description:
      "Study aviation and hospitality management at ASET College, Coimbatore, through a six-month diploma in airport services, passenger handling and hotel operations.",
    courseName: "Professional Diploma in Aviation & Hospitality Management",
    file: "hotel-management__professional-diploma-aviation-hospitality-coimbatore.html",
    bodyClass: "page-home bsc-aviation aviation-programme department-programme bsc-seo av-page",
  },
};

const CHENNAI_TO_COIMBATORE_LINK: Record<string, string> = {
  "/bsc-aviation-training-chennai": "/bsc-aviation-training-coimbatore",
  "/pilot-training-chennai": "/pilot-training-coimbatore",
  "/dgca-ground-classes-chennai": "/dgca-ground-classes-coimbatore",
  "/bba-airline-airport-management-chennai": "/bba-airline-airport-management-coimbatore",
  "/mba-airline-airport-management-chennai": "/mba-airline-airport-management-coimbatore",
  "/bba-shipping-logistics-chennai": "/bba-shipping-logistics-coimbatore",
  "/mba-shipping-logistics-chennai": "/mba-shipping-logistics-coimbatore",
  "/diploma-shipping-logistics-chennai": "/diploma-shipping-logistics-coimbatore",
  "/bsc-fire-industrial-safety-management-chennai": "/bsc-fire-industrial-safety-management-coimbatore",
  "/bsc-fire-industrial-safety-lateral-entry-chennai": "/bsc-fire-industrial-safety-lateral-entry-coimbatore",
  "/msc-industrial-safety-hygiene-chennai": "/msc-industrial-safety-hygiene-coimbatore",
  "/mba-environment-industrial-safety-chennai": "/mba-environment-industrial-safety-coimbatore",
  "/diploma-fire-industrial-safety-chennai": "/diploma-fire-industrial-safety-coimbatore",
  "/pg-diploma-fire-industrial-safety-chennai": "/pg-diploma-fire-industrial-safety-coimbatore",
  "/certificate-course-fire-industrial-safety-chennai": "/certificate-course-fire-industrial-safety-coimbatore",
  "/mba-human-resource-management-chennai": "/mba-human-resource-management-coimbatore",
  "/mba-marketing-chennai": "/mba-marketing-coimbatore",
  "/mba-systems-chennai": "/mba-systems-coimbatore",
  "/mba-operations-chennai": "/mba-operations-coimbatore",
  "/mba-finance-chennai": "/mba-finance-coimbatore",
  "/mba-business-analytics-chennai": "/mba-business-analytics-coimbatore",
  "/bcom-ca-cma-chennai": "/bcom-ca-cma-coimbatore",
  "/bcom-ca-chennai": "/bcom-ca-coimbatore",
  "/bcom-cma-chennai": "/bcom-cma-coimbatore",
  "/bcom-cs-chennai": "/bcom-cs-coimbatore",
  "/bcom-acca-chennai": "/bcom-acca-coimbatore",
  "/mba-ca-chennai": "/mba-ca-coimbatore",
  "/mba-cma-chennai": "/mba-cma-coimbatore",
};

/** Replace Chennai references with Coimbatore while keeping dual-campus phrases intact. */
function localizeText(text: string): string {
  const placeholders: string[] = [];
  const protect = (pattern: RegExp, replacement: (match: string) => string) => {
    text = text.replace(pattern, (match) => {
      const token = `__ASET_KEEP_${placeholders.length}__`;
      placeholders.push(replacement(match));
      return token;
    });
  };

  protect(/\bChennai and Coimbatore\b/gi, () => "Coimbatore and Chennai");
  protect(/\bCoimbatore and Chennai\b/gi, () => "Coimbatore and Chennai");
  protect(/\bChennai\s*(?:&amp;|&)\s*Coimbatore\b/gi, () => "Coimbatore &amp; Chennai");
  protect(/\bCoimbatore\s*(?:&amp;|&)\s*Chennai\b/gi, () => "Coimbatore &amp; Chennai");
  protect(/\bChennai or Coimbatore\b/gi, () => "Coimbatore or Chennai");
  protect(/\bCoimbatore or Chennai\b/gi, () => "Coimbatore or Chennai");

  text = text.replace(/\bChennai\b/g, "Coimbatore").replace(/\bchennai\b/g, "coimbatore");

  return text.replace(/__ASET_KEEP_(\d+)__/g, (_, index) => placeholders[Number(index)] ?? "");
}

/** Build the 32 Coimbatore SEO catalog entries derived from the existing base pages. */
export function buildCoimbatoreSeoPages(basePages: DepartmentSeoEntry[]): DepartmentSeoEntry[] {
  const pages: DepartmentSeoEntry[] = [];
  for (const base of basePages) {
    const override = COIMBATORE_SEO_BY_ROUTE[base.route];
    if (!override) continue;

    const title = override.title ?? localizeText(base.title);
    const description = override.description ?? localizeText(base.description);
    const canonicalUrl = `https://asetsafety.ac.in${override.seoPath}`;

    const jsonLd: Record<string, unknown> | null = base.jsonLd
      ? {
          ...base.jsonLd,
          ...(override.courseName ? { name: override.courseName } : {}),
          description:
            typeof base.jsonLd.description === "string"
              ? override.description ?? localizeText(base.jsonLd.description)
              : description,
          url: canonicalUrl,
        }
      : null;

    pages.push({
      ...base,
      ...(override.file ? { file: override.file } : {}),
      ...(override.bodyClass ? { bodyClass: override.bodyClass } : {}),
      seoPath: override.seoPath,
      aliases: [override.seoPath],
      title,
      description,
      location: "coimbatore",
      jsonLd,
    });
  }
  return pages;
}

const HOTEL_MANAGEMENT_COIMBATORE_SIDEBAR =
  '<li class="dept-side__group"><button type="button" class="dept-side__dept dept-side__dept--btn" aria-expanded="false"><span>Hotel Management</span><svg class="dept-side__chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></svg></button><ul class="dept-side__sub"><li><a href="/bsc-catering-hotel-administration-coimbatore">B.Sc Catering &amp; Hotel Admin</a></li><li><a href="/bsc-catering-hotel-administration-lateral-entry-coimbatore">B.Sc Catering (Lateral Entry)</a></li><li><a href="/mba-hospitality-management-coimbatore">MBA Hospitality Management</a></li><li><a href="/professional-diploma-aviation-hospitality-management-coimbatore">PG Diploma Aviation &amp; Hospitality</a></li></ul></li>';

/** Localize a department SEO HTML body for its Coimbatore route. */
export function localizeHtmlForCoimbatore(html: string, entry: DepartmentSeoEntry): string {
  if (entry.file.endsWith("-coimbatore.html")) {
    return html.replace(
      /<li class="dept-side__group">\s*<a class="dept-side__dept" href="\/hotel-management"><span>Hotel Management<\/span><\/a>\s*<\/li>/g,
      HOTEL_MANAGEMENT_COIMBATORE_SIDEBAR,
    );
  }
  const placeholders: string[] = [];
  const stash = (value: string): string => {
    const token = `__ASET_BLOCK_${placeholders.length}__`;
    placeholders.push(value);
    return token;
  };

  // 1. Expand Hotel Management sidebar item with Coimbatore submenus and rewrite programme links.
  let out = html
    .replace(
      /<li class="dept-side__group">\s*<a class="dept-side__dept" href="\/hotel-management"><span>Hotel Management<\/span><\/a>\s*<\/li>/g,
      HOTEL_MANAGEMENT_COIMBATORE_SIDEBAR,
    )
    .replace(/href="([^"]+)"/g, (full, href: string) => {
      if (href in CHENNAI_TO_COIMBATORE_LINK) {
        return `href="${CHENNAI_TO_COIMBATORE_LINK[href]}"`;
      }
      if (href in COIMBATORE_SEO_BY_ROUTE) {
        return `href="${COIMBATORE_SEO_BY_ROUTE[href].seoPath}"`;
      }
      return full;
    });

  // 2. Preserve dual-campus blocks and dual-campus CTA lines so Chennai & Coimbatore never collide.
  out = out.replace(/<div class="lp-campuses">[\s\S]*?<\/div>/g, (block) => {
    if (/Chennai Campus/i.test(block) && /Coimbatore Campus/i.test(block)) {
      const addresses = block.match(/<address class="lp-campus">[\s\S]*?<\/address>/g);
      if (addresses && addresses.length === 2 && /Coimbatore Campus/i.test(addresses[1])) {
        return stash(`<div class="lp-campuses">${addresses[1]}${addresses[0]}</div>`);
      }
      return stash(block);
    }
    return block;
  });

  out = out.replace(/<p class="lp-cta__line">[\s\S]*?<\/p>/g, (line) => {
    if (/Chennai:/i.test(line) && /Coimbatore:/i.test(line)) {
      return stash(line);
    }
    return line;
  });

  // 3. Protect dual-campus copy and invert "Can I study this in Coimbatore?" FAQs.
  out = out.replace(/\bChennai and Coimbatore\b/gi, () => stash("Coimbatore and Chennai"));
  out = out.replace(/\bCoimbatore and Chennai\b/gi, () => stash("Coimbatore and Chennai"));
  out = out.replace(/\bChennai\s*(?:&amp;|&)\s*Coimbatore\b/gi, () => stash("Coimbatore &amp; Chennai"));
  out = out.replace(/\bCoimbatore\s*(?:&amp;|&)\s*Chennai\b/gi, () => stash("Coimbatore &amp; Chennai"));
  out = out.replace(/\bChennai or Coimbatore\b/gi, () => stash("Coimbatore or Chennai"));
  out = out.replace(/\bCoimbatore or Chennai\b/gi, () => stash("Coimbatore or Chennai"));
  out = out.replace(
    /the Chennai campus in Kuthambakkam and the Coimbatore campus in Saravanampatti/gi,
    () => stash("the Coimbatore campus in Saravanampatti and the Chennai campus in Kuthambakkam"),
  );
  out = out.replace(/Can I study this in Coimbatore\?/gi, () => stash("Can I study this in Chennai?"));
  out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, () => "");

  // 4. Localize campus address, locality, phone numbers and WhatsApp links to Coimbatore.
  out = out
    .replace(
      /(?:No[:.]?\s*28,\s*Irulapalayam,[\s\S]{0,40}?Kuthambakkam,[\s\S]{0,40}?Chennai\s*[–-]\s*600\s*124|28,\s*Irulapalayam,\s*Kuthambakkam,\s*Chennai\s*[–-]\s*600\s*124)/gi,
      "Varathaiyangar Palayam, Saravanampatti, Coimbatore – 641110",
    )
    .replace(/\bIrulapalayam,\s*Kuthambakkam,\s*Chennai\b/gi, "Saravanampatti, Coimbatore")
    .replace(/\bIrulapalayam,\s*Kuthambakkam\b/gi, "Varathaiyangar Palayam, Saravanampatti")
    .replace(/\bKuthambakkam\s+on\s+Bangalore\s+Highway\b/gi, "Saravanampatti")
    .replace(/\bKuthambakkam,\s*Chennai\b/gi, "Saravanampatti, Coimbatore")
    .replace(/\bKuthambakkam\b/gi, "Saravanampatti")
    .replace(/\bIrulapalayam\b/gi, "Varathaiyangar Palayam")
    .replace(/\b600\s*124\b/g, "641110")
    .replace(/tel:\+919159499973/g, "tel:+919159499975")
    .replace(/tel:\+919159499974/g, "tel:+919159499977")
    .replace(/tel:\+914426810078/g, "tel:+914227140772")
    .replace(/https:\/\/wa\.me\/919159499973/g, "https://wa.me/919159499975")
    .replace(/91594\s*99973/g, "91594 99975")
    .replace(/9159499973/g, "9159499975")
    .replace(/91594\s*99974/g, "91594 99977")
    .replace(/9159499974/g, "9159499977")
    .replace(/044\s*2681\s*0078/g, "0422 714 0772")
    .replace(/044\s*26810078/g, "0422 714 0772");

  // 5. Pre-select Coimbatore in the counselling form while keeping both campus options selectable.
  out = out.replace(
    /<select name="campus"([^>]*)>([\s\S]*?)<\/select>/,
    (_, attrs: string, options: string) => {
      const updatedOptions = options
        .replace(/<option([^>]*)value=""([^>]*)selected(?:="")?([^>]*)>/i, '<option$1value=""$2$3>')
        .replace(/<option>Coimbatore<\/option>/i, "<option selected>Coimbatore</option>");
      return stash(`<select name="campus"${attrs}>${updatedOptions}</select>`);
    },
  );

  // 6. Ensure Hotel Management H1 headings include "in Coimbatore" when no city span was present.
  if (entry.route.startsWith("/hotel-management/")) {
    out = out.replace(/<h1 id="programme-title">([\s\S]*?)<\/h1>/, (full, inner: string) => {
      if (/Coimbatore/i.test(inner)) return full;
      return `<h1 id="programme-title">${inner} <span>in Coimbatore</span></h1>`;
    });
  }

  // 7. Replace remaining Chennai mentions with Coimbatore.
  out = out.replace(/\bChennai\b/g, "Coimbatore").replace(/\bchennai\b/g, "coimbatore");

  // 8. Restore protected dual-campus blocks and form select.
  return out.replace(/__ASET_BLOCK_(\d+)__/g, (_, index) => placeholders[Number(index)] ?? "");
}

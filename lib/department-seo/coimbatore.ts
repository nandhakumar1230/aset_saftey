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
    title: "B.Sc. Aviation Training in Coimbatore | ASET College",
    description:
      "Explore B.Sc. Aviation in Coimbatore at ASET Safety, Saravanampatti. Learn about the three-year duration, PCM eligibility, subject areas, CPL comparison and admission process.",
    file: "aviation__bsc-aviation-coimbatore.html",
  },
  "/aviation/pilot-training": {
    seoPath: "/pilot-training-coimbatore",
    title: "Pilot Training in Coimbatore | 3 Years + CPL Programme at ASET",
    description:
      "Pursue the 3 Years + CPL Pilot Training programme in Coimbatore at ASET College, with DGCA theory preparation in Saravanampatti and practical flight training at ASET Flying School in Thoothukudi.",
    file: "aviation__pilot-training-coimbatore.html",
  },
  "/aviation/dgca-ground-classes": {
    seoPath: "/dgca-ground-classes-coimbatore",
    title: "DGCA Ground Classes for Students in Coimbatore | RTR & DGCA Exam Prep | ASET Safety",
    description:
      "Prepare for pilot examinations with ASET Safety's six-month DGCA Ground Classes, RTR Exam and DGCA Exam Preparation covering Air Navigation, Aviation Meteorology, Air Regulations and RTR.",
    file: "aviation__dgca-ground-classes-coimbatore.html",
  },
  "/aviation/bba-airline-airport-management": {
    seoPath: "/bba-airline-airport-management-coimbatore",
    title: "BBA Airline & Airport Management in Coimbatore | ASET College",
    description:
      "Explore the three-year BBA Airline & Airport Management programme in Coimbatore at ASET College, covering airport operations, airline management, staff coordination and cargo management.",
    file: "aviation__bba-airline-airport-management-coimbatore.html",
  },
  "/aviation/mba-airline-airport-management": {
    seoPath: "/mba-airline-airport-management-coimbatore",
    title: "MBA Airline & Airport Management in Coimbatore | ASET College",
    description:
      "Pursue a two-year MBA in Airline & Airport Management in Coimbatore at ASET College. Explore eligibility, airline and airport operations, career areas and admission details.",
    file: "aviation__mba-airline-airport-management-coimbatore.html",
  },

  "/logistics/bba-shipping-logistics": {
    seoPath: "/bba-shipping-logistics-coimbatore",
    title: "BBA Shipping & Logistics in Coimbatore | ASET College",
    description:
      "Explore the three-year BBA Shipping & Logistics programme at ASET College, Saravanampatti, Coimbatore covering shipping, warehousing, transportation and supply chain management.",
    file: "logistics__bba-shipping-logistics-coimbatore.html",
  },
  "/logistics/mba-shipping-logistics": {
    seoPath: "/mba-shipping-logistics-coimbatore",
    title: "MBA Shipping & Logistics in Coimbatore | ASET College",
    description:
      "Pursue a two-year MBA in Shipping & Logistics at ASET College, Coimbatore. Explore supply chain management, maritime logistics, warehousing, eligibility and admissions.",
    file: "logistics__mba-shipping-logistics-coimbatore.html",
  },
  "/logistics/diploma-shipping-logistics": {
    seoPath: "/diploma-shipping-logistics-coimbatore",
    title: "Diploma in Shipping & Logistics in Coimbatore | ASET College",
    description:
      "Explore ASET College's one-year Diploma in Shipping & Logistics after 10th (SSLC) in Coimbatore covering shipping, warehousing, inventory and supply chain fundamentals.",
    file: "logistics__diploma-shipping-logistics-coimbatore.html",
  },

  "/fire-safety/bsc-fire-industrial-safety": {
    seoPath: "/bsc-fire-industrial-safety-management-coimbatore",
    title: "B.Sc. Fire & Industrial Safety Management in Coimbatore | ASET College",
    description:
      "Study B.Sc. Fire & Industrial Safety Management at ASET College, Saravanampatti, Coimbatore. Explore the three-year undergraduate degree in fire prevention, workplace safety and risk management.",
    courseName: "B.Sc. Fire & Industrial Safety Management",
    file: "fire-safety__bsc-fire-industrial-safety-coimbatore.html",
  },
  "/fire-safety/bsc-fire-industrial-safety-lateral-entry": {
    seoPath: "/bsc-fire-industrial-safety-lateral-entry-coimbatore",
    title: "B.Sc. Fire & Industrial Safety Management Lateral Entry in Coimbatore | ASET College",
    description:
      "Explore the two-year B.Sc. Fire & Industrial Safety Management (Lateral Entry) programme at ASET College, Saravanampatti, Coimbatore for eligible diploma and degree holders.",
    courseName: "B.Sc. Fire & Industrial Safety Management (Lateral Entry)",
    file: "fire-safety__bsc-fire-industrial-safety-lateral-entry-coimbatore.html",
  },
  "/fire-safety/msc-industrial-safety-hygiene": {
    seoPath: "/msc-industrial-safety-hygiene-coimbatore",
    title: "M.Sc. Industrial Safety & Hygiene in Coimbatore | ASET College",
    description:
      "Explore the two-year M.Sc. Industrial Safety & Hygiene postgraduate programme at ASET College, Saravanampatti, Coimbatore for eligible B.E./B.Tech graduates.",
    courseName: "M.Sc. Industrial Safety & Hygiene",
    file: "fire-safety__msc-industrial-safety-hygiene-coimbatore.html",
  },
  "/fire-safety/mba-environment-industrial-safety": {
    seoPath: "/mba-environment-industrial-safety-coimbatore",
    title: "MBA Environment & Industrial Safety in Coimbatore | ASET College",
    description:
      "Explore the two-year MBA Environment & Industrial Safety programme at ASET College, Saravanampatti, Coimbatore, combining environmental management and workplace safety.",
    courseName: "MBA Environment & Industrial Safety",
    file: "fire-safety__mba-environment-industrial-safety-coimbatore.html",
  },
  "/fire-safety/diploma-fire-industrial-safety": {
    seoPath: "/diploma-fire-industrial-safety-coimbatore",
    title: "Diploma in Fire & Industrial Safety in Coimbatore | Fire & Safety Diploma After 10th",
    description:
      "Explore the three-year Diploma in Fire & Industrial Safety at ASET College, Saravanampatti, Coimbatore for 10th-pass students covering fire prevention, hazard awareness and workplace safety.",
    courseName: "Diploma in Fire & Industrial Safety",
    file: "fire-safety__diploma-fire-industrial-safety-coimbatore.html",
  },
  "/fire-safety/pg-diploma-fire-industrial-safety": {
    seoPath: "/pg-diploma-fire-industrial-safety-coimbatore",
    title: "Postgraduate Diploma in Fire & Industrial Safety in Coimbatore | ASET College",
    description:
      "Explore the one-year Postgraduate Diploma in Fire & Industrial Safety at ASET College, Saravanampatti, Coimbatore for eligible graduates covering industrial hazards, machinery safety and fire prevention.",
    courseName: "Postgraduate Diploma in Fire & Industrial Safety",
    file: "fire-safety__pg-diploma-fire-industrial-safety-coimbatore.html",
  },
  "/fire-safety/diploma-course-fire-industrial-safety": {
    seoPath: "/certificate-course-fire-industrial-safety-coimbatore",
    title: "Certificate Course in Fire & Industrial Safety in Coimbatore | ASET College",
    description:
      "Explore the one-year Certificate Course in Fire & Industrial Safety at ASET College, Saravanampatti, Coimbatore for SSLC and above covering fire prevention and workplace safety.",
    courseName: "Certificate Course in Fire & Industrial Safety",
    file: "fire-safety__diploma-course-fire-industrial-safety-coimbatore.html",
  },

  "/management/mba-human-resource-management": {
    seoPath: "/mba-human-resource-management-coimbatore",
    file: "management__mba-human-resource-management-coimbatore.html",
  },
  "/management/mba-marketing": {
    seoPath: "/mba-marketing-coimbatore",
    title: "MBA in Marketing in Coimbatore | ASET College",
    description:
      "Explore the 2-year MBA in Marketing in Coimbatore at ASET College. Understand industrial markets, B2B marketing, product positioning, channel management and business development.",
    file: "management__mba-marketing-coimbatore.html",
  },
  "/management/mba-systems": {
    seoPath: "/mba-systems-coimbatore",
    title: "MBA in Systems in Coimbatore | ASET College",
    description:
      "Explore the 2-year MBA in Systems in Coimbatore at ASET College. Understand industrial information systems, ERP, digital transformation and technology management.",
    file: "management__mba-systems-coimbatore.html",
  },
  "/management/mba-operations": {
    seoPath: "/mba-operations-coimbatore",
    title: "MBA in Operations in Coimbatore | ASET College",
    description:
      "Explore the 2-year MBA in Operations in Coimbatore at ASET College, Saravanampatti. Learn about industrial operations, production planning, supply chain, eligibility and admissions.",
    file: "management__mba-operations-coimbatore.html",
  },
  "/management/mba-finance": {
    seoPath: "/mba-finance-coimbatore",
    title: "MBA in Finance in Coimbatore | ASET College",
    description:
      "Explore the 2-year MBA in Finance in Coimbatore at ASET College, Saravanampatti. Learn about corporate finance, cost management, capital budgeting, working capital, eligibility and admissions.",
    file: "management__mba-finance-coimbatore.html",
  },
  "/management/mba-business-analytics": {
    seoPath: "/mba-business-analytics-coimbatore",
    title: "MBA in Business Analytics in Coimbatore | ASET College",
    description:
      "Explore the two-year MBA in Business Analytics in Coimbatore at ASET College, highlighting KPMG and SAS collaborations, practical projects, internships and live project exposure.",
    file: "management__mba-business-analytics-coimbatore.html",
  },

  "/commerce/aset-trinity": {
    seoPath: "/bcom-ca-cma-coimbatore",
    title: "ASET Trinity – B.Com with CA and CMA in Coimbatore | ASET College",
    description:
      "Explore ASET Trinity – B.Com + CA + CMA at ASET College, Saravanampatti, Coimbatore. Combine undergraduate commerce education with ICAI CA and ICMAI CMA preparation.",
    file: "commerce__aset-trinity-coimbatore.html",
  },
  "/commerce/aset-vertex": {
    seoPath: "/bcom-ca-coimbatore",
    title: "ASET Vertex – B.Com with CA in Coimbatore | ASET College",
    description:
      "Explore ASET Vertex – B.Com + CA at ASET College, Saravanampatti, Coimbatore. Combine a three-year B.Com degree with Chartered Accountancy (ICAI) preparation.",
    file: "commerce__aset-vertex-coimbatore.html",
  },
  "/commerce/aset-catalyst": {
    seoPath: "/bcom-cma-coimbatore",
    title: "ASET Catalyst – B.Com with CMA in Coimbatore | ASET College",
    description:
      "Explore ASET Catalyst – B.Com + CMA at ASET College, Saravanampatti, Coimbatore. Combine a three-year B.Com degree with Cost and Management Accountancy (ICMAI) preparation.",
    file: "commerce__aset-catalyst-coimbatore.html",
  },
  "/commerce/cs-bcom": {
    seoPath: "/bcom-cs-coimbatore",
    title: "B.Com with CS in Coimbatore | CS + B.Com at ASET College",
    description:
      "Explore CS + B.Com at ASET College, Saravanampatti, Coimbatore. Combine a three-year Bachelor of Commerce degree with Company Secretary (ICSI) preparation.",
    file: "commerce__cs-bcom-coimbatore.html",
  },
  "/commerce/acca-bcom": {
    seoPath: "/bcom-acca-coimbatore",
    title: "B.Com with ACCA in Coimbatore | ACCA + B.Com at ASET College",
    description:
      "Explore B.Com with ACCA at ASET College, Saravanampatti, Coimbatore. Combine a three-year B.Com degree with Association of Chartered Certified Accountants (ACCA) preparation.",
    file: "commerce__acca-bcom-coimbatore.html",
  },
  "/commerce/aset-nexus": {
    seoPath: "/mba-ca-coimbatore",
    title: "MBA with CA in Coimbatore | ASET Nexus at ASET College",
    description:
      "Explore ASET Nexus – MBA + CA at ASET College, Saravanampatti, Coimbatore. Combine two-year postgraduate management education with the ICAI Chartered Accountancy pathway.",
    file: "commerce__aset-nexus-coimbatore.html",
  },
  "/commerce/aset-vantage": {
    seoPath: "/mba-cma-coimbatore",
    title: "MBA with CMA in Coimbatore | ASET Vantage at ASET College",
    description:
      "Explore ASET Vantage – MBA + CMA at ASET College, Saravanampatti, Coimbatore. Combine postgraduate management education with ICMAI Cost and Management Accounting.",
    file: "commerce__aset-vantage-coimbatore.html",
  },

  "/hotel-management/bsc-catering-hotel-administration": {
    seoPath: "/bsc-catering-hotel-administration-coimbatore",
    title: "B.Sc. Catering & Hotel Administration in Coimbatore | ASET College",
    description:
      "Explore an undergraduate foundation in catering and hotel administration at ASET College, Coimbatore. Enquire about course details and admissions.",
    courseName: "B.Sc. Catering & Hotel Administration",
    file: "hotel-management__bsc-catering-hotel-administration-coimbatore.html",
    bodyClass: "page-home bsc-aviation aviation-programme department-programme bsc-seo av-page",
  },
  "/hotel-management/bsc-catering-hotel-administration-lateral-entry": {
    seoPath: "/bsc-catering-hotel-administration-lateral-entry-coimbatore",
    title: "B.Sc. Catering & Hotel Administration (Lateral Entry) in Coimbatore | ASET College",
    description:
      "Explore a lateral-entry pathway in catering and hotel administration for eligible diploma holders at ASET College, Coimbatore. Enquire about course details and admissions.",
    courseName: "B.Sc. Catering & Hotel Administration (Lateral Entry)",
    file: "hotel-management__bsc-catering-hotel-administration-lateral-entry-coimbatore.html",
    bodyClass: "page-home bsc-aviation aviation-programme department-programme bsc-seo av-page",
  },
  "/hotel-management/mba-hospitality-management": {
    seoPath: "/mba-hospitality-management-coimbatore",
    title: "MBA Hospitality Management in Coimbatore | ASET College",
    description:
      "Explore management study for the hospitality industry at ASET College, Coimbatore. Enquire about course details and admissions.",
    courseName: "MBA Hospitality Management",
    file: "hotel-management__mba-hospitality-management-coimbatore.html",
    bodyClass: "page-home bsc-aviation aviation-programme department-programme bsc-seo av-page",
  },
  "/hotel-management/professional-diploma-aviation-hospitality": {
    seoPath: "/professional-diploma-aviation-hospitality-management-coimbatore",
    title: "Professional Diploma in Aviation & Hospitality Management in Coimbatore | ASET College",
    description:
      "Explore an autonomous professional diploma covering aviation and hospitality management at ASET College, Coimbatore. Enquire about course details and admissions.",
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

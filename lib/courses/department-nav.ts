/** Department menu from the completed public site: each school, then its programmes. */
export type DepartmentNavLink = { label: string; href: string };
export type DepartmentNavItem = DepartmentNavLink & { items?: DepartmentNavLink[] };

export const DEPARTMENT_NAV: DepartmentNavItem[] = [
  {
    label: "Aviation",
    href: "/aviation",
    items: [
      { label: "B.Sc. Aviation Training", href: "/bsc-aviation-training-chennai" },
      { label: "Pilot Training", href: "/pilot-training-chennai" },
      { label: "DGCA Ground Classes", href: "/dgca-ground-classes-chennai" },
      { label: "BBA Airline & Airport Management", href: "/bba-airline-airport-management-chennai" },
      { label: "MBA Airline & Airport Management", href: "/mba-airline-airport-management-chennai" },
    ],
  },
  {
    label: "Logistics & Shipping",
    href: "/logistics",
    items: [
      { label: "BBA Shipping & Logistics", href: "/bba-shipping-logistics-chennai" },
      { label: "MBA Shipping & Logistics", href: "/mba-shipping-logistics-chennai" },
      { label: "Diploma in Shipping & Logistics", href: "/diploma-shipping-logistics-chennai" },
    ],
  },
  {
    label: "Fire & Industrial Safety",
    href: "/fire-safety",
    items: [
      { label: "B.Sc. Fire & Industrial Safety Management", href: "/bsc-fire-industrial-safety-management-chennai" },
      { label: "B.Sc. Fire & Industrial Safety (Lateral Entry)", href: "/bsc-fire-industrial-safety-lateral-entry-chennai" },
      { label: "M.Sc. Industrial Safety & Hygiene", href: "/msc-industrial-safety-hygiene-chennai" },
      { label: "MBA Environment & Industrial Safety", href: "/mba-environment-industrial-safety-chennai" },
      { label: "Diploma in Fire & Industrial Safety", href: "/diploma-fire-industrial-safety-chennai" },
      { label: "Postgraduate Diploma in Fire & Industrial Safety", href: "/pg-diploma-fire-industrial-safety-chennai" },
      { label: "Certificate Course in Fire & Industrial Safety", href: "/certificate-course-fire-industrial-safety-chennai" },
    ],
  },
  {
    label: "Management Studies",
    href: "/management",
    items: [
      { label: "MBA – Human Resource Management", href: "/mba-human-resource-management-chennai" },
      { label: "MBA – Marketing", href: "/mba-marketing-chennai" },
      { label: "MBA – Systems", href: "/mba-systems-chennai" },
      { label: "MBA – Operations", href: "/mba-operations-chennai" },
      { label: "MBA – Finance", href: "/mba-finance-chennai" },
      { label: "MBA – Business Analytics", href: "/mba-business-analytics-chennai" },
    ],
  },
  {
    label: "School of Commerce",
    href: "/commerce",
    items: [
      { label: "ASET Trinity – B.Com + CA + CMA", href: "/bcom-ca-cma-chennai" },
      { label: "ASET Vertex – B.Com + CA", href: "/bcom-ca-chennai" },
      { label: "ASET Catalyst – B.Com + CMA", href: "/bcom-cma-chennai" },
      { label: "CS + B.Com", href: "/bcom-cs-chennai" },
      { label: "B.Com + ACCA", href: "/bcom-acca-chennai" },
      { label: "ASET Nexus – MBA + CA", href: "/mba-ca-chennai" },
      { label: "ASET Vantage – MBA + CMA", href: "/mba-cma-chennai" },
    ],
  },
  { label: "Hotel Management", href: "/hotel-management" },
];

const HOTEL_MANAGEMENT_COIMBATORE_ITEMS: DepartmentNavLink[] = [
  { label: "B.Sc. Catering & Hotel Administration", href: "/bsc-catering-hotel-administration-coimbatore" },
  {
    label: "B.Sc. Catering & Hotel Administration (Lateral Entry)",
    href: "/bsc-catering-hotel-administration-lateral-entry-coimbatore",
  },
  { label: "MBA Hospitality Management", href: "/mba-hospitality-management-coimbatore" },
  {
    label: "Professional Diploma in Aviation & Hospitality Management",
    href: "/professional-diploma-aviation-hospitality-management-coimbatore",
  },
];

/** Coimbatore-specific department navigation, including Hotel Management submenus only for Coimbatore. */
export const COIMBATORE_DEPARTMENT_NAV: DepartmentNavItem[] = DEPARTMENT_NAV.map((dept) => {
  if (dept.href === "/hotel-management") {
    return { ...dept, items: HOTEL_MANAGEMENT_COIMBATORE_ITEMS };
  }
  return {
    ...dept,
    items: dept.items?.map((item) => ({
      ...item,
      href: item.href.replace(/-chennai$/, "-coimbatore"),
    })),
  };
});

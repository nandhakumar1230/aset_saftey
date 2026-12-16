/* Icons for the course pages (24×24, stroke-based unless noted, currentColor). Pick by name via <CourseIcon>. */

import type { IconName } from "@/lib/courses/types";

type P = { className?: string };
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/** Airliner seen from above, nose up-right. */
export function PlaneIcon({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.6 2.4c-.9-.9-2.5-.6-3.4.3l-3.6 3.6-8.8-2.5-1.7 1.7 7 4.4-3.4 3.4-2.7-.4-1.3 1.3 3.3 1.9 1.9 3.3 1.3-1.3-.4-2.7 3.4-3.4 4.4 7 1.7-1.7-2.5-8.8 3.6-3.6c.9-.9 1.2-2.5.3-3.4z"
      />
    </svg>
  );
}

export function AlumniIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
      <path d="M22 9v6" />
    </svg>
  );
}

export function NetworkIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="5" r="2.5" />
      <circle cx="5" cy="18" r="2.5" />
      <circle cx="19" cy="18" r="2.5" />
      <path d="M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9" />
    </svg>
  );
}

export function AwardIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="9" r="6" />
      <path d="m8.5 14 -1.5 8 5-3 5 3-1.5-8" />
      <path d="m12 6 .9 1.9 2.1.3-1.5 1.4.4 2.1L12 10.7l-1.9 1 .4-2.1L9 8.2l2.1-.3z" />
    </svg>
  );
}

export function TicketIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M3 7a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4z" />
      <path d="M12 5v14" strokeDasharray="2 2.5" />
    </svg>
  );
}

export function CheckIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ArrowUpRightIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function PinIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

export function PhoneIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}

export function AnchorIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v14M8 10h8M4 13a8 8 0 0 0 16 0" />
      <path d="M4 13l-1.5 1.5M20 13l1.5 1.5" />
    </svg>
  );
}

export function ShipIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M3 15h18l-2.5 5H5.5z" />
      <path d="M6 15V9h12v6M9 9V5h6v4" />
      <path d="M2 21c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" />
    </svg>
  );
}

export function TruckIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M2 6h12v10H2zM14 10h4l3 3v3h-7" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </svg>
  );
}

export function BoxIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
    </svg>
  );
}

export function GlobeIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </svg>
  );
}

export function FireIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M12 21c-4 0-7-2.8-7-6.5 0-3.4 2.6-5.5 4-8 .5 2 1.6 3 3 3.5C11.5 7 13 4.5 15 3c-.3 3 3.9 5.6 3.9 10.6C18.9 18 16 21 12 21z" />
      <path d="M12 21c-1.7 0-3-1.2-3-2.8 0-1.8 1.5-2.7 2.2-4.2.6 1.4 3.8 2.2 3.8 4.2 0 1.6-1.3 2.8-3 2.8z" />
    </svg>
  );
}

export function ShieldIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M12 3l8 3v6c0 4.6-3.3 7.9-8 9-4.7-1.1-8-4.4-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  );
}

export function HelmetIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M3 17h18M4 17a8 8 0 0 1 16 0" />
      <path d="M10 9.2V6h4v3.2M12 6V4" />
      <path d="M2 17v2h20v-2" />
    </svg>
  );
}

export function CrossIcon({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" />
    </svg>
  );
}

export function ChartIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M4 20V4M4 20h16" />
      <path d="M7 15l4-4 3 3 6-7" />
      <path d="M16 7h4v4" />
    </svg>
  );
}

export function BriefcaseIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M3 8h18v12H3zM9 8V5h6v3M3 13h18" />
    </svg>
  );
}

export function BookIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
      <path d="M4 19V5M8 7h7" />
    </svg>
  );
}

export function CertificateIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M4 4h16v11H4zM8 8h8M8 11h5" />
      <circle cx="16" cy="17" r="3" />
      <path d="M14.5 19.5 14 22l2-1 2 1-.5-2.5" />
    </svg>
  );
}

export function UsersIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6" />
    </svg>
  );
}

/** Indian rupee sign (Commerce). */
export function RupeeIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M6 4h12M6 9h12M9 4c6.5 0 6.5 10 0 10H6l8 7" />
    </svg>
  );
}

/** Serving cloche on a plate (Hotel Management). */
export function ClocheIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M3 18h18M4.5 18a7.5 7.5 0 0 1 15 0M12 10.5V8.5M10.5 8.5h3" />
    </svg>
  );
}

export function ChefIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M7 14.5V20h10v-5.5M7 14.5A4 4 0 0 1 7.6 6.6a4.5 4.5 0 0 1 8.8 0A4 4 0 0 1 17 14.5zM7 17h10" />
    </svg>
  );
}

export function CakeIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M4 20h16M5 20v-6.5h14V20M5 16.5c1.4 1.2 2.6 1.2 3.5 0s2.1-1.2 3.5 0 2.6 1.2 3.5 0 2.1-1.2 3.5 0M12 13.5V10M12 7.5c-1-1.2-1-2.3 0-3.5 1 1.2 1 2.3 0 3.5z" />
    </svg>
  );
}

export function GlassIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M7 3h10l-.5 6a4.5 4.5 0 0 1-9 0zM12 13.5V21M8.5 21h7M7.3 7h9.4" />
    </svg>
  );
}

/** Front-desk service bell. */
export function BellIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 11V8.5M10.5 8.5h3" />
      <path d="M8 14.5a4.5 4.5 0 0 1 2-1.6" />
    </svg>
  );
}

export function BedIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6M7 12.5a2 2 0 1 0 0-.01" />
    </svg>
  );
}

export function LaptopIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M5 16V6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5V16M2.5 16h19l-1 3h-17z" />
    </svg>
  );
}

export function MicIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
    </svg>
  );
}

export function SparkleIcon({ className }: P) {
  return (
    <svg className={className} {...base}>
      <path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
    </svg>
  );
}

const ICONS: Record<IconName, (p: P) => React.JSX.Element> = {
  plane: PlaneIcon,
  anchor: AnchorIcon,
  ship: ShipIcon,
  truck: TruckIcon,
  box: BoxIcon,
  globe: GlobeIcon,
  fire: FireIcon,
  shield: ShieldIcon,
  helmet: HelmetIcon,
  cross: CrossIcon,
  chart: ChartIcon,
  briefcase: BriefcaseIcon,
  book: BookIcon,
  alumni: AlumniIcon,
  network: NetworkIcon,
  award: AwardIcon,
  certificate: CertificateIcon,
  users: UsersIcon,
  rupee: RupeeIcon,
  cloche: ClocheIcon,
  chef: ChefIcon,
  cake: CakeIcon,
  glass: GlassIcon,
  bell: BellIcon,
  bed: BedIcon,
  laptop: LaptopIcon,
  mic: MicIcon,
  sparkle: SparkleIcon,
};

/** Any course icon by name. */
export function CourseIcon({ name, className }: { name: IconName } & P) {
  const Icon = ICONS[name];
  return <Icon className={className} />;
}

import type { Tone } from "@/components/admin/ui";

/** Enquiry statuses, in the order an enquiry moves through them, with their badge colours. */
export const STATUSES = [
  { value: "new", label: "New", tone: "blue", help: "Not contacted yet." },
  { value: "contacted", label: "Contacted", tone: "amber", help: "We've called, messaged or emailed them." },
  { value: "qualified", label: "Qualified", tone: "violet", help: "A genuine prospect: interested and eligible." },
  { value: "admitted", label: "Admitted", tone: "green", help: "They joined ASET." },
  { value: "not_interested", label: "Not interested", tone: "gray", help: "They decided not to go ahead." },
  { value: "spam", label: "Spam", tone: "red", help: "Not a real enquiry (left out of every count)." },
] as const satisfies { value: string; label: string; tone: Tone; help: string }[];

export type LeadStatus = (typeof STATUSES)[number]["value"];

export const isStatus = (s: unknown): s is LeadStatus => STATUSES.some((x) => x.value === s);
export const statusInfo = (s: string) => STATUSES.find((x) => x.value === s) ?? STATUSES[0];

/** The website's forms, by the name saved on each enquiry. */
export const FORM_LABELS: Record<string, string> = {
  counselling: "Free counselling",
  apply: "Application form",
  registration: "Placement registration",
  alumni: "Alumni registration",
  contact: "Contact enquiry",
  brochure: "Brochure download",
};
export const formLabel = (f: string) => FORM_LABELS[f] ?? f;

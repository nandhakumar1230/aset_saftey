/**
 * The site's forms as data: the Application Form, Student Registration, Alumni and the Contact enquiry.
 * Field labels and options are asetsafety.ac.in's own (placeholders became labels), with only obvious typos
 * fixed ("Avition", "Decipline", "Prefered"). One schema drives the client form (components/forms) and the
 * server check in app/api/forms/[form]/route.ts, so both validate the same way.
 */

export type FieldType = "text" | "email" | "tel" | "date" | "textarea" | "select" | "radio" | "checkboxes" | "file";
/** Extra format checks beyond the type. */
export type FieldCheck = "phone" | "year" | "percent" | "aadhaar" | "postal" | "name";

export type FormField = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  options?: readonly string[];
  check?: FieldCheck;
  autoComplete?: string;
  defaultValue?: string;
  maxLength?: number;
  /** File inputs: the accept list and the size limit. */
  accept?: string;
  maxMB?: number;
  /** The value must equal this other field's (e.g. a confirmed email). */
  match?: string;
  /** Grid width at desktop: half (default for short inputs), third or full. */
  width?: "full" | "half" | "third";
};

export type FormGroup = { title?: string; fields: FormField[] };
export type FormStep = { id: string; title: string; intro?: string; groups: FormGroup[] };

export type FormSchema = {
  name: "apply" | "registration" | "alumni" | "contact";
  title: string;
  steps: FormStep[];
  /** A review step before sending (long forms). */
  review: boolean;
  submitLabel: string;
  success: { title: string; text: string };
};

export type FormValues = Record<string, string | string[]>;

/** The 17 programmes of the source's "Select Course" list, in its order. */
export const COURSES = [
  "B.Sc in Fire & Industrial Safety - 3 Years",
  "B.Sc in Fire & Industrial Safety (Lateral Entry) - 2 Years",
  "B.Sc Aviation - 3 Years",
  "B.Sc Aviation (Lateral Entry) - 2 Years",
  "BBA - Airline & Airport Management - 3 Years",
  "BBA Logistics & Shipping - 3 Years",
  "B.Com - 3 Years",
  "MBA in Environmental & Industrial Safety - 2 Years",
  "MBA - Airline & Airport Management - 2 Years",
  "MBA Logistics & Shipping - 2 Years",
  "MBA - HR / Marketing / Finance / Systems / Operations",
  "MBA - Business Analytics",
  "M.Sc Industrial Safety & Hygiene - 2 Years",
  "Professional Diploma in Aviation Management - 6 Months",
  "Diploma in Fire & Industrial Engineering - 3 Years",
  "PG Diploma Fire & Industrial Safety - 1 Year",
  "Certificate Course in Fire & Industrial Safety Mgmt - 1 Year",
] as const;

const PHOTO = ".jpg,.jpeg,.png,.webp";
const RESUME = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp";

export { HONEYPOT } from "@/lib/leads/honeypot";

/** One row of the Application Form's education table (SSLC, HSC, UG, PG). */
function education(key: string, title: string, preset?: string): FormGroup {
  return {
    title,
    fields: [
      { name: `${key}Detail`, label: "Education Detail", type: "text", defaultValue: preset, width: "half" },
      { name: `${key}School`, label: "School/University", type: "text", width: "half" },
      { name: `${key}Year`, label: "Year", type: "text", check: "year", placeholder: "e.g. 2024", width: "half" },
      { name: `${key}Mark`, label: "% Mark", type: "text", check: "percent", placeholder: "e.g. 82", width: "half" },
    ],
  };
}

/** Application Form (source: /fire-safety-aset-application-form/). */
export const APPLY: FormSchema = {
  name: "apply",
  title: "Application Form",
  review: true,
  submitLabel: "Send Application",
  success: {
    title: "Application received",
    text: "Thank you for applying to ASET College. Our admissions office will contact you shortly about the next steps and the admission booking fee.",
  },
  steps: [
    {
      id: "personal",
      title: "Applicant",
      intro: "Tell us about yourself and your parents.",
      groups: [
        {
          fields: [
            { name: "academicYear", label: "Academic Year", type: "text", placeholder: "e.g. 2026 - 27", width: "half" },
            { name: "date", label: "Date", type: "date", width: "half" },
            { name: "applicantName", label: "Applicant Name", type: "text", required: true, check: "name", autoComplete: "name", width: "full" },
            { name: "fatherName", label: "Father's Name", type: "text", required: true, check: "name", width: "half" },
            { name: "motherName", label: "Mother's Name", type: "text", check: "name", width: "half" },
            { name: "dob", label: "D.O.B", type: "date", required: true, autoComplete: "bday", width: "third" },
            { name: "sex", label: "Sex", type: "radio", options: ["Male", "Female"], required: true, width: "third" },
            { name: "email", label: "Email Address", type: "email", autoComplete: "email", width: "third" },
          ],
        },
      ],
    },
    {
      id: "contact",
      title: "Contact & ID",
      intro: "How we reach you, and your identity documents.",
      groups: [
        {
          fields: [
            { name: "mobile", label: "Mobile Number", type: "tel", required: true, check: "phone", autoComplete: "tel", width: "half" },
            { name: "altMobile", label: "Alternative Mobile Number", type: "tel", check: "phone", width: "half" },
            { name: "whatsapp", label: "WhatsApp number", type: "tel", check: "phone", width: "half" },
            { name: "guardianMobile", label: "Father's / Guardian Mobile No", type: "tel", check: "phone", width: "half" },
            { name: "fatherOccupation", label: "Father's Occupation", type: "text", width: "half" },
            { name: "languages", label: "Language Known", type: "text", placeholder: "e.g. Tamil, English", width: "half" },
            { name: "religion", label: "Religion", type: "radio", options: ["Hindu", "Muslim", "Christian", "Others"], width: "half" },
            { name: "photo", label: "Upload Passport size photo", type: "file", accept: PHOTO, maxMB: 2, hint: "JPG, PNG or WebP, up to 2 MB.", width: "half" },
            { name: "passportNumber", label: "Passport Number", type: "text", width: "half" },
            { name: "aadhaar", label: "Aadhaar Number", type: "text", check: "aadhaar", placeholder: "12 digits", width: "half" },
            { name: "address", label: "Address", type: "textarea", required: true, autoComplete: "street-address", maxLength: 2000, width: "full" },
          ],
        },
      ],
    },
    {
      id: "education",
      title: "Education & Course",
      intro: "Your qualifications so far, and the programme you are applying for.",
      groups: [
        education("sslc", "SSLC Details", "SSLC"),
        education("hsc", "HSC Details", "HSC"),
        education("ug", "UG Details"),
        education("pg", "PG Details"),
        { title: "Course", fields: [{ name: "course", label: "Select Course", type: "select", options: COURSES, required: true, width: "full" }] },
      ],
    },
  ],
};

/** Student Registration (source: /fire-safety-admission-registration/). Every source field is required. */
export const REGISTRATION: FormSchema = {
  name: "registration",
  title: "Student Registration",
  review: true,
  submitLabel: "Send Registration",
  success: {
    title: "Registration received",
    text: "Thank you for registering with the ASET Placement Cell. Our team will review your details and résumé and get in touch.",
  },
  steps: [
    {
      id: "personal",
      title: "Personal",
      groups: [
        {
          fields: [
            { name: "fullName", label: "Full Name", type: "text", required: true, check: "name", autoComplete: "name", width: "full" },
            { name: "dob", label: "D.O.B", type: "date", required: true, autoComplete: "bday", width: "half" },
            { name: "nationality", label: "Nationality", type: "text", required: true, placeholder: "Enter Nationality", width: "half" },
            { name: "gender", label: "Gender", type: "radio", options: ["Male", "Female"], required: true, width: "half" },
            { name: "maritalStatus", label: "Marital status", type: "radio", options: ["Single", "Married", "Other"], required: true, width: "half" },
            {
              name: "religion",
              label: "Religion",
              type: "radio",
              options: ["Buddhist", "Christian", "Hindu", "Muslim", "Other"],
              required: true,
              width: "full",
            },
          ],
        },
      ],
    },
    {
      id: "contact",
      title: "Contact & Résumé",
      groups: [
        {
          fields: [
            {
              name: "mobile",
              label: "Mobile Number",
              type: "tel",
              required: true,
              check: "phone",
              autoComplete: "tel",
              placeholder: "Enter Number",
              width: "half",
            },
            { name: "telephone", label: "Telephone Number", type: "tel", required: true, check: "phone", placeholder: "Enter telephone", width: "half" },
            { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", placeholder: "Enter email", width: "half" },
            {
              name: "confirmEmail",
              label: "Your Email (required)",
              type: "email",
              required: true,
              match: "email",
              hint: "Type your email again to confirm it.",
              width: "half",
            },
            {
              name: "resume",
              label: "Upload Resume",
              type: "file",
              required: true,
              accept: RESUME,
              maxMB: 4,
              hint: "PDF, Word or an image, up to 4 MB.",
              width: "full",
            },
          ],
        },
      ],
    },
    {
      id: "address",
      title: "Address",
      groups: [
        {
          title: "Permanent Address",
          fields: [
            { name: "address", label: "Address", type: "text", required: true, autoComplete: "street-address", width: "full" },
            { name: "city", label: "City/town", type: "text", required: true, autoComplete: "address-level2", placeholder: "city/town", width: "half" },
            {
              name: "postalCode",
              label: "Postal code",
              type: "text",
              required: true,
              check: "postal",
              autoComplete: "postal-code",
              placeholder: "Enter Postal Code",
              width: "half",
            },
            { name: "state", label: "State/Province", type: "text", required: true, autoComplete: "address-level1", placeholder: "Enter State", width: "half" },
            { name: "country", label: "Country", type: "text", required: true, autoComplete: "country-name", placeholder: "Enter Country", width: "half" },
          ],
        },
      ],
    },
    {
      id: "programme",
      title: "Education & Programme",
      groups: [
        {
          title: "Last Academic qualification",
          fields: [
            { name: "school", label: "School/College/university", type: "text", required: true, placeholder: "Enter School/College/university", width: "full" },
            { name: "schoolCity", label: "City/town", type: "text", required: true, placeholder: "city/town", width: "half" },
            { name: "schoolCountry", label: "Country", type: "text", required: true, placeholder: "Enter Country", width: "half" },
            { name: "highestQualification", label: "Highest Qualification Obtained", type: "text", required: true, width: "half" },
            { name: "year", label: "Year", type: "text", required: true, check: "year", placeholder: "year", width: "half" },
          ],
        },
        {
          title: "Programme Applied For",
          fields: [
            {
              name: "programmeLevel",
              label: "Programme Level",
              type: "checkboxes",
              required: true,
              hint: "Choose one or more.",
              options: ["Certificate", "Diploma", "Foundation/Pre university", "Bachelor", "Master/PhD", "Others"],
              width: "full",
            },
            {
              name: "discipline",
              label: "Discipline",
              type: "checkboxes",
              required: true,
              hint: "Choose one or more.",
              options: [
                "Art & design",
                "Business",
                "Engineering",
                "Medical/health science",
                "Hospitality",
                "Information technology",
                "Languages",
                "Mass Communication",
                "Law",
                "Others",
              ],
              width: "full",
            },
            { name: "preferredCourse", label: "Preferred course to apply", type: "text", required: true, width: "full" },
          ],
        },
      ],
    },
  ],
};

/** Alumni registration (source: /alumni/, "Welcome to Alumni"). */
export const ALUMNI: FormSchema = {
  name: "alumni",
  title: "Welcome to Alumni",
  review: true,
  submitLabel: "Send",
  success: {
    title: "Welcome back to ASET",
    text: "Thank you for registering with the ASET Alumni Association. We will keep your contact information up to date and share alumni news and events with you.",
  },
  steps: [
    {
      id: "details",
      title: "Your details",
      groups: [
        {
          fields: [
            { name: "name", label: "Name", type: "text", required: true, check: "name", autoComplete: "name", width: "half" },
            { name: "email", label: "Email", type: "email", autoComplete: "email", width: "half" },
            { name: "mobile", label: "Mobile Number", type: "tel", required: true, check: "phone", autoComplete: "tel", width: "half" },
            { name: "fatherName", label: "Father's Name", type: "text", required: true, check: "name", width: "half" },
            { name: "batch", label: "Batch", type: "text", required: true, placeholder: "e.g. B.Sc Fire & Safety 2019 - 22", width: "half" },
            { name: "registrationNumber", label: "Registration Number", type: "text", required: true, width: "half" },
            { name: "yearOfPassing", label: "Year of Passing", type: "text", required: true, check: "year", width: "half" },
            { name: "companyPlaced", label: "Company Placed", type: "text", required: true, width: "half" },
            { name: "jobRole", label: "Job Role", type: "text", required: true, width: "half" },
            { name: "feedback", label: "Feedback", type: "text", required: true, width: "half" },
          ],
        },
      ],
    },
  ],
};

/** The Contact page's short enquiry form. */
export const CONTACT: FormSchema = {
  name: "contact",
  title: "Send us an enquiry",
  review: false,
  submitLabel: "Send Enquiry",
  success: {
    title: "Thank you!",
    text: "Your enquiry has reached our admissions office. We will call or email you within one working day.",
  },
  steps: [
    {
      id: "enquiry",
      title: "Enquiry",
      groups: [
        {
          fields: [
            { name: "name", label: "Name", type: "text", required: true, check: "name", autoComplete: "name", width: "half" },
            { name: "mobile", label: "Mobile Number", type: "tel", required: true, check: "phone", autoComplete: "tel", width: "half" },
            { name: "email", label: "Email", type: "email", autoComplete: "email", width: "half" },
            { name: "campus", label: "Campus", type: "select", options: ["Chennai", "Coimbatore"], required: true, width: "half" },
            { name: "message", label: "Your message", type: "textarea", required: true, maxLength: 1500, width: "full" },
          ],
        },
      ],
    },
  ],
};

// Programmes requested for the Contact Us enquiry, with repeated entries combined.
export const CONTACT_COURSES = [
  "B.Sc - Fire & Industrial Safety Management",
  "B.Sc - Fire & Industrial Safety Management (Lateral Entry)",
  "M.Sc - Industrial Safety & Hygiene",
  "MBA - Environment & Industrial Safety",
  "Diploma in Fire & Industrial Safety",
  "Post Graduate Diploma in Fire & Industrial Safety",
  "Diploma Course in Fire & Industrial Safety",
  "BBA - Shipping & Logistics",
  "MBA - Shipping & Logistics",
  "Diploma in Shipping & Logistics",
  "Pilot Training",
  "BBA - Airline & Airport Management",
  "B.Sc - Aviation",
  "B.Sc - Aviation (Lateral Entry)",
  "Diploma in Airline & Travel Management",
  "MBA - Airline & Airport Management",
  "B.Com + CA + CMA + CS",
  "B.Com + ACCA",
  "MBA - HR / Marketing / Systems / Operations / Finance",
  "MBA - Business Analytics",
  "Professional Diploma in Occupational Health & Safety / Logistics / Aviation Management",
  "B.Sc Catering & Hotel Administration",
  "MBA Hospitality Management",
] as const;

const contactHeroFields: FormField[] = [
  { name: "name", label: "Your Name", type: "text", required: true, check: "name", autoComplete: "name", width: "half" },
  { name: "email", label: "Email Address", type: "email", required: true, autoComplete: "email", width: "half" },
  { name: "mobile", label: "Phone Number", type: "tel", required: true, check: "phone", autoComplete: "tel", width: "half" },
  { name: "course", label: "Select Department / Course", type: "select", options: CONTACT_COURSES, required: true, width: "full" },
  { name: "campus", label: "Preferred Campus", type: "select", options: ["Chennai", "Coimbatore"], required: true, width: "full" },
  { name: "message", label: "Message", type: "textarea", required: true, maxLength: 1500, width: "full" },
];

export const CONTACT_HERO: FormSchema = {
  ...CONTACT,
  title: "Contact Us",
  submitLabel: "Send Message",
  steps: [{ id: "enquiry", title: "Enquiry", groups: [{ fields: contactHeroFields }] }],
};

// Preserve validation for the existing contact form; the new course is optional on the server
// so older clients remain valid, while the new form requires it before submitting.
const CONTACT_SERVER: FormSchema = {
  ...CONTACT,
  steps: [{ id: "enquiry", title: "Enquiry", groups: [{ fields: [
    ...CONTACT.steps[0].groups[0].fields,
    { name: "course", label: "Select Department / Course", type: "select", options: CONTACT_COURSES },
  ] }] }],
};

export const FORMS = { apply: APPLY, registration: REGISTRATION, alumni: ALUMNI, contact: CONTACT_SERVER } as const;
export type FormName = keyof typeof FORMS;

export const allFields = (schema: FormSchema) => schema.steps.flatMap((s) => s.groups.flatMap((g) => g.fields));

const digits = (v: string) => v.replace(/\D/g, "");

/** The first problem with one field's value, or "" when it is fine. Files are checked by name here (and by type and size in the browser and in lib/leads/files.ts). */
export function checkField(field: FormField, value: string | string[] | undefined, values: FormValues): string {
  const list = Array.isArray(value) ? value : [];
  const v = Array.isArray(value) ? "" : (value ?? "").trim();
  const empty = field.type === "checkboxes" ? list.length === 0 : v === "";
  if (empty) {
    if (!field.required) return "";
    if (field.type === "checkboxes") return `Choose at least one ${field.label.toLowerCase()}.`;
    if (field.type === "radio" || field.type === "select") return `Choose your ${field.label.replace(/^Select /, "").toLowerCase()}.`;
    if (field.type === "file") return "Please attach a file.";
    const what = field.label === "D.O.B" ? "date of birth" : field.label.replace(/^Your /, "").toLowerCase();
    return `Please enter your ${what}.`;
  }
  if (field.options && (field.type === "radio" || field.type === "select") && !field.options.includes(v)) return "Choose one of the options.";
  if (field.options && field.type === "checkboxes" && list.some((x) => !field.options!.includes(x))) return "Choose from the options.";
  if (v.length > (field.maxLength ?? 400)) return `Keep this under ${field.maxLength ?? 400} characters.`;
  if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email address, like name@example.com.";
  if (field.type === "date") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) return "Enter a valid date.";
    if (field.name === "dob" && (Date.parse(v) > Date.now() || Number(v.slice(0, 4)) < 1940)) return "Enter a valid date of birth.";
  }
  if (field.type === "file" && field.accept) {
    const ext = v.toLowerCase().slice(v.lastIndexOf("."));
    if (!field.accept.split(",").includes(ext))
      return field.accept.includes(".pdf") ? "Attach a PDF, Word (DOC, DOCX), JPG, PNG or WebP file." : "Attach a JPG, PNG or WebP image.";
  }
  switch (field.check) {
    case "phone": {
      const d = digits(v);
      if (!/^\+?[\d\s()-]+$/.test(v) || d.length < 7 || d.length > 15) return "Enter a valid phone number, like 91594 99973.";
      break;
    }
    case "year":
      if (!/^(19|20)\d{2}$/.test(v)) return "Enter a four-digit year, like 2024.";
      break;
    case "percent": {
      const n = Number(v.replace(/%$/, ""));
      if (!Number.isFinite(n) || n < 0 || n > 100) return "Enter a percentage between 0 and 100.";
      break;
    }
    case "aadhaar":
      if (digits(v).length !== 12 || !/^[\d\s]+$/.test(v)) return "An Aadhaar number has 12 digits.";
      break;
    case "postal":
      if (!/^[A-Za-z0-9 -]{3,10}$/.test(v)) return "Enter a valid postal code.";
      break;
    case "name":
      if (!/\p{L}/u.test(v)) return "Enter a name using letters.";
      break;
  }
  if (field.match && v !== String(values[field.match] ?? "").trim()) return "The two email addresses don't match.";
  return "";
}

/** Every field's problem, keyed by field name (an empty object when the whole form is valid). */
export function checkForm(schema: FormSchema, values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of allFields(schema)) {
    const e = checkField(f, values[f.name], values);
    if (e) errors[f.name] = e;
  }
  return errors;
}

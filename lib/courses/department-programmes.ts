import { fireSafety } from "./fire-safety";
import { management } from "./management";
import { commerce } from "./commerce";
import { hotelManagement } from "./hotel-management";
import type { Course, School } from "./types";

type Entry = { id: string; slug: string; focus: string; learning: [string, string, string] };
export type DepartmentKey = "fire-safety" | "management" | "commerce" | "hotel-management";
type Department = { data: Course | School; label: string; subject: string; entries: Entry[] };
export const departments: Record<DepartmentKey, Department> = {
  "fire-safety": { data: fireSafety, label: "Department of Industrial Safety", subject: "fire and industrial safety", entries: [
    {id:"bsc",slug:"bsc-fire-industrial-safety",focus:"a foundation in fire prevention, workplace safety and risk awareness",learning:["Fire prevention","Industrial safety","Risk awareness"]},
    {id:"bsc-le",slug:"bsc-fire-industrial-safety-lateral-entry",focus:"a lateral-entry pathway into fire and industrial safety for eligible diploma holders",learning:["Fire safety","Industrial risk","Workplace practices"]},
    {id:"msc",slug:"msc-industrial-safety-hygiene",focus:"advanced study of industrial safety, occupational hygiene and workplace risk",learning:["Industrial safety","Occupational hygiene","Risk assessment"]},
    {id:"mba",slug:"mba-environment-industrial-safety",focus:"management perspectives on environmental and industrial safety",learning:["Safety management","Environmental awareness","Leadership and planning"]},
    {id:"diploma",slug:"diploma-fire-industrial-safety",focus:"a diploma pathway covering fire and industrial safety fundamentals",learning:["Fire prevention","Safety equipment","Industrial safety"]},
    {id:"pgd",slug:"pg-diploma-fire-industrial-safety",focus:"postgraduate study of safety management and workplace risk",learning:["Safety management","Hazard awareness","Professional practice"]},
    {id:"certificate",slug:"diploma-course-fire-industrial-safety",focus:"a focused introduction to fire and industrial safety practices",learning:["Fire safety basics","Workplace hazards","Safety procedures"]},
    {id:"intl",slug:"professional-safety-courses",focus:"professional safety courses including NEBOSH, HABC, AOSH, IOSH and lead auditor topics",learning:["Safety fundamentals","Professional preparation","Auditing and practice"]},
  ]},
  management: {data:management,label:"Department of Management Studies",subject:"management",entries:[
    {id:"mba",slug:"mba-management-specialisations",focus:"management study across HR, marketing, systems, operations and finance",learning:["Business foundations","Management specialisations","Leadership and decisions"]},
    {id:"mba-hr",slug:"mba-human-resource-management",focus:"people management, recruitment and organisational development",learning:["Workforce planning","Recruitment","Employee relations"]},
    {id:"mba-mkt",slug:"mba-marketing",focus:"customers, branding, sales and market strategy",learning:["Customer behaviour","Branding","Market strategy"]},
    {id:"mba-sys",slug:"mba-systems",focus:"business technology and information systems",learning:["Information systems","Business processes","Management reporting"]},
    {id:"mba-ops",slug:"mba-operations",focus:"production, process improvement and resource planning",learning:["Operations planning","Process improvement","Coordination"]},
    {id:"mba-fin",slug:"mba-finance",focus:"financial management, corporate finance and financial planning",learning:["Financial management","Budgets","Corporate finance"]},
    {id:"mba-ba",slug:"mba-business-analytics",focus:"business analysis and data-informed management decision-making",learning:["Business analytics","Data and insights","Management decisions"]},
    {id:"pd",slug:"professional-diploma-management",focus:"professional diploma options in occupational health and safety, logistics and aviation management",learning:["Professional foundations","Industry context","Management skills"]},
  ]},
  commerce: {data:commerce,label:"ASET School of Commerce",subject:"commerce and professional studies",entries:[
    {id:"trinity",slug:"aset-trinity",focus:"B.Com study alongside preparation for CA and CMA",learning:["Commerce foundations","CA preparation","CMA preparation"]},
    {id:"vertex",slug:"aset-vertex",focus:"B.Com study alongside Chartered Accountancy preparation",learning:["Commerce foundations","Accounting and finance","CA preparation"]},
    {id:"catalyst",slug:"aset-catalyst",focus:"B.Com study alongside Cost and Management Accountancy preparation",learning:["Commerce foundations","Cost and management accounting","CMA preparation"]},
    {id:"bcom-cs",slug:"cs-bcom",focus:"B.Com study alongside Company Secretary preparation",learning:["Commerce foundations","Corporate practice","CS preparation"]},
    {id:"bcom-acca",slug:"acca-bcom",focus:"B.Com study alongside ACCA preparation",learning:["Commerce foundations","Accounting and finance","ACCA preparation"]},
    {id:"nexus",slug:"aset-nexus",focus:"management study alongside CA preparation",learning:["Management foundations","Accounting and finance","CA preparation"]},
    {id:"vantage",slug:"aset-vantage",focus:"management study alongside CMA preparation",learning:["Management foundations","Cost and management accounting","CMA preparation"]},
  ]},
  "hotel-management": {data:hotelManagement,label:"Department of Hotel Management & Culinary Arts",subject:"hotel management and hospitality",entries:[
    {id:"bsc-cha",slug:"bsc-catering-hotel-administration",focus:"an undergraduate foundation in catering and hotel administration",learning:["Catering fundamentals","Hotel operations","Guest service"]},
    {id:"bsc-cha-le",slug:"bsc-catering-hotel-administration-lateral-entry",focus:"a lateral-entry pathway in catering and hotel administration for eligible diploma holders",learning:["Hospitality operations","Catering practices","Guest experience"]},
    {id:"mba-hm",slug:"mba-hospitality-management",focus:"management study for the hospitality industry",learning:["Hospitality management","Service operations","Leadership and planning"]},
    {id:"pd-aviation-hospitality",slug:"professional-diploma-aviation-hospitality",focus:"an autonomous professional diploma covering aviation and hospitality management",learning:["Hospitality fundamentals","Aviation services","Guest communication"]},
  ]},
};
export function isDepartmentKey(value: string): value is DepartmentKey { return Object.hasOwn(departments, value); }
export function findDepartmentProgramme(department: DepartmentKey, slug: string) {
  const group = departments[department];
  const entry = group.entries.find((x) => x.slug === slug);
  const programme = entry && group.data.programmes.items.find((item) => item.id === entry.id);
  return entry && programme ? { group, entry, programme } : undefined;
}

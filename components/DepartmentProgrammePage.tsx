import { ArrowDownRight, ArrowUpRight, BookOpen, Briefcase, Calculator, Compass, GraduationCap, ShieldCheck, Sparkles, UtensilsCrossed } from "lucide-react";
import { CounsellingForm } from "@/components/CounsellingForm";
import { HomeBlurWords } from "@/components/HomeBlurWords";
import { HomeFaq } from "@/components/HomeFaq";
import { HomeStoriesSection } from "@/components/HomeStoriesSection";
import { LandingAdmission } from "@/components/LandingAdmission";
import { LandingBeyond } from "@/components/LandingBeyond";
import { LandingCareers } from "@/components/LandingCareers";
import { LandingPartners } from "@/components/LandingPartners";
import { LandingVideos } from "@/components/LandingVideos";
import { LogoStrip } from "@/components/LogoStrip";
import { PageMain } from "@/components/PageMain";
import { SchoolSectionView } from "@/components/SchoolSections";
import { JsonLd } from "@/components/about/JsonLd";
import { BrochureButton } from "@/components/site-home/BrochureButton";
import { departments, findDepartmentProgramme, type DepartmentKey } from "@/lib/courses/department-programmes";
import { SITE_URL, site } from "@/lib/site";
import "@/app/styles/pages/home.css";
import "@/app/styles/pages/landing.css";
import "@/app/styles/pages/school.css";
import "@/app/styles/pages/bsc-aviation.css";

export function DepartmentProgrammePage({ department, slug }: { department: DepartmentKey; slug: string }) {
  const result = findDepartmentProgramme(department, slug);
  if (!result) return null;
  const { group, entry, programme } = result;
  const data = group.data;
  const heroTitle = programme.path ? `${programme.name} — ${programme.path}` : programme.name;
  const Icon = department === "fire-safety" ? ShieldCheck : department === "management" ? Briefcase : department === "commerce" ? Calculator : UtensilsCrossed;
  const icons = [BookOpen, Compass, ShieldCheck];
  const professional = department === "commerce" || (department === "fire-safety" && entry.id === "intl");
  const intro = `Explore ${entry.focus} with ASET College. Build your understanding through structured learning and the department’s educational environment.`;
  const faqs: [string, string][] = [
    [`What is ${programme.name}?`, `${programme.name} offers ${entry.focus}. Contact admissions for the current curriculum and course details.`],
    ["What is the duration?", `ASET lists the duration as ${programme.duration}. Please confirm the current schedule with admissions.`],
    ["Who can apply?", `ASET lists eligibility as ${programme.eligibility.join("; ") || "subject to admissions requirements"}. Confirm current requirements with the admissions team.`],
    ...(professional ? [["Does joining the programme automatically award a professional qualification?", "No. Professional qualifications and certifications are subject to the relevant body's registration, examinations, practical training and other requirements." ] as [string, string]] : []),
    ["How can I apply?", "Request a call back using the enquiry form or contact the admissions team about eligibility, fees and campus availability."],
  ];
  const admission = { ...data.admission, steps: [
    { title: "Check your eligibility", text: "Speak with our admissions team about your academic background and the programme requirements." },
    { title: "Get personal guidance", text: "Discuss the course, campus options and any questions with an admissions counsellor." },
    { title: "Apply to ASET", text: "Follow the application guidance provided by the admissions team and submit the required documents." },
  ]};
  const schoolSections = "sections" in data ? data.sections.slice(data.sections.findIndex((s) => s.kind === "programmes") + 1).filter((s) => !["programmes", "flagship", "careers"].includes(s.kind)) : [];
  return <PageMain css="home" bodyClass="page-home bsc-aviation aviation-programme department-programme">
    <section className="bsc-hero" aria-labelledby="programme-title"><div className="bsc-wrap bsc-hero__grid"><div className="bsc-hero__copy">
      <p className="bsc-kicker"><span aria-hidden="true" /> {group.label} <span className="bsc-kicker__sep">·</span> Admissions {site.admissionsYear}</p>
      <h1 id="programme-title">{heroTitle}</h1><p className="bsc-hero__headline">Build your future with ASET.</p><p className="bsc-hero__intro">{intro}</p>
      <div className="bsc-actions"><a href="/#counselling" className="bsc-button bsc-button--dark">Apply now <ArrowUpRight size={19} aria-hidden="true" /></a><BrochureButton brochureUrl="/brochures/aset-2026.pdf" className="bsc-button bsc-button--light">Download brochure <ArrowDownRight size={19} aria-hidden="true" /></BrochureButton></div>
      <div className="bsc-hero__note"><span className="bsc-hero__note-icon"><Icon size={18} aria-hidden="true" /></span><span>Learn with purpose.<br /><strong>Explore a world of possibilities.</strong></span></div>
    </div><div className="bsc-hero__form"><CounsellingForm courses={[programme.full]} campuses={site.campuses} /></div></div></section>
    {data.logos && <div className="bsc-airlines"><div className="bsc-wrap bsc-airlines__head"><p>INDUSTRY OPPORTUNITIES</p><span>{data.logos.label}</span></div><LogoStrip logos={data.logos.items} label={data.logos.label} /></div>}
    <section className="bsc-overview bsc-section" aria-labelledby="programme-overview"><div className="bsc-wrap bsc-overview__grid"><div><p className="bsc-eyebrow">THE PROGRAMME</p><h2 id="programme-overview">About <em>{programme.name}.</em></h2></div><div className="bsc-overview__content"><p>{programme.name} offers {entry.focus}. {programme.what ?? "The programme is designed for students exploring this field and their next steps."}</p><p>At ASET, explore the knowledge and skills relevant to {group.subject}, supported by the department’s teaching and learning environment. Speak with admissions about the current curriculum and opportunities available for your batch.</p><p>Students can explore further learning and relevant career paths based on their qualifications, skills and the requirements of employers or professional bodies.</p><div className="bsc-facts"><div><span>PROGRAMME</span><strong>{programme.path ?? programme.name}</strong></div><div><span>DURATION</span><strong>{programme.duration}</strong></div><div><span>ELIGIBILITY</span><strong>{programme.eligibility.join(" / ")}</strong></div></div><p className="bsc-facts__note">Contact admissions for current eligibility, campus availability and course details.</p></div></div></section>
    <section className="bsc-learning bsc-section" aria-labelledby="programme-learning"><div className="bsc-wrap"><div className="bsc-section-head"><p className="bsc-eyebrow">YOUR LEARNING</p><h2 id="programme-learning">Explore the field,<br /> <em>build your skills.</em></h2><p>Develop a broader perspective on {group.subject} and the skills used in professional settings.</p></div><div className="bsc-learning__grid">{entry.learning.map((title, index) => { const LearningIcon = icons[index]; return <article key={title}><LearningIcon aria-hidden="true" /><h3>{title}</h3><p>{index === 0 ? `Build a foundation in ${title.toLowerCase()} and its place in the field.` : index === 1 ? `Explore the concepts and practices connected with ${title.toLowerCase()}.` : `Develop awareness of ${title.toLowerCase()} and its professional context.`}</p></article>; })}</div><p className="bsc-learning__note">Topics introduce the field; confirm the current syllabus and learning opportunities with the college.</p><p className="bsc-course-link"><a href={`/${department}#programmes`}>Explore all {group.subject} programmes</a></p></div></section>
    <section className="bsc-why bsc-section" aria-labelledby="programme-why"><div className="bsc-wrap bsc-why__grid"><div className="bsc-why__intro"><p className="bsc-eyebrow bsc-eyebrow--gold">THE ASET EXPERIENCE</p><h2 id="programme-why">Why study <em>at ASET?</em></h2><p>Connect your learning with the field you want to join.</p><a href="#practical">Explore learning at ASET <ArrowDownRight size={19} aria-hidden="true" /></a></div><div className="bsc-why__points" data-stagger="120"><article data-reveal="up"><span><BookOpen aria-hidden="true" /></span><div><h3>Learn beyond the textbook</h3><p>Explore concepts through the department’s learning environment.</p></div></article><article data-reveal="up"><span><Sparkles aria-hidden="true" /></span><div><h3>Discover the field</h3><p>Explore the wider professional context and opportunities.</p></div></article><article data-reveal="up"><span><GraduationCap aria-hidden="true" /></span><div><h3>Prepare for what comes next</h3><p>Develop confidence and plan your next steps with guidance from ASET.</p></div></article></div></div></section>
    {"beyond" in data ? <><LandingBeyond beyond={data.beyond} /><LandingCareers careers={data.careers} />{data.stories.length > 0 && <HomeStoriesSection stories={data.stories} className={department === "fire-safety" ? "hs--safety" : ""} />}{data.videos && data.videos.length > 0 && <LandingVideos videos={data.videos} />}<LandingPartners partners={data.partners} /></> : <><div id="practical">{schoolSections.map((section, i) => <SchoolSectionView key={i} section={section} />)}</div><LandingCareers careers={data.careers} /></>}
    <LandingAdmission admission={admission} /><HomeFaq items={faqs} /><HomeBlurWords />
    <JsonLd data={{ "@context":"https://schema.org", "@type":"Course", name:programme.full, description:intro, url:`${SITE_URL}/${department}/${entry.slug}`, provider:{"@type":"CollegeOrUniversity", name:site.name, url:SITE_URL} }} />
  </PageMain>;
}
export function departmentStaticParams(department: DepartmentKey) { return departments[department].entries.map(({slug}) => ({programme:slug})); }

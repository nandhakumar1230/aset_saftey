import type { Story } from "@/components/HomeStories";
import { img } from "./assets";

/**
 * Alumni testimonials, written and video, shared by the course pages (section 7) and the Placement page.
 * Quotes, names and companies follow the client's wireframe (fixes/oct19, "SECTION 7"); Sushmitha, Prasath,
 * Nirmal Kumar P and Firdhouse Ahamed are from ASET's college site, as the wireframe shows them. After the
 * wireframe's stories come the ones the site already had from ASET's Testimonial page (course, batch and
 * placement from there; their photos are small, so each is a portrait on a panel naming the company; the full
 * transcriptions of all 15 cards are in lib/placement/testimonials.ts). Videos are
 * the client's Drive "Testimonials - ASET" clips, re-encoded to 480p in public/assets/video (tm-*).
 */
export type Department = "aviation" | "logistics" | "safety";

export type VideoTestimonial = { title: string; src: string; poster: string };

const studio: [string, string] = ["rgb(226, 228, 233)", "rgb(196, 200, 210)"];
const video = (id: string, title: string): VideoTestimonial => ({
  title,
  src: `/assets/video/tm-${id}.mp4`,
  poster: `/assets/video/tm-${id}.webp`,
});

export const STORIES: Record<Department, Story[]> = {
  aviation: [
    {
      quote: "“ASET provided me with practical knowledge and valuable guidance that prepared me well for the professional world.”",
      name: "SUSHMITHA",
      org: "SpiceJet Limited",
      logo: img("co-spicejet"),
      photo: img("home-story-3"),
      tint: ["rgb(221, 237, 230)", "rgb(179, 207, 198)"],
    },
    {
      quote: "“My journey at ASET has been truly rewarding. The faculty and learning environment helped me grow with confidence.”",
      name: "B. PRASATH",
      org: "Akasa Air",
      logo: img("co-akasa"),
      photo: img("home-story-4"),
      tint: ["rgb(230, 221, 243)", "rgb(195, 180, 228)"],
    },
    {
      quote: "“My journey in aviation began with the strong foundation I received from my professional degree.”",
      name: "KASUKURTHI ARAVIND",
      org: "Air India SATS",
      logo: img("co-aisats"),
      photo: img("av-alumni-aravind"),
      tint: studio,
    },
    {
      quote: "“ASET gave me the foundation, and Air India Express gave me the opportunity to grow in aviation.”",
      name: "BRINDHA",
      org: "Air India Express",
      logo: img("co-aiexpress"),
      photo: img("av-alumni-brindha"),
      tint: studio,
    },
    {
      quote:
        "“My educational journey gave me the foundation, and my experience with Air India SATS is helping me grow with confidence in the aviation industry.”",
      name: "DEVA. P",
      org: "Air India SATS",
      logo: img("co-aisats"),
      photo: img("av-alumni-deva"),
      tint: studio,
    },
    {
      quote:
        "“My time at academic learning for the aviation industry, and working in cargo security is giving me the opportunity to apply what I learned in a real-world environment.”",
      name: "SYED ALI MUSTAFA",
      org: "Air India SATS",
      logo: img("co-aisats"),
      photo: img("av-alumni-syed"),
      tint: studio,
    },
    {
      quote:
        "“The college has a strong focus on hands-on learning, which has been incredibly beneficial in preparing me for the workforce.”",
      name: "C. SAINATH",
      org: "IndiGo · MBA (Aviation), 2022–23",
      photo: img("av-alumni-sainath"),
      portrait: { airline: "IndiGo" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
  ],
  logistics: [
    {
      quote:
        "“My MBA in Logistics & Shipping helped me understand the shipping industry from both operational and business perspectives. It strengthened my communication and industry knowledge, which are essential when working with clients.”",
      name: "ARUNACHALESAWARAN",
      org: "Vinayak Shipping Agencies",
      photo: img("lg-alumni-arunachalesawaran"),
      logo: img("lg-co-vsa"),
      tint: studio,
    },
    {
      quote:
        "“My MBA in Logistics & Shipping gave me a strong understanding of export processes and documentation. It helped me build confidence in handling shipping documents with greater accuracy and responsibility. Today, I apply those skills every day in my role as an Export Documentation Executive.”",
      name: "MEHARAJ S.",
      org: "Galleon Shipping Agencies Sdn Bhd",
      logo: img("co-galleon"),
      photo: img("lg-alumni-meharaj"),
      tint: studio,
    },
    {
      quote: "“The hands-on learning and career opportunities at ASET gave me the confidence to prepare for my future.”",
      name: "NIRMAL KUMAR P",
      org: "DHL Supply Chain Pvt Ltd",
      logo: img("co-dhl"),
      photo: img("home-story-2"),
      tint: ["rgb(243, 228, 218)", "rgb(222, 195, 180)"],
    },
    {
      quote: "“ASET gave me the right guidance and practical exposure to build my confidence and take the next step in my career.”",
      name: "FIRDHOUSE AHAMED",
      org: "Haesok Shipping Private Limited",
      logo: img("co-haesok"),
      photo: img("home-story-1"),
      tint: ["rgb(220, 227, 246)", "rgb(183, 195, 230)"],
    },
    {
      quote:
        "“My MBA in Logistics & Shipping gave me a clear understanding of how procurement and logistics work together. The course helped me develop a practical approach to sourcing, coordination, and movement of materials. These skills have been valuable in my current role as a Procurement & Logistics Executive.”",
      name: "VARSHA M.",
      org: "Planys Technology",
      photo: img("lg-alumni-varsha"),
      logo: img("lg-co-planys"),
      tint: studio,
    },
    {
      quote: "“I am thankful to all my faculties and management staffs for leading me and setting a great example.”",
      name: "T. SHAJAHAN",
      org: "Classic Manpower Operations Pvt Ltd · MBA (L&S), 2019–22",
      photo: img("lg-alumni-shajahan"),
      portrait: { airline: "Classic Manpower Operations" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“ASET College has been a game-changer for me. The learning environment is excellent, and the facilities are state-of-the-art.”",
      name: "B. KOUSALYA",
      org: "NRK Freight Forwarder · MBA (L&S), 2019–22",
      photo: img("lg-alumni-kousalya"),
      portrait: { airline: "NRK Freight Forwarder" },
      tint: ["rgb(28, 52, 94)", "rgb(14, 30, 60)"],
    },
  ],
  safety: [
    {
      quote:
        "“I believe this is a very good institution, for students to update their knowledge and settle well in their future career. I would personally like to thank all the faculty members and the placement team for the wonderful support, guidance, and drive provided throughout my studies. Once again, thank you very much”",
      name: "HAKKIM MAHMOOD B",
      org: "SPR City",
      photo: img("fs-alumni-hakkim"),
      logo: img("fs-co-sprcity"),
      tint: studio,
    },
    {
      quote:
        "“ASET College has created a wonderful opportunity for me. I have grown academically through industrial visits and various training programs. I sincerely thank the college management for providing this great opportunity. I am proud to study at this college.”",
      name: "GOPINATH S",
      org: "Tenneco Clean Air India Limited",
      photo: img("fs-alumni-gopinath"),
      logo: img("fs-logo-tenneco"),
      tint: studio,
    },
    {
      quote: "“The placement opportunities at our college are quite impressive and improve every year”",
      name: "S. PRATHEESH",
      org: "NTC Logistics Pvt Limited",
      photo: img("fs-alumni-pratheesh"),
      logo: img("lg-logo-ntc"),
      tint: studio,
    },
    {
      quote:
        "“I have been placed as a Safety Officer at SPR Construction through the campus placement drive. The college fulfilled its commitment by arranging on-campus placement in a reputed company with a good salary for freshers. I sincerely thank all the faculty members and the placement team for their continuous support and guidance.”",
      name: "J. JEEVA",
      org: "SPR Construction",
      photo: img("fs-alumni-jeeva"),
      logo: img("fs-logo-spr"),
      tint: studio,
    },
    {
      quote:
        "“This is one of the best college for learning safety. The teaching is good. Best classes and good infrastructure. And I get a job before completed my degree.”",
      name: "SANTHOSH KUMAR",
      org: "Green Wats Construction · B.Sc F&ISM, 2019–22",
      photo: img("fs-alumni-santhosh"),
      portrait: { airline: "Green Wats Construction" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote:
        "“This program provides a unique opportunity to learn various aspects of safety management and apply or observe them practically in the workplace.”",
      name: "V. CHIDAMBARAM",
      org: "JK Tyres · PG EHSM, 2017–18",
      photo: img("fs-alumni-chidambaram"),
      portrait: { airline: "JK Tyres" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“The faculty members were knowledgeable and supportive, and the curriculum was challenging and engaging.”",
      name: "AASHIL MOHAMMED",
      org: "Sri Pondy Fire & Safety Equipments · MBA (E&IS), 2019–22",
      photo: img("fs-alumni-aashil"),
      portrait: { airline: "Sri Pondy Fire & Safety" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote:
        "“This college gave me sweet memories, faithful friends and a sense of confidence to face the challenges and turbulence in life.”",
      name: "D. JAIGANESH",
      org: "Hyundai Glovis · PG DEH & SM, 2017–18",
      photo: img("fs-alumni-jaiganesh"),
      portrait: { airline: "Hyundai Glovis" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“The relationship between faculties and student is very cordial, which gave me an opportunity to excel in my area of interest.”",
      name: "S. SUNDAR",
      org: "Hariharan Const. · CC F&ISM, 2017–18",
      photo: img("pl-alumni-sundar"),
      portrait: { airline: "Hariharan Const." },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“Studying professional safety curriculum in ASET has widened my perspective and has given me an idea of the importance of Safety in today's day and age.”",
      name: "V. AMRITHRAM",
      org: "ACT Fibre Net · B.Sc F&ISM, 2017–18",
      photo: img("pl-alumni-amrithram"),
      portrait: { airline: "ACT Fibre Net" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“I like the friendly atmosphere here and the fact the Lecturers are really close to the students. They are also very motivational.”",
      name: "N. GOPINATH",
      org: "Asendas IT Park · PG & EHSM, 2017–18",
      photo: img("pl-alumni-gopinath"),
      portrait: { airline: "Asendas IT Park" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“All Two years were golden days that I will cherish throughout of my life because it gave me so many friends and best teachers.”",
      name: "E. SATHISH KUMAR",
      org: "Royal Enfield · PG EHSM, 2017–18",
      photo: img("pl-alumni-sathish-kumar"),
      portrait: { airline: "Royal Enfield" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“I had a great support from ASET faculty, both moral and strategic support. Practical labs with best assistants were always at the support for the student.”",
      name: "B. GIRI SHARAMA",
      org: "Tech India Ltd. · CC F&ISM, 2017–18",
      photo: img("pl-alumni-giri-sharama"),
      portrait: { airline: "Tech India Ltd." },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“The hands-on nature of the programs makes learning very accessible. It's a friendly atmosphere on campus and everyone has welcomed me with open arms.”",
      name: "G.B. GANESH",
      org: "KGS Enterprises · B.Sc F&ISM, 2017–18",
      photo: img("pl-alumni-ganesh"),
      portrait: { airline: "KGS Enterprises" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“I've felt at home at ASET College from the start and I'm happy I made the decision to come.”",
      name: "RAGURAJAN",
      org: "Apollo Tyres · CC F&ISM, 2017–18",
      photo: img("pl-alumni-ragurajan"),
      portrait: { airline: "Apollo Tyres" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
    {
      quote: "“During my study period I found the college to be the best for me as the trainers were able to deliver the best of education. Staff members were always ready to help.”",
      name: "S. SIVASAMY",
      org: "Royal Enfield · PG EHSM, 2017–18",
      photo: img("pl-alumni-sivasamy"),
      portrait: { airline: "Royal Enfield" },
      tint: ["rgb(200, 22, 29)", "rgb(140, 10, 16)"],
    },
  ],
};

// Order and grouping follow the wireframe's thumbnails (the parent's video opens the aviation row).
export const VIDEOS: Record<Department, VideoTestimonial[]> = {
  aviation: [
    video("lg-s", "A parent on ASET"),
    video("av-3", "Deva on ASET Aviation"),
    video("av-2", "Aviation student testimonial"),
    video("av-1", "MBA Airline & Airport Management testimonial"),
    video("av-4", "Sathya Priya on ASET Aviation"),
  ],
  logistics: [
    video("lg-1", "Janani on ASET Logistics"),
    video("lg-5", "Logistics student testimonial"),
    video("lg-3", "Logistics student testimonial"),
    video("lg-w", "Logistics alumnus testimonial"),
  ],
  safety: [
    video("fs-1", "Industrial safety alumnus testimonial"),
    video("fs-2", "Industrial safety alumnus testimonial"),
    video("fs-3", "Industrial safety alumnus testimonial"),
  ],
};

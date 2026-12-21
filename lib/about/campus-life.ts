import type { Card, Stat } from "./shared";

/** About / Campus Life (`/about/campus-life`): the wireframe's "campus life" page, verbatim. */

export const meta = {
  title: "Campus Life at ASET College | Fests, Labs, Library and Hostel",
  description:
    "Life at ASET: orientation and freshers, Rhythm Art Fest, industrial visits, sports, smart classrooms, library, hostel, hands-on labs and our PPE Laboratory in Chennai and Coimbatore.",
};

export const hero = {
  eyebrow: ["Campus life", "Chennai & Coimbatore"],
  title: ["Life at ASET: Where", "Learning Feels Alive"],
  lede: "At ASET, life isn’t just about attending classes and writing exams. It’s about discovering who you are, what you’re capable of and where you want to go. Some of the most important lessons come from experiences, people and moments you’ll never forget.",
  primary: { label: "Book a Campus Visit", href: "#counselling" },
  secondary: { label: "Explore Facilities", href: "#facilities" },
};

export const stats: Stat[] = [
  { value: "2", label: "Campuses: Chennai & Coimbatore" },
  // ⚑ in the wireframe.
  { value: "Rhythm Art Fest & Entbiz Art Fest", label: "Our annual cultural fest" },
  { value: "3", label: "Drone types and Jet engine in our labs" },
];

export const dayOne = {
  title: "It Starts From Day One",
  steps: [
    { n: "01", title: "Orientation & Welcome", text: "Your journey begins with a warm orientation and welcome programme, where everything feels new, exciting and full of possibilities." },
    { n: "02", title: "Fresher’s Party", text: "Very soon, the Fresher’s Party breaks the ice, and strangers turn into friends." },
    { n: "03", title: "And It Gets Better", text: "From there, campus life is always buzzing with energy, and things only get better." },
  ],
};

/** Cards that carry a photo from the gallery (about-g-<photo>). */
/** `reel`: the card plays this Instagram video instead of showing only its photo (the photo is its poster). */
export type PhotoCard = Card & { photo: string; alt: string; reel?: { id: string; path: "reel" | "p" } };
export type IconCard = Card & { icon: string };

export const routine = {
  title: "A Campus That Never Feels Routine",
  intro:
    "At ASET, there is always something happening. One day you might attend an expert lecture by an industry professional and gain real insight into your future career. Another day, you could be on an industrial visit, seeing how things work outside the classroom. And then there are the moments that bring everyone together, like festival celebrations, when the campus lights up with culture, colour and happiness.",
  cards: [
    {
      title: "Expert Lectures",
      text: "Hear from industry professionals and get real insight into your career.",
      photo: "expert-lectures",
      alt: "ASET Department of Aviation AERONEX stage event with industry guests and students",
      // ⚑ The client asked for "this video" here (28 Oct, p2) but its screenshot is a blank Instagram embed with no
      // link; this is the nearest Instagram link on that page. To confirm with the client.
      reel: { id: "Dd8_xZ1BZr0", path: "p" },
    },
    { title: "Industrial Visits", text: "See how industries actually work, beyond the classroom.", photo: "airport-tower", alt: "Aviation students on an airport visit" },
    { title: "Festival Celebrations", text: "Culture, colour and happiness bring the whole campus together.", photo: "onam-dance", alt: "Students dancing at the Pon Onam celebration" },
    {
      title: "International Educational Tours",
      text: "Global industry exposure and cultural learning trips like our Thailand student tour.",
      photo: "thailand-tour",
      alt: "ASET College students during the Thailand Day 04 international educational tour",
    },
    {
      title: "Annual Graduation Day",
      text: "Celebrating degree and diploma graduates stepping into aviation, safety and logistics careers.",
      photo: "graduation-day",
      alt: "ASET College graduates on stage at the 9th Annual Graduation Day ceremony",
    },
    {
      title: "Freshers Quest & Talent Showcase",
      text: "Welcoming new aviation, logistics and safety students with cultural performances and stage events.",
      photo: "freshers-quest",
      alt: "Students performing on stage during ASET College Freshers Quest",
    },
    {
      title: "Student Council & Leadership",
      text: "Elected student council members leading campus clubs, events and peer initiatives at ASET.",
      photo: "student-council",
      alt: "ASET College Student Council members investiture ceremony on stage",
    },
  ] as PhotoCard[],
};

export const talent = {
  title: "Where Talent Finds Its Stage",
  intro:
    "Not everyone shines in the same way, and ASET understands that. Events like Rhythm art fest, our cultural fest, give students space to express themselves through music, dance, art and performance. Add quiz competitions, talent shows and student events, and there is always a stage waiting for you.",
  cards: [
    // ⚑ in the wireframe.
    { title: "Rhythm Art Cultural Fest", text: "Music, dance, art and performance, where hidden talents come alive." },
    { title: "Quiz Competitions", text: "Test your knowledge and compete with your peers." },
    { title: "Talent Shows & Student Events", text: "Whatever your talent, there is a stage for it." },
  ] as Card[],
};

export const growth = {
  title: "Beyond Fun: Real Growth Happens Here",
  intro: "It is not just about enjoyment. It is about becoming better every day.",
  cards: [
    { title: "Career Counselling", text: "Understand your direction through guidance sessions." },
    { title: "Internships & Industry Exposure", text: "Gain confidence through real-world experience." },
    { title: "Leadership Activities", text: "Learn how to take responsibility and lead with yearly student council elections." },
    { title: "Blood Donation Camps", text: "Learn something deeper: how to give back to society." },
    { title: "Annual Student Council Elections", text: "Develop leadership, teamwork and decision-making skills through democratic student council elections conducted every year." },
    { title: "Aviation Expos & Industry Visits", text: "Explore the latest developments in aviation, aerospace and airport operations through aviation expos, exhibitions and industry visits." },
    { title: "International Summits & Global Delegations", text: "Interact with international delegates, foreign professionals and global industry experts through international summits and knowledge-sharing sessions." },
    { title: "HR Summits & Industry Conferences", text: "Gain insights into recruitment trends, human resource management, workplace expectations and emerging career opportunities through HR summits and professional conferences." },
    { title: "AI Summits & Emerging Technology Events", text: "Discover artificial intelligence, automation, digital transformation and future technologies through AI summits, seminars and technology conferences." },
    { title: "Career Guidance & Counselling", text: "Receive professional guidance, career planning support and expert advice to make informed decisions about your future." },
    { title: "Internships & Industry Exposure", text: "Gain practical workplace experience and understand real-world industry operations through internship opportunities and industry interactions." },
    { title: "Leadership & Personality Development", text: "Build confidence, communication, teamwork and interpersonal skills through student-led initiatives and campus activities." },
    { title: "Blood Donation & Social Responsibility Camps", text: "Develop compassion and social responsibility by participating in community outreach programmes and blood donation drives." },
    { title: "Guest Lectures & Expert Interactions", text: "Learn directly from industry leaders, aviation professionals, HR specialists and experienced academicians." },
    { title: "Seminars & Knowledge-Sharing Sessions", text: "Stay updated with the latest industry developments, professional practices and emerging employment trends." },
    { title: "National & International Industry Networking", text: "Build professional connections through interactions with corporate representatives, international delegates and industry experts." },
    { title: "Student Engagement & Cultural Activities", text: "Participate in campus celebrations, cultural programmes and collaborative activities that encourage creativity and teamwork." },
    { title: "Entrepreneurship & Innovation Activities", text: "Develop innovative thinking, problem-solving abilities and entrepreneurial skills through workshops and interactive sessions." },
    { title: "Professional Skill Development", text: "Strengthen presentation, interview, leadership and workplace communication skills to become confident, industry-ready professionals." },
  ] as Card[],
};

export const moments = {
  title: "Moments You’ll Always Remember",
  cards: [
    { title: "Cricket Tournaments", text: "Cheering with your team on the field. On Asportic sports events.", photo: "sports-team", alt: "A sports day team with their flag" },
    { title: "Student Trips", text: "Travelling with friends and making stories at every industrial visits and outbound trainings.", photo: "goa-basilica", alt: "Students on a trip to Goa" },
    { title: "Free In-flight Training", text: "Free In-Flight training from Chennai airport to Goa, Bangalore and other cities.", photo: "airport-luggage", alt: "Aviation students at the airport for in-flight training" },
  ] as PhotoCard[],
};

export const band = {
  eyebrow: "More than a college, it’s an experience",
  heading: "We don’t just prepare you for exams. We prepare you for life.",
  text: "From your first day on campus to the day you graduate, every experience is designed to shape you into someone confident, capable and ready for the world. Learning doesn’t just happen in classrooms. It happens everywhere.",
};

export const classrooms = {
  title: "Classrooms, Computer Lab and Centre for Excellence",
  quote: "“Teachers open the door, but you must enter by yourself.”",
  text: "**Smart classrooms.** Our well-furnished, airy, pollution-free classrooms are equipped with smart boards, e-learning tools and audio-visual teaching aids, creating an industry-standard learning environment. Classes are held in separate halls for every department, and classroom scheduling is coordinated by the ASET academic department.",
  checks: [
    "Highly motivated faculty",
    "High-tech learning atmosphere",
    "Air-conditioned classrooms",
    // ⚑ in the wireframe.
    "Compulsory English & Hindi",
    "Study material for every course",
    "World-class infrastructure",
    "Knowledge enrichment programme",
    "Discipline, grooming and outlook",
  ],
  cards: [
    {
      title: "Computer Lab",
      text: "Our computer classrooms develop specific business software expertise. Instructors help students master the technology skills their field needs and see how software supports gathering, analysing and presenting information for effective decisions.",
    },
    {
      title: "Centre for Excellence",
      text: "Prepares students with well-rounded awareness and knowledge of safety skills, personal development, business etiquette, grooming, presentation skills, workplace conduct and public awareness.",
    },
    {
      title: "Case Studies",
      text: "Real-world cases are delivered in class to help students analyse challenges in a simulated setting. Cases can be fact-driven with one correct answer, or context-driven with several solutions, guided by faculty.",
    },
  ] as Card[],
};

export const library = {
  title: "Library and Digital Resources",
  intro:
    "A library is the delivery room for the birth of ideas, a place where history comes to life. All ASET students are members of the library, and it is open from 10:00 AM to 4:00 PM on all working days.",
  cards: [
    { title: "Books & Non-Book Material", text: "Registered members can borrow books and non-book material for the prescribed period.", icon: "book" },
    { title: "Digital Library & Internet", text: "Library computers with internet access, filtering software and an acceptable-use policy.", icon: "monitor" },
    { title: "Quiet Study Space", text: "A silent, well-organised space for reading and focused study.", icon: "quiet" },
  ] as IconCard[],
};

export const hostel = {
  title: "Hostel Facilities: A Home Away from Home",
  intro:
    "ASET has separate hostels for students, where most students share a room with their peers. This builds closer friendships and strengthens social skills. Hostel rules are framed in line with local culture and traditions, so residents enjoy maximum freedom within a framework of clear guidelines, creating an atmosphere of friendship and peaceful co-existence. Students join from almost all corners of India, and hostel activities bring out the best in everyone and form a memorable part of student life.",
  cards: [
    { title: "Shared Rooms", text: "Most students share a room, encouraging community living and sharing.", icon: "bed" },
    // ⚑ in the wireframe.
    { title: "Mess & Meals", text: "South Indian vegetarian and non-vegetarian food, served buffet style in the mess. Hostellers take their meals in the mess.", icon: "meal" },
    // ⚑ in the wireframe.
    { title: "Group Medical Insurance", text: "Medical insurance is mandatory for hostel residents and arranged centrally as a group policy through New India Assurance Co. Ltd.", icon: "shield" },
    { title: "Medical Support", text: "A tie-up with nearby hospitals gives immediate medical support when needed.", icon: "medical" },
    { title: "Visitors", text: "Parents provide a list of authorised visitors. Visitors are allowed on holidays from 11:00 AM to 6:00 PM.", icon: "visitor" },
    { title: "Hostel Rules", text: "Hostel rules are followed strictly by all students. Full details are shared at admission.", icon: "rules" },
  ] as IconCard[],
};

export const labs = {
  title: "Hands-On Labs: Where Theory Meets Practice",
  intro:
    "As an **aviation institute in Chennai and Coimbatore** and a leading choice among **aviation course colleges in Coimbatore**, ASET gives students real equipment and working models to learn on, and our **logistics college in Chennai and Coimbatore** students train on scale models of warehouses and tankers.",
  cards: [
    { title: "Aviation & Engineering Lab", text: "Explore aircraft engines, engineering equipment and airport models." },
    { title: "Drone & RC Aircraft Zone", text: "Learn with training drones and remote-controlled aircraft models." },
    { title: "3D Printing & Prototyping", text: "Explore 3D printing through engineering prototypes and models." },
    { title: "Measurement & Electrical Instruments", text: "Practise using measurement tools and electrical instruments." },
    { title: "Logistics Miniatures", text: "Study scale models of warehouses, tankers and logistics operations." },
    { title: "Fire & Safety Equipment", text: "Train with fire extinguishers, safety helmets and protective equipment." },
  ] as Card[],
};

export type PpeGroup = { key: string; title: string; items: string[] };

export const ppe = {
  title: "Personal Protective Equipment (PPE) Laboratory",
  paras: [
    "The PPE Laboratory is a modern, industry-oriented training facility that gives students practical, hands-on experience in workplace safety and hazard protection. As a leading **fire and safety institute in Chennai and Coimbatore**, ASET has set up a fully equipped lab for anyone choosing a **fire and safety course in Chennai and Coimbatore** with practical training.",
    "Students learn hazard identification, risk assessment and the correct selection and use of protective equipment. They train on modern PPE used in construction, manufacturing, oil & gas, firefighting, chemical processing, electrical maintenance, welding and confined space operations, with practical demonstrations and safety drills that follow national and international safety standards. The lab bridges theoretical knowledge with real-time industrial safety practice, preparing students for professional roles in fire and industrial safety.",
  ],
  groups: [
    { key: "head", title: "Head Protection", items: ["Industrial safety helmets", "Protective caps", "Safety hoods", "Hard hats"] },
    { key: "eye", title: "Eye & Face Protection", items: ["Safety goggles", "Protective spectacles", "Face shields", "Industrial visors"] },
    { key: "hearing", title: "Hearing Protection", items: ["Ear muffs", "Ear plugs"] },
    {
      key: "respiratory",
      title: "Respiratory Protection",
      items: ["SCBA and SCUBA sets", "Respiratory and nose masks", "Air-purifying and air-supplying respirators", "Disposable respirators"],
    },
    { key: "hand", title: "Hand Protection", items: ["Industrial safety gloves", "Chemical-resistant gloves", "Barrier protection creams"] },
    {
      key: "body",
      title: "Body Protection",
      items: ["Chemical protective suits", "Disposable protective clothing", "Welding jackets and trousers", "Coveralls and aprons", "Thermal and cold-resistant wear"],
    },
    { key: "height", title: "Work at Height", items: ["Full body safety harness", "Fall arrest systems", "Lifelines and lanyards", "Safety nets and tool fall prevention nets"] },
    { key: "foot", title: "Foot Protection", items: ["Safety shoes", "Steel-toe safety boots", "Anti-slip footwear"] },
  ] as PpeGroup[],
};

export const cta = {
  title: "Come and Experience ASET",
  heading: "See campus life for yourself.",
  text: "Visit our Chennai or Coimbatore campus, meet our students and counsellors, and walk through the labs, library and hostel.",
};

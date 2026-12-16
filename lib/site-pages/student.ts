/**
 * Student (`/student/events`, `/student/alumni`). Sources: asetsafety.ac.in /student-life-events-aset/
 * ("Students Life at ASET") and /alumni/.
 */

export const events = {
  meta: {
    title: "Student Life & Events at ASET | ASET College",
    description:
      "Work hard, play hard: career counselling, orientation, freshers' party, parents' meet, festivals, the FUSION cultural festival, conferences, sports, student trips and exchange programmes at ASET.",
  },
  hero: {
    eyebrow: ["Student", "Students Life at ASET"],
    title: ["Work Hard,", "Play Hard"],
    lede: "At ASET Group of Institutions, we have a work-hard, play-hard philosophy. We know there’s much to learn in the classroom, but also recognize that you can learn valuable life lessons outside of the world. That’s why we want you to get involved in the campus. There’s a lot to do:",
    primary: { label: "See the events", href: "#events" },
    secondary: { label: "Campus Life", href: "/about/campus-life" },
  },
  quote:
    "As part of the Management’s commitment to its mission of nurturing students, in addition to the Departmental Seminars on emerging technologies, Expert Lectures, Industry Visits and internship programme, we have successfully initiated a Vibrant Events Calendar round the year, which make a positive difference in developing students in their journey from Admission to Graduation and beyond",
  calendar: {
    title: "Providing a Vibrant Campus Experience",
    // `photo` is an About-gallery photo (about-g-<photo>-sm.webp) of that kind of event, where we have one.
    items: [
      { title: "Career Counseling Event", photo: "guest-speaker", alt: "A guest speaker addressing students" },
      { title: "Orientation cum Welcome Programme", photo: "inauguration", alt: "Lighting the lamp at an inauguration" },
      { title: "Fresher’s Party", photo: "freshers-ramp", alt: "Students on the ramp at the freshers' party" },
      { title: "Parents’ Meet", photo: "class-hall", alt: "A full class hall" },
      { title: "Festival Celebration", photo: "onam-dance", alt: "Students dancing at the Onam celebration" },
      { title: "Cultural Festival (FUSION)", photo: "stage-dance", alt: "A dance performance on stage" },
      {
        title: "Academics – Industry Conference - Blood donation camp - quiz competition",
        photo: "blood-donation",
        alt: "Students at the blood donation camp",
      },
      { title: "Talent Shows - cricket tournament", photo: "sports-team", alt: "The ASET sports team" },
      { title: "Student Trips", photo: "goa-basilica", alt: "Students on a trip to Goa" },
      { title: "Leadership Activities", photo: "journal-conclave", alt: "Students at the journal conclave" },
    ],
  },
  exchange: {
    title: "Students Exchange Program",
    text: "ASET students on exchange programmes with universities in Thailand and Malaysia.",
    photo: {
      src: "sp-events-exchange",
      w: 896,
      h: 932,
      alt: "Students Exchange Program: ASET students at heritage sites and at Shinawatra University in Thailand, and at the International University and INTI in Malaysia.",
    },
  },
};

export const alumni = {
  meta: {
    title: "Alumni | ASET College",
    description: "The ASET Alumni Association: a lively network across India and abroad. Register as a member and keep your contact information up to date.",
  },
  hero: {
    eyebrow: ["Student", "Alumni"],
    title: ["A Strong, Lively", "Alumni Association"],
    lede: "ASET has a strong, lively alumni association that extends across the India & abroad. This thriving alumni network brings great value to everyone associated with ASET - from spreading awareness and recognition of the ASET brand to creating opportunities for and guiding current students.",
    primary: { label: "Register as an alumnus", href: "#alumni-form" },
    secondary: { label: "Placement", href: "/about/placement" },
  },
  welcomeQuote: "We truly believe that while the ASET experience begins on campus, it is enjoyed for the rest of one's life.",
  welcome:
    "The alumni association plays a major role in building long lasting relationships and creating camaraderie amongst a global community. With alumni spread over the world, ASET students can be assured of a warm welcome whenever they go.",
  photos: [
    { src: "sp-alumni-dubai", w: 600, h: 350, alt: "ASET Alumni Association, Dubai: alumni receiving mementos at the Dubai meet." },
    { src: "sp-alumni-sangamam", w: 600, h: 350, alt: "ASET Sangamam, Our Alumni Our Pride: a group photo of alumni at the Sangamam meet." },
  ],
  roles: [
    {
      title: "Lifelong learning",
      text: "ASET alumni contribute time, energy, and expertise to help the ASET fraternity grow, develop and prosper. The ASET alumni Association aims to facilitate lifelong learning through the exchange of ideas and knowledge. Alumni pool skills and apply available resources to enhance personal and career development for their members.",
    },
    {
      title: "Giving back",
      text: "The ASET culture has impacted how actively alumni contribute to their communities. This desire to share knowledge and skills beyond the workplace and family may very well stem from the many community and philanthropic activities they were exposed to as students at ASET. The alumni association has successfully been able to channelize resources for a greater good and no community outreach project is ever short of volunteers.",
    },
    {
      title: "A guidance cell",
      text: "The Association plans to setup guidance cell to aid the present and past students in the task of trying to give their future a definite and purposeful direction. The guidance cell, apart from assisting the placement cell, will also assist present students in availing project facilities in various industries in their area of interest.",
    },
  ],
  register:
    "To fulfil the above activities and proposals the association requires to establish a strong network amongst the alumni. All alumni of ACE are requested to register as members of the Alumni association and ensure their contact information is updated.",
};

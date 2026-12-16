import type { Department } from "@/lib/testimonials";

/**
 * The 16 testimonial cards on asetsafety.ac.in/testimonial/, transcribed from the card images (each card is a
 * JPG with the photo, name, course, batch, placement and quote baked in). The page shows 16 images, but the
 * 2018 card "testimoney-page-002" (V. Amrithram) appears twice, so there are 15 people. Wording is as on the
 * cards; only spacing and obvious slips are fixed: "&safety", "Applo Tyres", "faculty and stage", "Hariharan
 * Const.,", stray quotation marks. Photos are cropped from the cards (pl-alumni-*.webp).
 */
export type AlumniCard = {
  name: string;
  course: string;
  batch: string;
  company: string;
  quote: string;
  photo: string;
  dept: Department;
};

const photo = (slug: string) => `/assets/img/pl-alumni-${slug}.webp`;

export const ALUMNI: AlumniCard[] = [
  {
    name: "C. Sainath",
    course: "MBA (Aviation)",
    batch: "2022 – 2023",
    company: "Indigo",
    dept: "aviation",
    photo: photo("sainath"),
    quote:
      "The college has a strong focus on hands-on learning, which has been incredibly beneficial in preparing me for the workforce. Overall, I highly recommend ASET College to anyone looking for quality education and career opportunities. I also appreciated the opportunities for career development, including internships and networking events. Overall, I highly recommend ASET College to anyone looking for a top-notch education and a supportive community.",
  },
  {
    name: "T. Shajahan",
    course: "MBA – L&S",
    batch: "2019 – 2022",
    company: "Classic Manpower Operations Pvt Ltd",
    dept: "logistics",
    photo: photo("shajahan"),
    quote:
      "In my two years of competitive learning in “Aset College of science and technology”, I was able to learn lot in a practical manner and I was able upgrade and develop my skill set to be efficient and effective in the workplace. I am thankful to all my faculties and management staffs for leading me and setting a great example. I got selected for A JOB with CTC of 3 LAKHS.",
  },
  {
    name: "B. Kousalya",
    course: "MBA – L&S",
    batch: "2019 – 2022",
    company: "NRK Freight Forwarder",
    dept: "logistics",
    photo: photo("kousalya"),
    quote:
      "ASET College has been a game-changer for me. The faculty and staff are incredibly knowledgeable, dedicated, and supportive. They offer a wide range of programs that cater to different interests and career goals. The learning environment is excellent, and the facilities are state-of-the-art, providing students with the resources they need to succeed.",
  },
  {
    name: "Aashil Mohammed",
    course: "MBA (E&IS)",
    batch: "2019 – 2022",
    company: "Sri Pondy Fire & Safety Equipments Pvt Ltd",
    dept: "safety",
    photo: photo("aashil"),
    quote:
      "I attended ASET College for my undergraduate degree and had an exceptional experience. The faculty members were knowledgeable and supportive, and the curriculum was challenging and engaging. The campus environment was welcoming and inclusive, and there were plenty of resources available to help me succeed academically and personally.",
  },
  {
    name: "Santhosh Kumar",
    course: "B.Sc – F&ISM",
    batch: "2019 – 2022",
    company: "Green Wats Construction",
    dept: "safety",
    photo: photo("santhosh-kumar"),
    quote:
      "In Aset Institute of Technology coaching was very perfect & well trained faculty. So, I had a good knowledge about my course. This is one of the best college for learning safety. The all staffs are so kind and behave like a friend. The teaching is good. Best classes and good infrastructure. And I get a job before completed my degree. Thank to Aset",
  },
  {
    name: "S. Sundar",
    course: "CC – F&ISM",
    batch: "2017 – 2018",
    company: "Hariharan Const.",
    dept: "safety",
    photo: photo("sundar"),
    quote:
      "It gives me great pleasure to say with pride that I have completed my post-graduate diploma in environmental health & safety management from, ASET College. The relationship between faculties and student is very cordial, which gave me an opportunity to excel in my area of interest. The one year spent here were splendid and has helped me to grow better professionally & personally. I would like to thank ASET & all the faculties and staff for making me a “Better Person”.",
  },
  {
    name: "V. Amrithram",
    course: "B.Sc., F&ISM",
    batch: "2017 – 2018",
    company: "ACT Fibre Net",
    dept: "safety",
    photo: photo("amrithram"),
    quote:
      "Studying professional safety curriculum in ASET has widened my perspective and has given me an idea of the importance of Safety in today's day and age. The faculties and staff are very helpful and are always present to clear our doubts and to lead us in the right path. Having studied here for nearly two years, my interest in the subject has deepened.",
  },
  {
    name: "N. Gopinath",
    course: "PG & EHSM",
    batch: "2017 – 2018",
    company: "Asendas IT Park",
    dept: "safety",
    photo: photo("gopinath"),
    quote:
      "I like the friendly atmosphere here and the fact the Lecturers are really close to the students. We are very supported in our studies. Some of the Lecturers are really kind and their way of teaching is really interesting. They are also very motivational. We are enthused by the classes. My grades have gone up a lot as the classes are smaller here, so the Lecturers has more time to focus on each student.",
  },
  {
    name: "D. Jaiganesh",
    course: "PG DEH & SM",
    batch: "2017 – 2018",
    company: "Hyundai Glovis",
    dept: "safety",
    photo: photo("jaiganesh"),
    quote:
      "The campus is filled with positive energy and exuberance. My first visit left me awestruck after looking at the atmosphere of the college. The campus is full of limitless opportunities if you want to discover yourself. Besides that, this college gave me sweet memories, faithful friends and a sense of confidence to face the challenges and turbulence in life. Thanks to ASET.",
  },
  {
    name: "E. Sathish Kumar",
    course: "PG – EHSM",
    batch: "2017 – 2018",
    company: "Royal Enfield",
    dept: "safety",
    photo: photo("sathish-kumar"),
    quote:
      "I still remember the very first day of ASET but I don't want to recollect the last day of it because it will make me cry now. All Two years were golden days that I will cherish throughout of my life because it gave me so many friends and best teachers. And the moments with them will last lifetime. After coming to this campus only I came to know so many hidden qualities about me, just like ASET is my mother and I have grown up under its love. So only one word for My ASET.",
  },
  {
    name: "B. Giri Sharama",
    course: "CC – F&ISM",
    batch: "2017 – 2018",
    company: "Tech India Ltd.",
    dept: "safety",
    photo: photo("giri-sharama"),
    quote:
      "I currently work for Hyundai and I am an ex-student of ASET 2016 batch. I have lots of fond memories which I would never forget and will always cherish them. ASET gave me fame when I stood winner. I had a great support from ASET faculty, both moral and strategic support. They were always helpful at the eleventh hour in any condition. Practical labs with best assistants were always at the support for the student. Other than studies college helped me in extracurricular activities. The celebrating different festivals were also enjoyed a lot by me. Hope this institute produces great alumni in future.",
  },
  {
    name: "G.B. Ganesh",
    course: "B.Sc., F&ISM",
    batch: "2017 – 2018",
    company: "KGS Enterprises",
    dept: "safety",
    photo: photo("ganesh"),
    quote:
      "My experience ASET at College has been unforgettable from the start! The hands-on nature of the programs makes learning very accessible. It's a friendly atmosphere on campus and everyone has welcomed me with open arms. I've felt at home at ASET College from the start and I'm happy I made the decision to come",
  },
  {
    name: "Ragurajan",
    course: "CC – F&ISM",
    batch: "2017 – 2018",
    company: "Apollo Tyres",
    dept: "safety",
    photo: photo("ragurajan"),
    // The card carries the same quote as G.B. Ganesh's.
    quote:
      "My experience ASET at College has been unforgettable from the start! The hands-on nature of the programs makes learning very accessible. It's a friendly atmosphere on campus and everyone has welcomed me with open arms. I've felt at home at ASET College from the start and I'm happy I made the decision to come",
  },
  {
    name: "S. Sivasamy",
    course: "PG – EHSM",
    batch: "2017 – 2018",
    company: "Royal Enfield",
    dept: "safety",
    photo: photo("sivasamy"),
    quote:
      "For the last 2 years I have been a part of ASET, studying the Degree in industrial safety management. During my study period I found the college to be the best for me as the trainers were able to deliver the best of education. Staff members were always ready to help. I am happy to recommend everyone whoever is planning to make their future with ASET. “ASET offered a course which promised to lead me towards achieving my ambition”",
  },
  {
    name: "V. Chidambaram",
    course: "PG – EHSM",
    batch: "2017 – 2018",
    company: "JK Tyres",
    dept: "safety",
    photo: photo("chidambaram"),
    quote:
      "This program provides a unique opportunity to learn various aspects of safety management and apply or observe them practically in the workplace. The classes and assignments are rigorous and Professors are top-notch. Equal importance is placed on both soft and hard skills. Networking with classmates has opened up new career avenues for me. All in all, ASET is a highly recommended safety program for people looking for academic excellence and career growth.",
  },
];

export const DEPT_LABEL: Record<Department, string> = {
  aviation: "Aviation",
  logistics: "Logistics & Shipping",
  safety: "Fire & Industrial Safety",
};

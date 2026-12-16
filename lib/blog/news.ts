/**
 * News & Events (asetsafety.ac.in/news-events/): three posts, each a single poster. The source titles are just
 * "MOU", "2" and "1", so each card's title and text are transcribed from its poster; dates are the posts'
 * publication dates. Newest first. The Food Safety Awareness Programme (2026) is the client's own post (Website
 * corrections.pdf, 28 Oct 2026, p10): its full text, word for word, its poster and three event photos.
 */
export type NewsItem = {
  id: string;
  date: string;
  kind: string;
  title: string;
  /** The poster's text, transcribed. */
  text: string;
  img: string;
  w: number;
  h: number;
  source?: string;
  /** A full write-up: `text` is its first paragraph, `more` the rest (shown under "Read the full story"). */
  more?: string[];
  photos?: { img: string; w: number; h: number; alt: string }[];
};

export const news: NewsItem[] = [
  {
    id: "food-safety-awareness-programme-2026",
    date: "2026-09-16",
    kind: "Event",
    title: "ASET College Organises Food Safety Awareness Programme 2026",
    text: "ASET College of Science and Technology organised a Food Safety Awareness Programme on 16 September 2026 at the Dr. A.P.J. Abdul Kalam Auditorium, ASET Chennai Campus. The programme aimed to create awareness among students about food safety, food adulteration, hygienic food handling, nutritional awareness and responsible consumer practices. With the theme of safe food, healthy people and stronger communities, the event provided students with an opportunity to understand the importance of food safety in everyday life through expert guidance, practical demonstrations and interactive activities.",
    more: [
      "The programme was graced by distinguished food safety officials, including Dr. R. Kathiravan, Designated Officer, Food Safety Department, and Mr. R. Velavan, Food Safety Officer associated with Avadi City Municipal Corporation, Poonamallee Municipality and Poonamallee Block. Dr. Mageshwari from the Food Safety Department, Gummidipoondi, also participated as a resource person. The guests were warmly welcomed by the college management and faculty members, setting the stage for an informative and engaging educational experience.",
      "The event commenced with Tamil Thai Vazhthu and the ASET College Prayer Song, followed by the welcome address delivered by students of the Diploma in Fire and Industrial Safety programme. The sessions highlighted the significance of maintaining food quality, preventing contamination and identifying possible food adulteration. The invited officials shared valuable insights into food safety regulations, consumer responsibilities and the importance of checking product labels, packaging conditions, manufacturing and expiry dates, and FSSAI licence or registration details before purchasing food products.",
      "A major highlight of the programme was the practical demonstration of food adulteration awareness tests using commonly consumed products such as milk, chilli powder, pepper, cream biscuits, Gems and candy. These demonstrations helped students understand how preliminary checks can raise awareness about possible adulteration and why suspected cases require appropriate scientific testing for confirmation. The sessions also emphasised safe food storage, personal hygiene, clean utensils, proper food handling and the importance of purchasing food products from reliable sources.",
      "The programme further featured a traditional, natural and nutritional food exhibition, where students presented a variety of food preparations. The invited guests visited the food stalls, interacted with students and observed the ingredients, preparation methods and nutritional value of the displayed dishes. The exhibition encouraged students to appreciate traditional food practices, fresh ingredients and balanced nutrition while understanding the importance of hygiene and safety during food preparation and serving.",
      "In their addresses, the food safety officials emphasised the importance of public awareness and responsible consumer behaviour. Students were introduced to the role of the DART (Detect Adulteration with Rapid Test) initiative in spreading awareness about common food adulteration concerns. The speakers also explained the importance of proper food packaging, accurate labelling and appropriate procedures for reporting suspected adulterated or unsafe food. The sessions encouraged students to become food safety ambassadors and share their learning with their families and communities.",
      "The programme also included student-centred activities such as a reels competition, poster-making and a mime performance based on food safety concepts. These activities encouraged creativity, teamwork and effective communication while helping students convey important food safety messages in engaging ways. The distinguished guests were felicitated by the college representatives in recognition of their valuable presence, professional guidance and contribution to the programme.",
      "The Food Safety Awareness Programme 2026 was an enriching learning experience that connected classroom knowledge with practical applications. Through expert interactions, demonstrations, food exhibitions and student activities, ASET College reinforced the importance of safe food choices, hygienic practices and informed consumption. The programme concluded with a vote of thanks and the National Anthem, leaving students with a stronger understanding of their role in promoting safe food, healthy lives and a more informed society.",
    ],
    img: "news-food-safety",
    w: 800,
    h: 523,
    photos: [
      { img: "news-food-safety-1", w: 378, h: 560, alt: "A student speaking at the Food Safety Awareness Programme" },
      { img: "news-food-safety-2", w: 517, h: 506, alt: "A student presenting on preventing foodborne illness" },
      { img: "news-food-safety-3", w: 350, h: 560, alt: "A student presenting on food safety as our responsibility" },
    ],
  },
  {
    id: "rural-entrepreneurship-summit-2024",
    date: "2024-11-04",
    kind: "Event",
    title: "1st International Rural Entrepreneurship Summit 2024",
    text: "The Department of International Relations is organizing the 1st International Rural Entrepreneurship Summit 2024: 30+ delegates across the globe will participate, 30+ stalls @ college campus, 30+ rural entrepreneurship activities. On Friday, 08th November 2024 @ Dr. A. P. J. Abdul Kalam Auditorium.",
    img: "news-rural-summit",
    w: 1600,
    h: 2265,
    source: "https://www.asetsafety.ac.in/1-29/",
  },
  {
    id: "mou-multimedia-university-malaysia",
    date: "2024-10-07",
    kind: "MoU",
    title: "MoU with Multimedia University (MMU), Malaysia",
    text: "We are beyond thrilled to announce that the “ASET College of Science & Technology” & “Multimedia University (MMU)” signed MoU. Dr. Abdul Aziz Bin Ahmad, Director, Multimedia University (MMU) & Dr Mohamed A Rizwan, CEO, ASET College along with other dignitaries are present in the event at Multimedia University Malaysia.",
    img: "news-mou-mmu",
    w: 1600,
    h: 2000,
    source: "https://www.asetsafety.ac.in/news-events/2-23/",
  },
  {
    id: "mou-inti-international-university",
    date: "2024-09-30",
    kind: "MoU",
    title: "MoU with INTI International University, Malaysia",
    text: "We are beyond thrilled to announce that the “ASET College of Science & Technology” & “INTI International University” signed MoU. Prof. Dr. Goh Khang Wen, Pro Vice Chancellor, INTI International University & Dr Mohamed A Rizwan, CEO, ASET College along with other dignitaries are present in the event at INTI University Malaysia.",
    img: "news-mou-inti",
    w: 1600,
    h: 2263,
    source: "https://www.asetsafety.ac.in/news-events/mou/",
  },
];

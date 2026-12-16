/**
 * "Photos and videos" for the About pages: a curated set from the client's Drive folder (fixes/oct19,
 * "Photos and videos"), re-encoded to WebP at 1600px (lightbox) and 640px (grid) as about-g-*.webp, plus
 * short muted loop clips (about-v-*.mp4). Instagram links are the wireframe's, grouped under the same
 * categories as the photos (tracking parameters removed).
 */
export type GalleryCategory = "events" | "festivals" | "airport" | "visits" | "sports" | "ceremonies" | "campus";

export type GalleryItem = {
  slot: string;
  alt: string;
  cat: GalleryCategory;
  w: number;
  h: number;
  /** A muted loop clip (poster = the photo slot). */
  video?: string;
};

export const CATEGORIES: { key: GalleryCategory; label: string; instagram: { label: string; urls: string[] }[] }[] = [
  {
    key: "events",
    label: "Fests & events",
    instagram: [
      { label: "Freshers Day Celebrations", urls: ["https://www.instagram.com/reel/DSpdczrgTRv/"] },
      { label: "Student Council Elections", urls: ["https://www.instagram.com/reel/DTFlmkzkVR_/"] },
    ],
  },
  {
    key: "festivals",
    label: "Festivals",
    instagram: [
      {
        label: "Student Life at ASET (Pongal, Christmas, Iftar, Onam, Holi, etc.)",
        urls: [
          "https://www.instagram.com/reel/DVn7ns8E-Hw/",
          "https://www.instagram.com/reel/DVdtpb1k0yY/",
          "https://www.instagram.com/reel/DThkH7zEXnN/",
          "https://www.instagram.com/reel/DSrBjvGD2e_/",
          "https://www.instagram.com/reel/DOdkbyskTff/",
          "https://www.instagram.com/reel/DONXhdKEYlH/",
        ],
      },
    ],
  },
  {
    key: "airport",
    label: "Airport & in-flight",
    instagram: [
      { label: "Airport Inflight Training", urls: ["https://www.instagram.com/reel/DXCIXLkoPfC/"] },
      { label: "Aviation Club Ceremony", urls: ["https://www.instagram.com/reel/DSxFdlhERPC/"] },
      { label: "Aviation Students Expo", urls: ["https://www.instagram.com/reel/DNx1A3Y3gkt/"] },
      {
        label: "Aviation Students IV Feedback",
        urls: ["https://www.instagram.com/reel/DQHLM6JDw2j/", "https://www.instagram.com/reel/DSukI7gkfW9/"],
      },
    ],
  },
  {
    key: "visits",
    label: "Industrial visits & trips",
    instagram: [
      {
        label: "Industrial Visit",
        urls: ["https://www.instagram.com/reel/DP1IoRrkQ0x/", "https://www.instagram.com/reel/DVGbsX6kf0m/"],
      },
    ],
  },
  { key: "sports", label: "Sports", instagram: [{ label: "Sports Day", urls: ["https://www.instagram.com/reel/DU54FiRl4ud/"] }] },
  {
    key: "ceremonies",
    label: "Ceremonies & placements",
    instagram: [
      {
        label: "UG & PG Inauguration Day",
        urls: ["https://www.instagram.com/reel/DNGCsJKPbRN/", "https://www.instagram.com/reel/DMIVWt3SMSM/"],
      },
      {
        label: "Student Placement Record",
        urls: [
          "https://www.instagram.com/p/DUKae9ykfc0/",
          "https://www.instagram.com/p/DUHnjTGj9kc/",
          "https://www.instagram.com/p/DUU-IZdke4h/",
          "https://www.instagram.com/p/DUlPHy5jncX/",
        ],
      },
    ],
  },
  { key: "campus", label: "Campus & classroom", instagram: [] },
];

/** ASET's Instagram account as linked in the wireframe ("Recreational Activities"). */
export const INSTAGRAM_PROFILE = "https://www.instagram.com/aset_coimbatore";

const g = (slot: string, cat: GalleryCategory, alt: string, h: number, video?: string): GalleryItem => ({ slot, cat, alt, w: 1600, h, video });

export const GALLERY: GalleryItem[] = [
  g("freshers-lights", "events", "Freshers Quest 2026 on the main stage", 1067),
  g("airport-apron", "airport", "Aviation students in uniform on the airport apron beside an aircraft", 900),
  g("drone-crowd", "events", "Aerial view of students gathering outside the Chennai campus", 540, "about-v-drone-crowd"),
  g("onam-dance", "festivals", "Students performing a dance at the Pon Onam celebration", 900),
  g("goa-basilica", "visits", "Students on a trip to the Basilica of Bom Jesus, Goa", 1067),
  g("graduation-stage", "ceremonies", "Graduates on stage at ASET's 9th Annual Graduation Day", 1067),
  g("kho-kho", "sports", "A kho-kho match on the campus ground", 900),
  g("cadets-group", "campus", "Aviation students in uniform", 1067),
  g("freshers-dancers", "events", "Dancers on stage at the freshers' celebration", 1067),
  g("library", "campus", "Students reading in the college library", 540, "about-v-library"),
  g("delhi-lotus", "visits", "Students at the Lotus Temple, New Delhi", 1067),
  g("onam-mahabali", "festivals", "A student dressed as Mahabali for Onam", 900),
  g("freshers-ramp", "events", "Students on stage at Freshers Quest", 1067),
  g("chess", "sports", "Students playing chess", 900),
  g("airport-tower", "airport", "Aviation students lined up near the airport control tower", 1200),
  g("blood-donation", "events", "A student donating blood at the campus blood donation camp", 1067),
  g("thailand-exchange", "visits", "Students with the Thailand international exchange banner", 900),
  g("grooming", "campus", "Grooming session for aviation students", 900),
  g("inauguration", "ceremonies", "Inauguration Day on stage", 1067),
  g("onam-solo", "festivals", "A dancer at the Pon Onam 2K26 celebration", 900),
  g("sports-team", "sports", "A sports day team with their flag", 900),
  g("airport-terminal", "airport", "Students on an airport visit inside the terminal", 900),
  g("safety-mime", "events", "Fire and safety students performing a safety mime in high-visibility vests", 900),
  g("pine-forest", "visits", "Students on an outbound trip in a pine forest", 1067),
  g("mou", "ceremonies", "An MoU exchange with Narayana Business School", 540, "about-v-mou"),
  g("guest-speaker", "events", "A guest speaker addressing students", 1067),
  g("class-hall", "campus", "Aviation students in a training hall", 900),
  g("carrom", "sports", "A carrom game between students", 900),
  g("celebration", "festivals", "Students and staff at a campus celebration", 900),
  g("airport-luggage", "airport", "Aviation students with their luggage at the airport", 900),
  g("journal-conclave", "ceremonies", "ASET Journal of Management Science conclave", 1067),
  g("fire-demo", "campus", "A fire demonstration watched by students", 1067),
  g("delhi-gate", "visits", "Students at a heritage gateway in Delhi", 1067),
  g("freshers-walk", "events", "Students walking the ramp at Freshers Quest", 1067),
  g("throwball", "sports", "A throwball match on sports day", 900),
  g("airport-cadets", "airport", "Two aviation students at the airport", 900),
  g("graduation-hall", "ceremonies", "The hall at the 9th Annual Graduation Day", 1067),
  g("drone-campus", "campus", "Aerial view of the Chennai campus", 540, "about-v-drone-campus"),
  g("heritage-friends", "visits", "Friends on a heritage trip", 1067),
  g("food-safety", "campus", "Food Safety Awareness Program at ASET", 1067),
  g("stage-dance", "events", "A performance at the cultural fest", 900),
  g("pg-inauguration", "ceremonies", "PG Inauguration Day", 1067),
];

/** Image URLs for a gallery item: the grid size and the full size (a clip's slots are its poster). */
export function galleryImage(item: GalleryItem) {
  if (item.video) return { sm: `/assets/img/${item.video}.webp`, lg: `/assets/img/${item.video}.webp`, video: `/assets/video/${item.video}.mp4` };
  return { sm: `/assets/img/about-g-${item.slot}-sm.webp`, lg: `/assets/img/about-g-${item.slot}.webp` };
}

/** The six-photo strip, chosen per page; no strip repeats a page's hero photo. */
export const STRIPS = {
  overview: ["airport-apron", "onam-dance", "goa-basilica", "cadets-group", "kho-kho", "blood-donation"],
  campuses: ["drone-crowd", "grooming", "library", "class-hall", "fire-demo", "food-safety"],
} as const;


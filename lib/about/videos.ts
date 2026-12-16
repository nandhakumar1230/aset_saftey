import { site } from "@/lib/site";

/**
 * Campus Life videos (the client's corrections, 28 Oct 2026, p2: "add video sections from Instagram & YouTube").
 * YouTube: the 17 @asetcollege videos whose thumbnails the client showed (matched by agent2; thumbnails self-hosted
 * as cl-yt-<id>.webp). Instagram: the reels from the wireframe (fixes/oct19, titled as there) and the two posts the
 * client linked on p2. Instagram gives no thumbnails without its script, so each reel's poster is one of our own
 * campus photos of that kind of event (about-g-<poster>). Every video loads only when it is played.
 */
export type YouTubeVideo = { id: string; title: string };
export type Reel = { id: string; path: "reel" | "p"; title: string; poster: string };

export const YOUTUBE_CHANNEL = "https://www.youtube.com/@asetcollege";
export const INSTAGRAM_PROFILE = site.social.instagram;

export const youtube: YouTubeVideo[] = [
  { id: "HEXf1vjOC1k", title: "9th Annual Graduation Day: a glimpse of grand success" },
  { id: "dSuTnYtnBr0", title: "Students exploring AEDEX & Airport Expo, Delhi" },
  { id: "9ydjgvyXEws", title: "It's Election Time: the votes are in" },
  { id: "NKzerSfRNrg", title: "Vaayusastra Aerospace workshop: 5 hours, endless flight ideas" },
  { id: "RH-YGEfxoLo", title: "Rhythm Art Fest 2k26" },
  { id: "VkJqNyPtcXY", title: "Chennai ATC Visit: from classroom theory to radar screens" },
  { id: "IeZxzaR-Se0", title: "Zero to Cockpit Program: cleared for takeoff" },
  { id: "UrJfEN3kIu4", title: "A week of beginnings, learning and endless opportunities" },
  { id: "v4jg1m-Tw3s", title: "Stephen Zechariah at Rhythm Art Fest 2k26" },
  { id: "ZE8PtE1sVbo", title: "Thailand Day 04: fun & highlights" },
  { id: "8ZHUddmU9DI", title: "Life Style Life Quality மாறணுமா?" },
  { id: "4HPmAxF-syc", title: "Pondicherry airport visit" },
  { id: "tJrSftPu9Zs", title: "Thailand Episode 02: international student mobility programme" },
  { id: "SYPo0b1KrGU", title: "Thrive 2k26 Sports Day 1: Blue vs Red" },
  { id: "ailEmdOEo3g", title: "Thailand Day 01: international student mobility programme" },
  { id: "yX-zmO5Itu0", title: "Margazhi Utsavam: tradition and devotion" },
  { id: "5xwe0ElH8mY", title: "Wings India 2026: Asia's largest civil aviation event" },
];

export const reels: Reel[] = [
  { id: "DSpdczrgTRv", path: "reel", title: "Freshers Day Celebrations", poster: "freshers-walk" },
  { id: "DXCIXLkoPfC", path: "reel", title: "Airport Inflight Training", poster: "airport-cadets" },
  { id: "DNGCsJKPbRN", path: "reel", title: "UG & PG Inauguration Day", poster: "inauguration" },
  { id: "DMIVWt3SMSM", path: "reel", title: "UG & PG Inauguration Day", poster: "pg-inauguration" },
  { id: "DTFlmkzkVR_", path: "reel", title: "Student Council Elections", poster: "class-hall" },
  { id: "DU54FiRl4ud", path: "reel", title: "Sports Day", poster: "sports-team" },
  { id: "DSxFdlhERPC", path: "reel", title: "Aviation Club Ceremony", poster: "cadets-group" },
  { id: "DNx1A3Y3gkt", path: "reel", title: "Aviation Students Expo", poster: "airport-terminal" },
  { id: "DP1IoRrkQ0x", path: "reel", title: "Industrial Visit", poster: "airport-tower" },
  { id: "DVGbsX6kf0m", path: "reel", title: "Industrial Visit", poster: "airport-apron" },
  { id: "DQHLM6JDw2j", path: "reel", title: "Aviation Students IV Feedback", poster: "airport-luggage" },
  { id: "DSukI7gkfW9", path: "reel", title: "Aviation Students IV Feedback", poster: "delhi-gate" },
  { id: "DVn7ns8E-Hw", path: "reel", title: "Student Life at ASET", poster: "onam-dance" },
  { id: "DVdtpb1k0yY", path: "reel", title: "Student Life at ASET", poster: "celebration" },
  { id: "DThkH7zEXnN", path: "reel", title: "Student Life at ASET", poster: "onam-mahabali" },
  { id: "DSrBjvGD2e_", path: "reel", title: "Student Life at ASET", poster: "stage-dance" },
  { id: "DOdkbyskTff", path: "reel", title: "Student Life at ASET", poster: "onam-solo" },
  { id: "DONXhdKEYlH", path: "reel", title: "Student Life at ASET", poster: "freshers-lights" },
  { id: "De8gVJ3BZP8", path: "p", title: "ASET on Instagram", poster: "freshers-ramp" },
  { id: "Dd8_xZ1BZr0", path: "p", title: "ASET on Instagram", poster: "guest-speaker" },
];

export const youtubeEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const instagramEmbed = (r: Pick<Reel, "id" | "path">) => `https://www.instagram.com/${r.path}/${r.id}/embed/`;
export const instagramUrl = (r: Pick<Reel, "id" | "path">) => `https://www.instagram.com/${r.path}/${r.id}/`;

// Dil Raju Dreams: the platform, its people and its first film.
//
// Sources: dilrajudreams.com (home, team, register and terms pages); launch coverage in Gulte
// (28 June 2025), NTV English (29 June 2025), Telugu Times and Gulte (May 2025); Dil Raju's
// interview with The Hollywood Reporter India (31 October 2025); Gulte and 123Telugu on the
// Markandeya title glimpse (12 February 2026); the glimpse's own credit card; and the event
// videos on Dil Raju's official YouTube channel.

export const site = {
  name: "Dil Raju Dreams",
  short: "DRD",
  tagline: "Dream. Craft. Showcase.",
  line: "Empowering filmmakers to dream big.",
  description:
    "Dil Raju Dreams is producer Dil Raju's platform for new film talent. Writers, directors, actors, technicians and would-be producers register, share their work, and are mentored towards a first film.",
  /** Accounts live on this site (email and password); the policy is still on the original portal. */
  account: { register: "/register", login: "/login", home: "/account" },
  portal: {
    terms: "https://www.dilrajudreams.com/terms_and_conditions",
  },
  /** The team's address, shown on the site (the footer's contact link). */
  email: "admin@dilrajudreams.com",
  /** Where messages sent through the website's forms are delivered (for now; not shown on the site). */
  inbox: "subhashraj_k@lorvenaistudio.com",
  socials: [
    { label: "Instagram", handle: "@dilrajudreams", href: "https://www.instagram.com/dilrajudreams/" },
    { label: "X", handle: "@DilRajuDreams", href: "https://x.com/DilRajuDreams" },
  ],
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "Our story" },
  { href: "/crafts", label: "Crafts" },
  { href: "/upcoming", label: "Upcoming" },
] as const;

/** `credit` names who is in the photo: where we can, someone doing that craft on Markandeya. */
export type Craft = { key: string; name: string; ask: string; image?: string; credit?: string };

/** The crafts on the home page of dilrajudreams.com, each with what to bring. */
export const featuredCrafts: Craft[] = [
  { key: "director-writer", name: "Director & Writer", ask: "Bring the story you want to tell: a synopsis or a pitch deck.", image: "/images/bw/crafts/director-writer.jpg", credit: "Sistla VMK, director of Markandeya" },
  { key: "cinematographer", name: "Cinematographer", ask: "Show how you see: your previous work, or a pitch deck for the film in your head.", image: "/images/bw/crafts/cinematographer.jpg", credit: "Jagadish Varma Bhupathiraju, cinematographer of Markandeya" },
  { key: "producer", name: "Producer", ask: "Want to make films happen? Learn the producing side, with guidance from Dil Raju himself.", image: "/images/bw/crafts/producer.jpg", credit: "Dil Raju, producer since 2003" },
  { key: "music-director", name: "Music Director", ask: "Let us hear you: composition samples or original tunes.", image: "/images/bw/crafts/music-director.jpg", credit: "Hari S R, music director of Markandeya" },
  { key: "lyricist", name: "Lyricist", ask: "Share your lyrics, and the songs you hear in them.", image: "/images/bw/crafts/lyricist.jpg", credit: "In the audience at the launch, June 2025" },
  { key: "other", name: "Your craft", ask: "Is your craft missing here? Register anyway: there is room for every department of a film.", image: "/images/bw/crafts/other.jpg", credit: "Aspiring filmmakers at the launch, June 2025" },
];

/** Every craft you can register under. */
export const allCrafts = [
  "Writer & Director",
  "Cinematographer",
  "Producer",
  "Music Director",
  "Actor",
  "Lyricist",
  "Dialogue Writer",
  "CG Artist / VFX Supervisor",
  "Production Designer",
  "Marketing / Branding",
  "Editor",
  "Publicity Designer",
  "Other",
] as const;

/** What the platform offers, as dilrajudreams.com puts it. */
export const promises = [
  {
    heading: "Creative freedom",
    items: [
      { title: "Unrestricted expression", text: "Your way of telling a story is backed, not bent to fit." },
      { title: "Limitless innovation", text: "Room to experiment, and to try what hasn't been tried." },
    ],
  },
  {
    heading: "Industry mentorship",
    items: [
      { title: "Expert insights", text: "Hands-on advice from people who make films for a living." },
      { title: "Career development", text: "Help with the decisions, the network and the craft that a career is built on." },
    ],
  },
] as const;

export const quotes = {
  mentoring: { text: "Script selection will go through multiple stages, and we will mentor the selected individuals at every step.", by: "Dil Raju", at: "at the launch, June 2025" },
  chance: { text: "We're working on big-budget films right now, but we also want to give upcoming talent a chance.", by: "Dil Raju", at: "at the launch, June 2025" },
  everyone: { text: "Directors, producers, musicians, technicians, and actors can log into the website and send us their content.", by: "Dil Raju", at: "to The Hollywood Reporter India, October 2025" },
  producers: { text: "I am creating a roadmap for producers.", by: "Dil Raju", at: "to The Hollywood Reporter India, October 2025" },
  lucky: { text: "I got lucky with Life Is Beautiful, and it changed my life.", by: "Vijay Deverakonda", at: "at the launch, June 2025" },
} as const;

/** Where the platform stood in October 2025, in Dil Raju's words to The Hollywood Reporter India. */
export const progress = { ideas: 350, heard: 150, developing: 20, when: "October 2025" } as const;

/** The evening it opened. */
export const launch = {
  city: "Hyderabad",
  aspirants: "2,000+",
  team: 14,
} as const;

/** From the first idea to the first film. */
export const timeline = [
  { date: "May 2025", title: "The announcement", text: "Dil Raju announces a platform for new talent at a press meet in Hyderabad, and registrations open on dilrajudreams.com.", image: "/images/bw/launch/press-meet.jpg", video: "uGf3mj4nObo" },
  { date: "28 June 2025", title: "The launch", text: "Dil Raju and Sirish open Dil Raju Dreams with Vijay Deverakonda and Devi Sri Prasad, in front of more than 2,000 aspiring filmmakers.", image: "/images/bw/launch/stage.jpg", video: "wlmukyZupk8" },
  { date: "1 July 2025", title: "The doors open", text: "The team begins reading submissions, aiming to finalise its first project within the month.", image: "/images/bw/launch/aspirants.jpg" },
  { date: "October 2025", title: "350 ideas in", text: "Dil Raju says 350 story ideas have come in, 150 have been heard and 20 are being worked on.", image: "/images/bw/launch/audience-1.jpg" },
  { date: "12 February 2026", title: "Markandeya", text: "The first Dil Raju Dreams film is revealed with a title glimpse: Vikranth in and as Markandeya, directed by Sistla VMK.", image: "/images/markandeya/frame-021.jpg", video: "ryWpShUe1Jc" },
] as const;

/**
 * The house it comes from: directors whose first films Dil Raju produced. atWork: the director on
 * set (frames from making-of videos; sources in /images/directors/SOURCES.md), for the home reel.
 */
export const launchpad = [
  { director: "Sukumar", film: "Arya", year: 2004, poster: "/images/launchpad/arya.webp", atWork: ["/images/directors/sukumar-1.jpg", "/images/directors/sukumar-2.jpg"] },
  { director: "Boyapati Srinu", film: "Bhadra", year: 2005, poster: "/images/launchpad/bhadra.webp", atWork: ["/images/directors/boyapati-1.jpg", "/images/directors/boyapati-2.jpg"] },
  { director: "Bhaskar", film: "Bommarillu", year: 2006, poster: "/images/launchpad/bommarillu.webp", atWork: ["/images/directors/bhaskar-1.jpg", "/images/directors/bhaskar-2.jpg"] },
  { director: "Vamshi Paidipally", film: "Munna", year: 2007, poster: "/images/launchpad/munna.webp", atWork: ["/images/directors/vamshi-1.jpg", "/images/directors/vamshi-2.jpg"] },
  { director: "Srikanth Addala", film: "Kotha Bangaru Lokam", year: 2008, poster: "/images/launchpad/kotha-bangaru-lokam.webp", atWork: ["/images/directors/srikanth-1.jpg", "/images/directors/srikanth-2.jpg"] },
  { director: "Venu Yeldandi", film: "Balagam", year: 2023, poster: "/images/launchpad/balagam.webp", atWork: ["/images/directors/venu-1.jpg", "/images/directors/venu-2.jpg"] },
] as const;

/** Dil Raju's banners. */
export const family = [
  { name: "Sri Venkateswara Creations", since: "2003", text: "The production banner behind Dil, Arya, Bommarillu, Fidaa, Maharshi and Sankranthiki Vasthunam." },
  { name: "Dil Raju Productions", since: "2023", text: "Led by Harshith Reddy and Hanshitha Reddy, the home of Balagam." },
  { name: "Dil Raju Dreams", since: "2025", text: "The open door: new writers, directors, actors and technicians, and their first films." },
] as const;

/** Before you register: the gist of the portal's Disclaimer & Confidentiality Policy. */
export const goodToKnow = [
  "Your work stays yours: submitting it does not transfer ownership.",
  "Send only original work that you have the rights to.",
  "Register under your full legal name with a valid email; anonymous submissions aren't accepted.",
  "You must be of legal age. Younger contributors need a parent or guardian's consent.",
  "Submitting is voluntary, and doesn't oblige the team to use your work or pay for it unless that is agreed in writing.",
] as const;

/** Dil Raju with the stars and filmmakers he has worked with (the gallery on dilrajudreams.com). */
export const withTheStars = Array.from({ length: 14 }, (_, i) => `/images/bw/dil-raju/with-${String(i + 1).padStart(2, "0")}.jpg`);

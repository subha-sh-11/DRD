// Markandeya, Dil Raju Dreams' first film. Credits as on the title glimpse's closing card;
// the rest from Gulte and 123Telugu (12 February 2026) and the event videos on Dil Raju's
// official YouTube channel. The planned release is as announced, not a confirmed date.

export const markandeya = {
  title: "Markandeya",
  telugu: "మార్కండేయ",
  label: "Production No. 1",
  genre: "Mythological thriller",
  status: "In production",
  planned: "Mahashivaratri 2027 (planned)",
  glimpseDate: "12 February 2026",
  glimpse: "ryWpShUe1Jc",
  logline:
    "A young man, seemingly possessed, wakes among the dead. His mother tells him that bravery is the courage to overcome fear, and when everything seems lost, Lord Shiva comes to his rescue.",
  about:
    "Vikranth plays the title role in the banner's first film, a mythological thriller directed by newcomer Sistla VMK. The title glimpse, unveiled in Hyderabad in February 2026, drew praise for the scale of its visuals.",
  lead: { name: "Vikranth", role: "In & as Markandeya", note: "Known for Santhana Prapthirasthu" },
  credits: [
    { role: "Director", name: "Sistla VMK" },
    { role: "Director of Photography", name: "Jagadish Varma Bhupathiraju" },
    { role: "Music", name: "Hari S R" },
    { role: "Editor", name: "Phaneendra Nalagandla" },
    { role: "Dialogues", name: "Kalyan Raghav" },
    { role: "Art Director", name: "S. Ram Prasad" },
    { role: "VFX Supervisor", name: "Pradeep Pudi" },
    { role: "PRO", name: "GSK Media" },
  ],
  /** Frames from the title glimpse (letterbox removed). */
  frames: {
    shiva: "/images/markandeya/frame-021.jpg",
    trident: "/images/markandeya/frame-022.jpg",
    awake: "/images/markandeya/frame-023.jpg",
    fallen: "/images/markandeya/frame-004.jpg",
    torch: "/images/markandeya/frame-016.jpg",
    horse: "/images/markandeya/frame-017.jpg",
    fires: "/images/markandeya/frame-003.jpg",
    moon: "/images/markandeya/frame-002.jpg",
    title: "/images/markandeya/frame-024.jpg",
    titleTelugu: "/images/markandeya/frame-025.jpg",
  },
  poster: "/images/markandeya/title-glimpse.jpg",
  /** Speeches at the title-glimpse event. */
  event: [
    { id: "I1TemvRaLC0", who: "Dil Raju", what: "Producer", image: "/images/bw/dil-raju/journey-poster.jpg" },
    { id: "FAMdUM1jVaA", who: "Vikranth", what: "Hero", image: "/images/bw/markandeya/vikranth.jpg" },
    { id: "fE02XgrS36o", who: "Sistla VMK", what: "Director", image: "/images/bw/markandeya/sistla-vmk.jpg", position: "68% 50%" },
    { id: "b9KzvyXrWiI", who: "Hari S R", what: "Music director", image: "/images/bw/markandeya/hari-sr.jpg" },
    { id: "eEC8V7dYrns", who: "Jagadish Varma Bhupathiraju", what: "Director of photography", image: "/images/bw/markandeya/jagadish-varma.jpg", position: "30% 50%" },
  ],
} as const;

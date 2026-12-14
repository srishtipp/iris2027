export type EventCategory =
  | "Flagship"
  | "Management"
  | "Cultural"
  | "Activity"
  | "Sports";

export interface Event {
  id: string;
  title: string;
  category: EventCategory;
  image?: string;
  link?: string;
  prizePool?: number;
  teamSize?: string;
}

export const events2027: Event[] = [
  {
    id: "ashwamedha",
    title: "Ashwamedha",
    category: "Flagship",
    image: "/images/events2027/Ashwamedha.webp",
    link: "https://unstop.com/quiz/ashwamedha-a-legacy-leadership-competition-iris-2027-iim-indores-flagship-fest-iim-indore-1826688",
    prizePool: 75000
  },
  {
    id: "b2c",
    title: "B2C",
    category: "Management",
    image: "/images/events2027/B2C.webp",
    link: "https://unstop.com/competitions/b2c-the-marketing-case-competition-iris-2027-iim-indores-flagship-fest-iim-indore-1823667",
    prizePool: 60000
  },
  {
    id: "jigyasa",
    title: "Jigyasa",
    category: "Management",
    image: "/images/events2027/Jigyasa.webp",
    link: "https://unstop.com/quiz/jigyasa-iris-2027-iim-indore-1823675",
    prizePool: 60000
  },
  {
    id: "kalpavriksha",
    title: "Kalpavriksha",
    category: "Management",
    image: "/images/events2027/Kalpavriksha.webp",
    link: "https://unstop.com/competitions/kalpavriksha-the-social-business-plan-iris-2027-iim-indores-flagship-fest-iim-indore-1826572",
    prizePool: 60000
  },
  {
    id: "klueless",
    title: "Klueless",
    category: "Flagship",
    image: "/images/events2027/Klueless.webp",
    link: "https://unstop.com/events/klueless-treasure-hunt-iris-2027-indian-institute-of-management-iim-indore-mumbai-campus-1823678",
    prizePool: 15000
  },
  {
    id: "vishleshan",
    title: "Vishleshan",
    category: "Flagship",
    image: "/images/events2027/Vishleshan.webp",
    link: "https://unstop.com/competitions/vishleshan-the-data-analytics-competition-iris-2027-iim-indores-flagship-fest-iim-indore-1844811",
    prizePool: 75000
  },
  {
    id: "beyond-lines-article-writing",
    title: "Beyond Lines: Article Writing",
    category: "Activity",
    image: "/images/events2027/BeyondLines.webp",
    link: "https://unstop.com/competitions/beyond-lines-iris-2027-iim-indore-1826765",
    prizePool: 10000
  },
  {
    id: "statecraft",
    title: "Statecraft",
    category: "Management",
    image: "/images/events2027/Statecraft.webp",
    link: "https://unstop.com/competitions/statecraft-iris-2027-iim-indore-1826773",
    prizePool: 60000
  },
  {
    id: "hackwise",
    title: "Hackwise",
    category: "Management",
    image: "/images/events2027/Hackwise.webp",
    link: "https://unstop.com/p/hackwise-the-hackathon-event-iris27-iris-2027-iim-indore-1844967",
    prizePool: 60000
  },
  {
    id: "supply-chain-showdown",
    title: "Supply Chain Showdown",
    category: "Flagship",
    image: "/images/events2027/SupplyChainShowdown.webp",
    link: "https://unstop.com/p/supply-chain-showdown-the-supply-chain-event-iris27-iris-2027-iim-indore-1845029",
    prizePool: 75000
  },
  {
    id: "chain-reaction",
    title: "Chain Reaction",
    category: "Management",
    image: "/images/events2027/ChainReaction.webp",
    prizePool: 60000
  },
  {
    id: "prodwhiz",
    title: "ProdWhiz",
    category: "Management",
    image: "/images/events2027/Prodwhiz.webp",
    link: "https://unstop.com/p/prodwhiz-the-product-management-case-competition-iris27-iim-indore-1816854",
    prizePool: 60000
  },
  {
    id: "storylytics",
    title: "Storylytics",
    category: "Management",
    image: "/images/events2027/Storylytics.webp",
    link: "https://unstop.com/competitions/storylytics-iris27-iris-2027-iim-indores-flagship-fest-iim-indore-1806018"
  },
  {
    id: "drona-a-day-at-iim-indore",
    title: "Drona: A Day at IIM Indore",
    category: "Flagship",
    image: "/images/events2027/Drona.webp",
    link: "https://unstop.com/workshops-webinars/drona-a-day-at-iim-indore-iris27-iris-2027-iim-indores-flagship-fest-iim-indore-1845053"
  },
  {
    id: "distortion",
    title: "Distortion",
    category: "Cultural",
    image: "/images/events2027/Distortion.webp",
    link: "https://unstop.com/p/distortion-iris27-iim-indore-1816896",
    prizePool: 45000
  },
  {
    id: "laavanya",
    title: "Laavanya",
    category: "Cultural",
    image: "/images/events2027/Laavanya.webp",
    link: "https://unstop.com/p/laavanya-iris27-iris-2027-iim-indores-flagship-fest-iim-indore-1816891",
    prizePool: 45000
  },
  {
    id: "lasya",
    title: "Lasya",
    category: "Cultural",
    image: "/images/events2027/Lasya.webp",
    link: "https://unstop.com/events/lasya-iris-2027-iim-indores-flagship-fest-iim-indore-1816951",
    prizePool: 45000
  },
  {
    id: "voice-of-iris",
    title: "Voice of Iris",
    category: "Cultural",
    image: "/images/events2027/VoiceofIris.webp",
    link: "https://unstop.com/events/voice-of-iris-iris-2027-iim-indores-flagship-fest-iim-indore-1816948",
    prizePool: 45000
  },
  {
    id: "frame-shift",
    title: "Frame Shift",
    category: "Activity",
    image: "/images/events2027/FrameShift.webp",
    link: "https://unstop.com/events/frame-shift-iim-indore-1811559",
    prizePool: 15000
  },
  {
    id: "strumble-rumble",
    title: "Strumble Rumble",
    category: "Activity",
    image: "/images/events2027/StrumbleRumble.webp",
    prizePool: 15000
  },
  {
    id: "insight-edge",
    title: "Insight Edge",
    category: "Management",
    image: "/images/events2027/InsightEdge.webp",
    link: "https://unstop.com/competitions/insight-edge-the-economics-competition-iris-2027-iim-indores-flagship-fest-iim-indore-1825373",
    prizePool: 75000
  },
  {
    id: "nukkad-natak",
    title: "Nukkad Natak",
    category: "Cultural",
    image: "/images/events2027/NukkadNatak.webp",
    link: "https://unstop.com/events/nukkad-natak-iris-2027-iim-indores-flagship-fest-iim-indore-1825412",
    prizePool: 45000
  },
  {
    id: "battlegrounds-brawl-bgmi",
    title: "Battlegrounds Brawl: BGMI",
    category: "Activity",
    link: "https://unstop.com/o/0o58tQR?utm_medium=Share&utm_source=irisypgs65971&utm_campaign=Competitions",
    prizePool: 15000
  },
  {
    id: "jam-just-a-minute",
    title: "JAM (Just A Minute)",
    category: "Activity",
    image: "/images/events2027/Jam.webp",
    link: "https://unstop.com/o/dl3qkRH?utm_medium=Share&utm_source=irisypgs65971&utm_campaign=Competitions",
    prizePool: 10000
  },
  {
    id: "rhetorica-asian-parliamentary-debate",
    title: "Rhetorica Asian Parliamentary Debate",
    category: "Activity",
    image: "/images/events2027/Debate.webp",
    link: "https://unstop.com/o/A9puqrs?lb=NosMfPr&utm_medium=Share&utm_source=irisypgs65971&utm_campaign=Competitions",
    prizePool: 50000
  },
  {
    id: "sanrachna",
    title: "Sanrachna",
    category: "Management",
    image: "/images/events2027/Sanrachna.webp",
    link: "https://unstop.com/o/O7v6jXh?lb=NosMfPr&utm_medium=Share&utm_source=irisypgs65971&utm_campaign=Competitions"
  },
  {
    id: "bull-vs-bear",
    title: "Bull vs Bear",
    category: "Management",
    image: "/images/events2027/BullvsBear.webp",
    link: "https://unstop.com/o/A6xsm49?lb=NosMfPr&utm_medium=Share&utm_source=irisypgs65971&utm_campaign=Competitions"
  },
  {
    id: "management-matrix",
    title: "Management Matrix",
    category: "Management",
    image: "/images/events2027/ManagementMatrix.webp",
    link: "https://unstop.com/o/JZhCTRY?lb=NosMfPr&utm_medium=Share&utm_source=irisypgs65971&utm_campaign=Competitions"
  },
  {
    id: "kaun-banega-consultant",
    title: "Kaun Banega Consultant",
    category: "Management",
    image: "/images/events2027/KaunBanegaConsultant.webp",
    link: "https://unstop.com/o/holaAxO?lb=NosMfPr&utm_medium=Share&utm_source=irisypgs65971&utm_campaign=Competitions"
  },
  {
    id: "chanakya",
    title: "Chanakya",
    category: "Management",
    image: "/images/events2027/Chanakya.webp",
    prizePool: 60000
  },
  {
    id: "finance-league",
    title: "Finance League",
    category: "Management",
    image: "/images/events2027/FinanceLeague.webp",
    prizePool: 60000
  },
  {
    id: "foresight",
    title: "Foresight",
    category: "Management",
    image: "/images/events2027/Foresight.webp",
    prizePool: 60000
  },
  {
    id: "mantrana",
    title: "Mantrana",
    category: "Management",
    image: "/images/events2027/Mantrana.webp",
    prizePool: 60000
  },
  {
    id: "vyapar-sansad",
    title: "Vyapar Sansad",
    category: "Flagship",
    image: "/images/events2027/VyaparSansad.webp"
  },
  {
    id: "jagriti",
    title: "Jagriti",
    category: "Activity",
    image: "/images/events2027/Jagriti.webp",
    prizePool: 15000
  },
  {
    id: "bazinga",
    title: "Bazinga",
    category: "Activity",
    image: "/images/events2027/Bazinga.webp",
    prizePool: 5000
  },
  {
    id: "badminton-men",
    title: "Badminton (Men)",
    category: "Sports",
    image: "/images/events2027/BandmintonMen.webp"
  },
  {
    id: "badminton-women",
    title: "Badminton (Women)",
    category: "Sports",
    image: "/images/events2027/BandmintonWomen.webp"
  },
  {
    id: "basketball-men",
    title: "Basketball (Men)",
    category: "Sports",
    image: "/images/events2027/BasketballMen.webp"
  },
  {
    id: "basketball-women",
    title: "Basketball (Women)",
    category: "Sports",
    image: "/images/events2027/BasketballWomen.webp"
  },
  {
    id: "chess-men",
    title: "Chess (Men)",
    category: "Sports",
    image: "/images/events2027/ChessMen.webp"
  },
  {
    id: "chess-women",
    title: "Chess (Women)",
    category: "Sports",
    image: "/images/events2027/ChessWomen.webp"
  },
  {
    id: "cricket-men",
    title: "Cricket (Men)",
    category: "Sports",
    image: "/images/events2027/CricketMen.webp"
  },
  {
    id: "cricket-women",
    title: "Cricket (Women)",
    category: "Sports",
    image: "/images/events2027/CricketWomen.webp"
  },
  {
    id: "futsal-men",
    title: "Futsal (Men)",
    category: "Sports",
    image: "/images/events2027/FutsalMen.webp"
  },
  {
    id: "futsal-women",
    title: "Futsal (Women)",
    category: "Sports",
    image: "/images/events2027/FutsalWomen.webp"
  },
  {
    id: "swimming-men",
    title: "Swimming (Men)",
    category: "Sports",
    image: "/images/events2027/SwimmingMen.webp"
  },
  {
    id: "swimming-women",
    title: "Swimming (Women)",
    category: "Sports",
    image: "/images/events2027/SwimmingWomen.webp"
  },
  {
    id: "table-tennis-men",
    title: "Table Tennis (Men)",
    category: "Sports",
    image: "/images/events2027/TableTennisMens.webp"
  },
  {
    id: "table-tennis-women",
    title: "Table Tennis (Women)",
    category: "Sports",
    image: "/images/events2027/TableTennisWomens.webp"
  },
  {
    id: "volleyball-men",
    title: "Volleyball (Men)",
    category: "Sports",
    image: "/images/events2027/VollyballMen.webp"
  },
  {
    id: "volleyball-women",
    title: "Volleyball (Women)",
    category: "Sports",
    image: "/images/events2027/VollyballWomen.webp"
  }
];

import type { SummitEvent } from "@/lib/types";
import { committees } from "./committees";
import { isRegistrationLaunched } from "@/lib/pricing";

export const events: SummitEvent[] = [
  {
    slug: "athena-masterclass",
    title: "Athena Masterclass",
    subtitle: "Delegate Affairs India × Athena MUN • 4 Days. Zero to Best Delegate.",
    date: "17–20 December 2026",
    location: "Online • 4-Day Intensive Workshop",
    price: 500,
    description:
      "In collaboration with Delegate Affairs India — learn from Oxford & Harvard MUN champions (80+ MUNs per trainer on average) across 4 intensive days (17–20 Dec). Master speeches, POIs, Points of Order, research & compete in a Day 4 Mock Committee with real prizes.",
    longDescription:
      "Introducing Athena Masterclass, in collaboration with Delegate Affairs India (DAI) — a 4-day intensive workshop (17–20 December 2026) designed to take you from understanding the basics to mastering the art of being a standout delegate. Learn directly from Oxford & Harvard MUN champions averaging 80+ MUNs per trainer, and walk away with matter files, mentorship, a personal report card, and a shot at Day 4 cash prizes.",
    committees: [],
    features: [
      "In Collaboration with Delegate Affairs India (DAI) • 17–20 December 2026",
      "Learn from Oxford & Harvard MUN Champions (80+ MUNs per trainer on average)",
      "Day 1–3: Basics 101, Speeches, POIs, POOs, Research & Best Delegate Mindset",
      "Day 4: Final Mock Parliament or UN Committee of Your Choice with Real Prizes",
      "Matter Files, 1-on-1 Mentorship, E-Certificates & Personalized Report Card",
    ],
    team: [
      {
        id: "mc-team-1",
        name: "Devpreeti Mukherji",
        role: "Founder",
        image: "/devpreeti.jpeg",
        department: "Secretariat",
      },
      {
        id: "mc-team-2",
        name: "Aparna Sharma",
        role: "President",
        image: "/aparna-sharma.jpeg",
        department: "Secretariat",
      },
      {
        id: "mc-team-3",
        name: "Saanwi Gupta",
        role: "Secretary General",
        image: "/Saanwi.jpeg",
        department: "Secretariat",
      },
      {
        id: "mc-team-4",
        name: "Anushka Raj",
        role: "Director General",
        image: "/Anushka Raj.jpeg",
        department: "Secretariat",
      },
    ],
    registrationOpen: false,
  },
  {
    slug: "athena-wsdc",
    title: "Athena WSDC 2027",
    subtitle: "Think you can hold the floor? Prove it in January.",
    date: "January 2027",
    location: "Online (Virtual Championship)",
    description:
      "Athena WSDC is a World Schools format championship held completely online. Think you can hold the floor? Prove it in January — registrations open soon.",
    longDescription:
      "Athena WSDC 2027 brings the rigor and excitement of the World Schools Debating Championship (WSDC) format to an accessible, high-stakes online championship. Compete across prepared and impromptu motions with sharp Points of Information, structured team strategy, and experienced adjudication — all from wherever you are. Registrations open soon.",
    committees: [],
    features: [
      "Official World Schools Debating Championship (WSDC) Format",
      "100% Online Virtual Championship — Compete From Anywhere",
      "Prepared & Impromptu Motions With Structured Adjudication",
      "Comprehensive Speaker Feedback, Tabulation & Awards",
      "Registrations Opening Soon — January 2027",
    ],
    team: [
      {
        id: "wsdc-team-1",
        name: "Devpreeti Mukherji",
        role: "Founder",
        image: "/devpreeti.jpeg",
        department: "Secretariat",
      },
      {
        id: "wsdc-team-2",
        name: "Aparna Sharma",
        role: "President",
        image: "/aparna-sharma.jpeg",
        department: "Secretariat",
      },
      {
        id: "wsdc-team-3",
        name: "Saanwi Gupta",
        role: "Secretary General",
        image: "/Saanwi.jpeg",
        department: "Secretariat",
      },
      {
        id: "wsdc-team-4",
        name: "Anushka Raj",
        role: "Director General",
        image: "/Anushka Raj.jpeg",
        department: "Secretariat",
      },
    ],
    registrationOpen: false,
  },
  {
    slug: "athena-summit",
    title: "Athena Summit",
    subtitle: "Where Diplomacy Meets Excellence",
    date: "20–21 November 2026",
    location: "Day 1: Bishop Scott Sr. Sec. Girls' School • Day 2: CNLU, Patna",
    price: 1300,
    capacity: 500,
    description:
      "Project Athena's flagship summit bringing together 500+ delegates across 6 specialized committees — Day 1 at Bishop Scott Senior Secondary Girls' School, Patna & Day 2 at Chanakya National Law University (CNLU), Patna.",
    longDescription:
      "The Athena Summit offers an engaging conference designed for students and debaters who seek procedural clarity, informed discussion, and meaningful debate on pressing domestic and international issues. Convened across two prestigious campuses in Patna — Day 1 (20 November) at Bishop Scott Senior Secondary Girls' School and Day 2 (21 November) at Chanakya National Law University (CNLU) — across 6 committees spanning UN bodies, Indian parliamentary assemblies, state governance, and international press.",
    committees: committees.map((c) => c.id),
    brochureUrl: "/brochure/athena-summit.pdf",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Bishop+Scott+Senior+Secondary+Girls+School+Chanakya+Vihar+Colony+Jaganpura+Patna+800027&t=&z=15&ie=UTF8&iwloc=&output=embed",
    mapDirectionsUrl:
      "https://www.google.com/maps/search/?api=1&query=Bishop+Scott+Senior+Secondary+Girls+School+Chanakya+Vihar+Colony+Jaganpura+Patna+800027",
    features: [
      "Day 1 Venue: Bishop Scott Senior Secondary Girls' School, Patna",
      "Day 2 Venue: Chanakya National Law University (CNLU), Patna",
      "6 Specialized Assemblies & Entrepreneurship Startup Track",
      "500+ Delegates From Class 5 to 12 & University Delegations",
      "Official Valedictory Cultural Evening & Social Impact Mission",
    ],
    team: [
      {
        id: "high-table-1",
        name: "Devpreeti Mukherji",
        role: "Founder",
        image: "/devpreeti.jpeg",
        department: "Secretariat",
      },
      {
        id: "high-table-2",
        name: "Aparna Sharma",
        role: "President",
        image: "/aparna-sharma.jpeg",
        department: "Secretariat",
      },
      {
        id: "high-table-3",
        name: "Saanwi Gupta",
        role: "Secretary General",
        image: "/Saanwi.jpeg",
        department: "Secretariat",
      },
      {
        id: "high-table-4",
        name: "Anushka Raj",
        role: "Director General",
        image: "/Anushka Raj.jpeg",
        department: "Secretariat",
      },
      {
        id: "high-table-5",
        name: "Siddhant Gautam",
        role: "Chief Advisor",
        image: "/Siddhant.jpeg",
        department: "Advisory Board",
      },
      {
        id: "high-table-6",
        name: "Manav Mitra",
        role: "Advisor",
        image: "/manav-mitra.jpeg",
        department: "Advisory Board",
      },
      {
        id: "high-table-7",
        name: "Swara Sinha",
        role: "Advisor",
        image: "/Swara Sinha.jpeg",
        department: "Advisory Board",
      },
      {
        id: "usg-1",
        name: "Mangalam",
        role: "USG Technology",
        image: "/Mangalam - USG TECHNOLOGY.png",
        department: "USG",
      },
      {
        id: "usg-2",
        name: "Jigyasa Singh",
        role: "USG Outreach & Sponsorship",
        image: "/Jigyasa Singh - USG Outreach and Sponsorship.jpeg",
        department: "USG",
      },
      {
        id: "usg-3",
        name: "Anamika Jha",
        role: "USG Finance",
        image: "/Anamika jha - USG Finance.jpeg",
        department: "USG",
      },
      {
        id: "usg-4",
        name: "Soumya Verma",
        role: "USG Logistics",
        image: "/Soumya Verma - USG Logistics.jpeg",
        department: "USG",
      },
      {
        id: "usg-5",
        name: "Arya Jaiswal",
        role: "USG Social Media",
        image: "/Uttam - usg social media.jpeg",
        department: "USG",
      },
      {
        id: "usg-6",
        name: "Uttam",
        role: "USG Visual Media",
        image: "/Uttam - usg visual media.jpeg",
        department: "USG",
      },
      {
        id: "usg-7",
        name: "Syed Afnan Ahmad Salik",
        role: "Head of Campus Ambassadors",
        image: "/Syed Afnan ahmad salik- Head of Campus Ambassadors.jpeg",
        department: "USG",
      },
      {
        id: "usg-8",
        name: "Saanvi Singh",
        role: "USG Marketing",
        image: "/Saanvi Singh - USG marketing.jpeg",
        department: "USG",
      },
    ],
    registrationOpen: false,
  },
  {
    slug: "mun-picnic",
    title: "Athena MUN Picnic",
    subtitle: "Official notice: we're touching grass. 🌿",
    date: "11th October",
    time: "12:00 PM – 5:00 PM",
    location: "Energy Park, Patna",
    description:
      "Official notice: we're touching grass. 🌿 MUN picnic + training workshop by Eldr Education. Sponsors: all of us. Signatories: you, hopefully. No vetoes accepted.",
    longDescription:
      "Official notice: we're touching grass. 🌿 Project Athena invites you to the MUN Picnic + Training Workshop at Energy Park, Patna. Clause 1: Eat (potluck, 2 to 3 pm) • Clause 2: Play (games, obviously) • Clause 3: Network (be normal about it) • Clause 4: Learn (training by Eldr Education). 11th Oct · 12 to 5 pm · Energy Park. Sponsors: all of us. Signatories: you, hopefully. No vetoes accepted.",
    committees: [],
    price: 100,
    capacity: 100,
    features: [
      "Clause 1: Eat — Community Potluck (2:00 PM to 3:00 PM)",
      "Clause 2: Play — Interactive Diplomacy Games (obviously)",
      "Clause 3: Network — Connect with Fellow Delegates (be normal about it)",
      "Clause 4: Learn — Training Workshop by Eldr Education",
      "Official notice: we're touching grass 🌿 (No vetoes accepted)",
    ],
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Energy+Park+Patna&t=&z=15&ie=UTF8&iwloc=&output=embed",
    mapDirectionsUrl:
      "https://www.google.com/maps/search/?api=1&query=Energy+Park+Patna",
    team: [
      {
        id: "picnic-team-1",
        name: "Devpreeti Mukherji",
        role: "Founder",
        image: "/devpreeti.jpeg",
        department: "Secretariat",
      },
      {
        id: "picnic-team-2",
        name: "Aparna Sharma",
        role: "President",
        image: "/aparna-sharma.jpeg",
        department: "Secretariat",
      },
      {
        id: "picnic-team-3",
        name: "Saanwi Gupta",
        role: "Secretary General",
        image: "/Saanwi.jpeg",
        department: "Secretariat",
      },
      {
        id: "picnic-team-4",
        name: "Anushka Raj",
        role: "Director General",
        image: "/Anushka Raj.jpeg",
        department: "Secretariat",
      },
      {
        id: "picnic-team-5",
        name: "Siddhant Gautam",
        role: "Chief Advisor",
        image: "/Siddhant.jpeg",
        department: "Advisory Board",
      },
      {
        id: "picnic-team-6",
        name: "Manav Mitra",
        role: "Advisor",
        image: "/manav-mitra.jpeg",
        department: "Advisory Board",
      },
      {
        id: "picnic-team-7",
        name: "Swara Sinha",
        role: "Advisor",
        image: "/Swara Sinha.jpeg",
        department: "Advisory Board",
      },
    ],
    registrationOpen: false,
  },
];

export function getEventBySlug(slug: string): SummitEvent | undefined {
  return events.find((e) => e.slug === slug);
}

export function getLatestUpcomingEvent(): SummitEvent | undefined {
  return events[0];
}

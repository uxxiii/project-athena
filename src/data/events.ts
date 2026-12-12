import type { SummitEvent } from "@/lib/types";
import { committees } from "./committees";
import { isRegistrationLaunched } from "@/lib/pricing";

export const events: SummitEvent[] = [
  {
    slug: "athena-masterclass",
    title: "Athena Masterclass",
    subtitle: "4-Day MUN & Mock Parliament Intensive",
    date: "Registrations Open 17 December 2026",
    location: "4-Day Interactive Workshop",
    price: 500,
    description:
      "A 4-day intensive workshop taking you from 0 to 100 in UN & Indian Committees — speeches, POIs, POOs, research, Best Delegate mindset, and a live Day 4 Mock Parliament / UN Committee with real cash prizes & individual report cards.",
    longDescription:
      "Athena Masterclass is a structured 4-day training workshop designed to bridge the gap between first-time participants and Best Delegates. Across Days 1 to 3 you master UN & Indian committee procedure, speech-writing, Points of Information, Points of Order, and research. On Day 4, put everything into action in a Mock Parliament or UN Committee of your choice — with cash prizes, e-certificates, mentorship, and personalized report cards.",
    committees: [],
    features: [
      "Day 1: UN / Indian Committee Basics 101 (From 0 to 100)",
      "Day 2: UN / Indian Committees How To (Write Speeches, Ask POIs, Spot POO, Research)",
      "Day 3: The Difference Between a Best Delegate and a Regular Delegate",
      "Day 4: Mock Parliament / UN Committee of Your Choice with Real Prizes & Winners",
      "Indian & UN Matter Files, Guides, Mentorship & Individual Report Cards",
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
    registrationOpen: true,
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

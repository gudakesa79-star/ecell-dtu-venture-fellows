export interface StatItem {
  value: string;
  suffix: string;
  suffixTone: "gold" | "cyan";
  label: string;
}

export interface GuestItem {
  slug: string;
  name: string;
  shortRole: string;
  role: string;
  image: string;
  featuredInMarquee?: boolean;
}

export type SponsorCategory = "tech" | "startup" | "psu" | "consumer" | "media";

export interface SponsorItem {
  slug: string;
  name: string;
  image: string;
  tone: "dark" | "light" | "red";
  categories: SponsorCategory[];
  featuredInMarquee?: boolean;
}

export interface ResponsibilityItem {
  num: string;
  title: string;
  description: string;
  cadence: string;
  metric: string;
  status: "mandatory" | "bonus";
  badgeLabel: "MANDATORY" | "HIGH BONUS" | "GOLD / ELITE PATH";
  highlight?: boolean;
}

export type TierKey = "provisional" | "bronze" | "silver" | "gold" | "elite";

export interface TierDefinition {
  key: Exclude<TierKey, "provisional">;
  name: string;
  badge: string;
  min: number;
  max: number | null;
  nextName: string | null;
  nextMin: number | null;
  perks: string[];
}

export interface PointActivityRule {
  key: string;
  label: string;
  points: number;
  capType: "none" | "month" | "tenure" | "event";
  capCount?: number;
  capPoints?: number;
  description: string;
  tableNote: string;
  tone?: "default" | "muted" | "highlight";
}

export interface InitiativeItem {
  num?: string;
  badge?: string;
  title: string;
  description: string;
  featured?: boolean;
  wide?: boolean;
  image?: string;
}

export interface FlagshipEvent {
  name: string;
  subtitle: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface OfficialTaskCard {
  activity: string;
  tag: string;
  badgeTone: "cyan" | "gold" | "green";
  ptsLabel: string;
  title: string;
  cadence: string;
  description: string;
}

export const SITE = {
  brand: "E-Cell DTU",
  programName: "Venture Fellows",
  summitName: "E-Summit '27: Renaissance",
  tagline: "Where the known ends.",
  datesLabel: "5–7 FEB 2027",
  datesFull: "5th–7th February 2027",
  countdownIso: "2027-02-05T09:00:00+05:30",
  totalSeats: 250,
  email: "info@ecelldtu.com",
  phoneDisplay: "+91 95990 12314",
  phoneHref: "+919599012314",
  website: "https://ecelldtu.com/",
  websiteDisplay: "ecelldtu.com",
  eventsUrl: "https://ecelldtu.com/Events",
  instagram: "https://www.instagram.com/ecelldtu/",
  instagramHandle: "@ecelldtu",
  linkedin: "https://www.linkedin.com/company/ecelldtu/mycompany/",
  facebook: "https://www.facebook.com/ECellDTU",
  address: "Shahbad Daulatpur, Main Bawana Road, Delhi – 110042"
} as const;

export const HERO_STATS: StatItem[] = [
  { value: "17", suffix: "+", suffixTone: "gold", label: "Years of Legacy" },
  { value: "100K", suffix: "+", suffixTone: "cyan", label: "Students Impacted" },
  { value: "50", suffix: "+", suffixTone: "gold", label: "Startups Incubated" },
  { value: "₹15Cr", suffix: "+", suffixTone: "cyan", label: "Ecosystem Valuation" }
];

export const OLD_CA_POINTS = [
  "Raw copy-paste flyers dumped into muted WhatsApp groups",
  "Screenshot volume & fake email sign-ups rewarded",
  "1,500+ passive recruits with zero mentorship or pods",
  "Generic one-line participation PDF recruiters ignore",
  "Zero career outcomes or founder exposure after the fest"
];

export const NEW_FELLOW_POINTS = [
  "Unique EVF-XXXX attribution — real attendance & Round 1 submissions count",
  "Scout campus founders for India's Campus Startup Directory",
  "Capped at 250 Fellows with regional pods, Discord & live mentorship",
  "Automated, QR-verified Impact Dossier PDF backed by real metrics",
  "Priority resume shortlisting at DTU Startup Internship Fair (Silver+)"
];

export const RESPONSIBILITIES: ResponsibilityItem[] = [
  {
    num: "01",
    title: "Event Promotion & Outreach",
    description: "Share tailored event pitches with personalized context — never raw copy-paste — across relevant college groups and department boards.",
    cadence: "4–5 flagship campaigns",
    metric: "Click-to-registration conversion",
    status: "mandatory",
    badgeLabel: "MANDATORY"
  },
  {
    num: "02",
    title: "College-Level Engagement",
    description: "Act as E-Cell DTU's campus point-of-contact; answer peer FAQs on Blueprints, Startup Weekend, and the Startup Internship Fair.",
    cadence: "Ongoing (~1 hr/wk)",
    metric: "Curated campus group (15+ members)",
    status: "mandatory",
    badgeLabel: "MANDATORY"
  },
  {
    num: "03",
    title: "Social Media & Storytelling",
    description: "Create authentic LinkedIn commentary, founder takeaways, or campus Reels tied to E-Cell DTU initiatives using official tags.",
    cadence: "2 original posts / month",
    metric: "Comments, saves & editorial quality",
    status: "mandatory",
    badgeLabel: "MANDATORY"
  },
  {
    num: "04",
    title: "Entrepreneurship Scouting",
    description: "Discover student builders and early ideas on your campus and nominate them for E-Cell DTU's Campus Startup Directory.",
    cadence: "2+ verified profiles / quarter",
    metric: "Accepted Directory entries",
    status: "mandatory",
    badgeLabel: "MANDATORY"
  },
  {
    num: "05",
    title: "Verified Event Participation",
    description: "Convert genuinely interested peers into real attendees and Round 1 competitors using your personal code EVF-XXXX.",
    cadence: "Per major flagship event",
    metric: "Check-ins & Round 1 submissions",
    status: "mandatory",
    badgeLabel: "MANDATORY"
  },
  {
    num: "06",
    title: "Society Partnerships & MoUs",
    description: "Connect E-Cell DTU with your college E-Cell, Placement Cell, Enactus, or Tech Clubs for co-branded zero-cost Institutional MoUs.",
    cadence: "1–2 per tenure",
    metric: "Signed 1-page MoU (+150 pts)",
    status: "bonus",
    badgeLabel: "HIGH BONUS"
  },
  {
    num: "07",
    title: "Feedback & Student Insights",
    description: "Collect structured campus pulse feedback on desired workshop topics, speaker wishlists, and event friction points.",
    cadence: "Monthly 5-min pulse",
    metric: "On-time pulse + 5 survey peers",
    status: "mandatory",
    badgeLabel: "MANDATORY"
  },
  {
    num: "08",
    title: "On-Ground Campus Activations",
    description: "Host a 45-minute mini-workshop, pitch jam, founder watch-party, or E-Summit helpdesk on your home campus (kits provided).",
    cadence: "1 per tenure",
    metric: "25+ verified attendees (+250 pts)",
    status: "bonus",
    badgeLabel: "GOLD / ELITE PATH",
    highlight: true
  }
];

export const REWARD_PILLARS = [
  { num: "01", title: "Verified Impact Dossier", description: "An automated, recruiter-ready 1-page PDF signed by E-Cell DTU summarizing your attendees driven, MoUs signed, events hosted, and verification link." },
  { num: "02", title: "Internship Fair Fast-Track", description: "Priority resume shortlisting and interview consideration slots at the DTU Startup Internship Fair for active Silver+ Fellows." },
  { num: "03", title: "Founder & VC Access", description: "Closed-door AMAs, mentorship huddles with startup founders and team leads, plus direct features on E-Cell DTU's official handles." },
  { num: "04", title: "E-Summit VIP & Gala Passes", description: "Exclusive access to the National Venture Fellows Convention (Day-0/1 Conclave), VIP passes, and Founder Gala Lunch for top tiers." },
  { num: "05", title: "Premium Swag & Merch Crate", description: "Limited-edition Venture Fellows hoodies, tees, bottles, diaries, and curated E-Summit speaker kits unlocked at milestone tiers." },
  { num: "06", title: "Cash, Vouchers & Learning", description: "Performance-linked vouchers/stipend pools, free workshops, software/cloud credits, and signed Letters of Recommendation (LORs)." }
];

export const TIERS: TierDefinition[] = [
  {
    key: "bronze",
    name: "Bronze Fellow",
    badge: "BRONZE FELLOW",
    min: 100,
    max: 299,
    nextName: "Silver",
    nextMin: 300,
    perks: [
      "Official Venture Fellow LinkedIn Badge & EVF-XXXX code",
      "Verified Impact Dossier PDF with real metrics & verification link",
      "Access to Regional Pod, Discord community & Fellow Playbook",
      "Certificate of Fellowship & Pulse Report contributor credit"
    ]
  },
  {
    key: "silver",
    name: "Silver Fellow",
    badge: "SILVER FELLOW",
    min: 300,
    max: 549,
    nextName: "Gold",
    nextMin: 550,
    perks: [
      "Everything in Bronze + Priority Resume Shortlisting at DTU Startup Internship Fair",
      "Invite to National Venture Fellows Convention (E-Summit DTU Day 0/1)",
      "Closed-door Founder & VC AMAs with live Q&A access",
      "Featured shoutout eligible in 60-Sec Campus Founder Reels"
    ]
  },
  {
    key: "gold",
    name: "Gold Fellow",
    badge: "GOLD FELLOW",
    min: 550,
    max: 899,
    nextName: "Elite",
    nextMin: 900,
    perks: [
      "Everything in Silver + E-Summit DTU VIP Pass & Merch Crate",
      "On-Ground Campus Activation Kit & spotlight on @ecelldtu",
      "Performance-linked voucher / cash reward pool eligibility",
      "Software/learning tools & workshop credits as available"
    ]
  },
  {
    key: "elite",
    name: "Elite Fellow",
    badge: "ELITE FELLOW",
    min: 900,
    max: null,
    nextName: null,
    nextMin: null,
    perks: [
      "Everything in Gold + E-Summit Founder Gala Lunch Pass",
      "Signed Letter of Recommendation (LOR) from E-Cell DTU leadership",
      "National Convention stage felicitation & Top-5 EPL trophy contention",
      "Fast-track path to next-cycle Regional Cluster Lead / Campus Lead"
    ]
  }
];

export const POINT_RULES: PointActivityRule[] = [
  { key: "onboarding_sprint", label: "Onboarding Sprint Completion", points: 100, capType: "tenure", capCount: 1, description: "Quiz >=80% + Campus Map submitted (one-time)", tableNote: "Quiz >=80% + Campus Map · One-time" },
  { key: "free_event_attended", label: "Verified Free Event Registration (Attended)", points: 15, capType: "none", description: "EVF-XXXX code + Zoom/offline QR check-in (uncapped)", tableNote: "EVF-XXXX + check-in QR · Uncapped" },
  { key: "paid_comp_entry", label: "Verified Paid / Competition Team Entry", points: 40, capType: "none", description: "EVF-XXXX code + Round 1 deck submitted (uncapped)", tableNote: "EVF-XXXX + Round 1 deck · Uncapped" },
  { key: "raw_noshow", label: "Raw Registration (No-Show)", points: 2, capType: "event", capPoints: 40, description: "Registered via code only — max 40 pts per event (anti-farming)", tableNote: "Code only (anti-farming) · Max 40/event", tone: "muted" },
  { key: "original_post", label: "Original LinkedIn Post / IG Reel", points: 40, capType: "month", capCount: 2, description: "Original storytelling tagged @ecelldtu (max 2/month)", tableNote: "Original take, tagged @ecelldtu · Max 2/mo" },
  { key: "content_bonus", label: "High-Engagement Content Bonus", points: 30, capType: "month", capCount: 1, description: "1,500+ organic views or 25+ meaningful comments (max 1/month)", tableNote: "1,500+ views or 25+ comments · Max 1/mo" },
  { key: "startup_scouted", label: "Campus Startup / Builder Scouted", points: 50, capType: "month", capCount: 3, description: "Verified founder completes Directory form & confirms referral (max 3/month)", tableNote: "Founder submits & confirms ref · Max 3/mo" },
  { key: "society_mou", label: "Signed College Society MoU", points: 150, capType: "tenure", capCount: 2, description: "Official Society President email/MoU + co-branded post (max 2/tenure)", tableNote: "President email + co-branded post · Max 2/tenure" },
  { key: "on_ground_activation", label: "On-Ground Campus Activation (25+ Attendees)", points: 250, capType: "tenure", capCount: 2, description: "Geotagged photos + verified QR sheet of 25+ unique emails (max 2/tenure)", tableNote: "Geotagged photos + QR sheet · Max 2/tenure", tone: "highlight" },
  { key: "monthly_pulse", label: "Monthly Pulse Survey & Pod Call", points: 25, capType: "month", capCount: 1, description: "Submitted on time + attended monthly huddle (1/month)", tableNote: "On-time pulse + huddle · 1/mo" },
  { key: "peer_collab", label: "Peer Assist / Collaboration Bonus", points: 30, capType: "month", capCount: 1, description: "Co-hosting a cross-college session with another Fellow (max 1/month)", tableNote: "Cross-college co-hosted session · Max 1/mo" }
];

export const OFFICIAL_TASK_CARDS: OfficialTaskCard[] = [
  { activity: "free_event_attended", tag: "MANDATORY", badgeTone: "cyan", ptsLabel: "+15 / check-in", title: "Event Promotion & Outreach", cadence: "Per flagship campaign", description: "Share tailored event pitches with your unique referral link. Points count on real check-ins." },
  { activity: "paid_comp_entry", tag: "MANDATORY", badgeTone: "cyan", ptsLabel: "+40 / team", title: "Competition Team Conversions", cadence: "Blueprints / Startup Weekend", description: "Bring teams that register with your EVF-XXXX code and submit their Round 1 deck." },
  { activity: "original_post", tag: "MANDATORY", badgeTone: "cyan", ptsLabel: "+40 / post", title: "Original LinkedIn / IG Post", cadence: "2 posts / month", description: "Publish authentic founder takeaways or campus Reels tagged @ecelldtu (max 2/mo)." },
  { activity: "startup_scouted", tag: "MANDATORY", badgeTone: "cyan", ptsLabel: "+50 / startup", title: "Campus Startup Scouting", cadence: "2+ per quarter", description: "Nominate verified student startups/builders for E-Cell DTU's Campus Startup Directory." },
  { activity: "monthly_pulse", tag: "MANDATORY", badgeTone: "cyan", ptsLabel: "+25 / month", title: "Monthly Pulse & Pod Call", cadence: "Monthly (5-min)", description: "Complete your campus insight pulse form and attend the monthly regional pod huddle." },
  { activity: "peer_collab", tag: "BONUS", badgeTone: "gold", ptsLabel: "+30 / collab", title: "Cross-College Collaboration", cadence: "Max 1 / month", description: "Co-host a quick idea teardown or watch-party with a Fellow from another campus." },
  { activity: "society_mou", tag: "HIGH BONUS", badgeTone: "gold", ptsLabel: "+150 / MoU", title: "College Society Partner MoU", cadence: "Max 2 / tenure", description: "Connect E-Cell DTU with your college E-Cell, Enactus, or Tech Club for a 1-page MoU." },
  { activity: "on_ground_activation", tag: "GOLD / ELITE", badgeTone: "green", ptsLabel: "+250 / event", title: "On-Ground Campus Activation", cadence: "25+ verified attendees", description: "Host a 45-min mini-workshop, pitch jam, or founder watch-party on your home campus." }
];

export const INITIATIVES: InitiativeItem[] = [
  {
    badge: "FLAGSHIP CAPSTONE · E-SUMMIT DAY 0",
    title: "The National Venture Fellows Convention",
    description: "An exclusive 3-hour conclave on Day 0 / Day 1 of E-Summit DTU for Silver, Gold & Elite Fellows — featuring a private keynote, speed-networking with founders, a live Fellow pitch-off, trophies, and campus photography at DTU's OAT.",
    featured: true,
    image: "/assets/dtu-campus-day.jpg"
  },
  { num: "01", title: "Verified Impact Dossier", description: "Automated, data-backed 1-page portfolio PDF signed by E-Cell DTU with verification link — built for placement and internship interviews." },
  { num: "02", title: "“Anti-Fluff” Pulse Report", description: "Co-author an annual whitepaper from 3,000+ Gen-Z student responses on startups, AI tools, and side hustles. Top contributors credited as Research Contributors." },
  { num: "03", title: "60-Sec Campus Founder Reels", description: "Interview quirky campus hustlers and student builders with a 3-question script. Top 2 Reels every week publish as Instagram Collabs on @ecelldtu." },
  { num: "04", title: "Entrepreneurship Premier League", description: "A 6-month college-vs-college national league table uniting Fellows, societies, and competing teams. Top 5 colleges win institutional trophies at E-Summit DTU." },
  {
    num: "05",
    title: "Annual “State of Campus Innovation” Ranking & Awards",
    description: "An objective annual spotlight recognizing India's most entrepreneurial undergrad campuses across Tech, Commerce/Arts, and Emerging tiers — announced at the E-Summit DTU Closing Ceremony with official digital badges for winning colleges.",
    wide: true
  }
];

export const FLAGSHIP_EVENTS: FlagshipEvent[] = [
  { name: "E-Summit DTU", subtitle: "North India's Largest Summit" },
  { name: "Blueprints", subtitle: "National B-Plan" },
  { name: "Startup Weekend", subtitle: "54-Hr Build Sprint" },
  { name: "Execute Hack", subtitle: "Builder Hackathon" },
  { name: "Startup Internship Fair", subtitle: "Hiring & Fast-Track" }
];

export const SELECTION_STEPS = [
  { badge: "STAGE 01 · 4 MINS", title: "Smart Application Form", description: "Basics, campus footprint, 2 scenario questions that cut through AI copy-paste, and an optional 60-second vertical video pitch.", weight: "60 pts weight", highlight: false },
  { badge: "STAGE 02 · 15 MINS", title: "Async Micro-Task", description: "Shortlisted applicants name 2 real student-run projects/startups on campus + 1 society president they can intro to E-Cell DTU.", weight: "40 pts weight · Group call for Cluster Leads only", highlight: false },
  { badge: "DAY 1–10 · LIVE", title: "Onboarding Sprint", description: "Join your Regional Pod & Discord, attend Kickoff Orientation, finish the Campus Map + quiz (>=80%) to activate EVF-XXXX.", weight: "+100 Starter Points Live", highlight: true }
];

export const COHORT_MIX = [
  { key: "A", pct: 40, label: "40% Delhi-NCR Core", description: "DU North & South (SRCC, St. Stephen's, Hindu, Hansraj, LSR, SSCBS), NSUT, IIIT-Delhi, IGDTUW, JMI, Ashoka, Shiv Nadar, Amity, MAIT, MSIT & more." },
  { key: "B", pct: 30, label: "30% Pan-India Premier", description: "IITs, NITs, IIITs, BITS, VIT, Manipal, SRM, NMIMS, Christ, Symbiosis, and St. Xavier's." },
  { key: "C", pct: 30, label: "30% High-Hunger Emerging", description: "Tier-2/3 state universities and private engineering/BBA colleges with massive execution energy." }
];

export const FAQS: FaqItem[] = [
  { question: "Who is eligible to apply?", answer: "All non-DTU undergraduate and postgraduate students across India (any branch, any year). We especially love 1st–3rd year students active in clubs, societies, hostels, or campus builder communities." },
  { question: "How much time does it take? What about semester exams?", answer: "Expect roughly 3–4 hours per week on average. The application explicitly asks for your upcoming mid-sem exam month so we can build in exam-friendly pauses — academics come first." },
  { question: "How is the Verified Impact Dossier different from a certificate?", answer: "Generic certificates only say you participated. Your 1-page Impact Dossier pulls your real, verified metrics (attendees checked in, competition decks submitted, startups scouted, MoUs signed, final tier) with a scannable verification link you can put directly on your CV or LinkedIn." },
  { question: "What's the difference between a Venture Fellow and a Regional Cluster Lead?", answer: "Campus Venture Fellows lead outreach, scouting, and activations on their home campus. Regional Cluster Leads require prior leadership proof (plus a short 10-min rapid group interview) and help coordinate a pod of campuses in their region." },
  { question: "How do you stop people from faking sign-ups or spamming groups?", answer: "Raw no-show registrations earn just +2 pts and are strictly capped at 40 pts per event. Major points only unlock on verified check-ins (QR/Zoom), submitted Round 1 decks, founder-confirmed directory entries, and official signed MoUs." },
  { question: "My college already has an E-Cell or club. Can we partner directly?", answer: "Yes! We offer a zero-cost 1-page Institutional Partner MoU unlocking co-branded workshops, founder AMAs, E-Summit delegation perks, and Startup Directory spotlights. Use the Partner Your College Society button to start a quick intro." }
];

export const GUESTS: GuestItem[] = [
  { slug: "ashneer-grover", name: "Ashneer Grover", shortRole: "Shark Tank India", role: "Shark, Shark Tank India", image: "/assets/guests/ashneer-grover.jpg", featuredInMarquee: true },
  { slug: "alakh-pandey", name: "Alakh Pandey", shortRole: "PhysicsWallah", role: "Founder, PhysicsWallah", image: "/assets/guests/alakh-pandey.jpg", featuredInMarquee: true },
  { slug: "rohit-chadha", name: "Rohit Chadha", shortRole: "ZEE Group", role: "CEO, ZEE Group", image: "/assets/guests/rohit-chadha.jpg", featuredInMarquee: true },
  { slug: "ankur-warikoo", name: "Ankur Warikoo", shortRole: "Author & Founder", role: "Author & Entrepreneur", image: "/assets/guests/ankur-warikoo.jpg", featuredInMarquee: true },
  { slug: "viraj-bahl", name: "Viraj Bahl", shortRole: "Veeba", role: "Founder, Veeba", image: "/assets/guests/viraj-bahl.jpg", featuredInMarquee: true },
  { slug: "vijay-shekhar-sharma", name: "Vijay Shekhar Sharma", shortRole: "Paytm", role: "Founder & CEO, Paytm", image: "/assets/guests/vijay-shekhar-sharma.jpg", featuredInMarquee: true },
  { slug: "bipin-kaul", name: "Bipin Kaul", shortRole: "Paytm", role: "CEO, Paytm", image: "/assets/guests/bipin-kaul.jpg", featuredInMarquee: true },
  { slug: "kiran-bedi", name: "Kiran Bedi", shortRole: "Former LG & IPS", role: "Former LG & IPS", image: "/assets/guests/kiran-bedi.jpg", featuredInMarquee: true },
  { slug: "vinod-dham", name: "Vinod Dham", shortRole: "Pentium Chip", role: "Founder of the Pentium Chip", image: "/assets/guests/vinod-dham.jpg", featuredInMarquee: true },
  { slug: "nikhil-kamath", name: "Nikhil Kamath", shortRole: "Zerodha", role: "Co-founder, Zerodha", image: "/assets/guests/nikhil-kamath.jpg", featuredInMarquee: true },
  { slug: "raj-shamani", name: "Raj Shamani", shortRole: "Figuring Out", role: "Host, Figuring Out · Forbes 30U30", image: "/assets/guests/raj-shamani.jpg", featuredInMarquee: true },
  { slug: "parul-gulati", name: "Parul Gulati", shortRole: "Nish Hair", role: "Founder, Nish Hair & Actor", image: "/assets/guests/parul-gulati.jpg", featuredInMarquee: true },
  { slug: "amit-bhadana", name: "Amit Bhadana", shortRole: "20M+ YouTube", role: "Creator & Actor · 20M+ YT Subs", image: "/assets/guests/amit-bhadana.jpg", featuredInMarquee: true },
  { slug: "barkha-singh", name: "Barkha Singh", shortRole: "Actor & Creator", role: "Actor & Creator · 2.8M+ IG", image: "/assets/guests/barkha-singh.jpg", featuredInMarquee: true },
  { slug: "samay-raina", name: "Samay Raina", shortRole: "Comedian & Creator", role: "Stand-Up Comedian & Creator", image: "/assets/guests/samay-raina.jpg", featuredInMarquee: true }
];

export const ALSO_FEATURED_GUESTS = [
  "Abhishek Upmanyu",
  "Kenny Sebastian",
  "Rahul Dua",
  "Biswa Kalyan Rath",
  "Gaurav Kapoor",
  "Nikhita Gandhi"
];

export const SPONSORS: SponsorItem[] = [
  { slug: "google-startups", name: "Google for Startups", image: "/assets/sponsors/google-startups.png", tone: "dark", categories: ["tech", "startup"], featuredInMarquee: true },
  { slug: "adobe", name: "Adobe", image: "/assets/sponsors/adobe.png", tone: "dark", categories: ["tech"], featuredInMarquee: true },
  { slug: "aws", name: "AWS", image: "/assets/sponsors/aws.png", tone: "dark", categories: ["tech"], featuredInMarquee: true },
  { slug: "techstars", name: "Techstars", image: "/assets/sponsors/techstars.png", tone: "dark", categories: ["startup"], featuredInMarquee: true },
  { slug: "bosch", name: "Bosch", image: "/assets/sponsors/bosch.png", tone: "dark", categories: ["tech"], featuredInMarquee: true },
  { slug: "autodesk", name: "Autodesk", image: "/assets/sponsors/autodesk.png", tone: "light", categories: ["tech"], featuredInMarquee: true },
  { slug: "oneplus", name: "OnePlus", image: "/assets/sponsors/oneplus.png", tone: "dark", categories: ["tech", "consumer"], featuredInMarquee: true },
  { slug: "geeksforgeeks", name: "GeeksforGeeks", image: "/assets/sponsors/geeksforgeeks.png", tone: "dark", categories: ["tech", "startup"], featuredInMarquee: true },
  { slug: "coding-ninjas", name: "Coding Ninjas", image: "/assets/sponsors/coding-ninjas.png", tone: "dark", categories: ["startup"], featuredInMarquee: true },
  { slug: "coindcx", name: "CoinDCX", image: "/assets/sponsors/coindcx.png", tone: "dark", categories: ["startup", "tech"] },
  { slug: "lenskart", name: "Lenskart", image: "/assets/sponsors/lenskart.png", tone: "dark", categories: ["startup", "consumer"], featuredInMarquee: true },
  { slug: "internshala", name: "Internshala", image: "/assets/sponsors/internshala.png", tone: "light", categories: ["startup"], featuredInMarquee: true },
  { slug: "inc42", name: "Inc42", image: "/assets/sponsors/inc42.png", tone: "light", categories: ["startup", "media"], featuredInMarquee: true },
  { slug: "jiosaavn", name: "JioSaavn", image: "/assets/sponsors/jiosaavn.png", tone: "light", categories: ["media"], featuredInMarquee: true },
  { slug: "pvr", name: "PVR Cinemas", image: "/assets/sponsors/pvr.png", tone: "dark", categories: ["media"], featuredInMarquee: true },
  { slug: "havells", name: "Havells", image: "/assets/sponsors/havells.png", tone: "dark", categories: ["consumer"] },
  { slug: "ntpc", name: "NTPC", image: "/assets/sponsors/ntpc.png", tone: "dark", categories: ["psu"], featuredInMarquee: true },
  { slug: "ongc", name: "ONGC", image: "/assets/sponsors/ongc.png", tone: "dark", categories: ["psu"], featuredInMarquee: true },
  { slug: "indianoil", name: "IndianOil", image: "/assets/sponsors/indianoil.png", tone: "light", categories: ["psu"] },
  { slug: "hpcl", name: "HPCL", image: "/assets/sponsors/hpcl.png", tone: "light", categories: ["psu"] },
  { slug: "gail", name: "GAIL", image: "/assets/sponsors/gail.png", tone: "dark", categories: ["psu"], featuredInMarquee: true },
  { slug: "igl", name: "IGL", image: "/assets/sponsors/igl.png", tone: "dark", categories: ["psu"] },
  { slug: "indian-bank", name: "Indian Bank", image: "/assets/sponsors/indian-bank.png", tone: "dark", categories: ["psu"] },
  { slug: "bank-of-baroda", name: "Bank of Baroda", image: "/assets/sponsors/bank-of-baroda.png", tone: "light", categories: ["psu"], featuredInMarquee: true },
  { slug: "safexpress", name: "Safexpress", image: "/assets/sponsors/safexpress.png", tone: "light", categories: ["consumer"] },
  { slug: "aeologic", name: "Aeologic", image: "/assets/sponsors/aeologic.png", tone: "dark", categories: ["tech"] },
  { slug: "young-influx", name: "Young Influx", image: "/assets/sponsors/young-influx.png", tone: "dark", categories: ["media", "startup"] },
  { slug: "dukaan", name: "Dukaan", image: "/assets/sponsors/dukaan.png", tone: "dark", categories: ["startup", "tech"] },
  { slug: "portronics", name: "Portronics", image: "/assets/sponsors/portronics.png", tone: "dark", categories: ["consumer", "tech"] },
  { slug: "red-bull", name: "Red Bull India", image: "/assets/sponsors/red-bull.png", tone: "dark", categories: ["consumer", "media"], featuredInMarquee: true },
  { slug: "coca-cola", name: "Coca-Cola", image: "/assets/sponsors/coca-cola.svg", tone: "red", categories: ["consumer"], featuredInMarquee: true },
  { slug: "haldirams", name: "Haldiram's", image: "/assets/sponsors/haldirams.png", tone: "dark", categories: ["consumer"], featuredInMarquee: true },
  { slug: "monster", name: "Monster Energy", image: "/assets/sponsors/monster.png", tone: "dark", categories: ["consumer", "media"] },
  { slug: "beast-life", name: "Beast Life", image: "/assets/sponsors/beast-life.png", tone: "dark", categories: ["consumer", "startup"] },
  { slug: "max-protein", name: "Max Protein", image: "/assets/sponsors/max-protein.png", tone: "light", categories: ["consumer"] },
  { slug: "ds-group", name: "DS Group", image: "/assets/sponsors/ds-group.png", tone: "light", categories: ["consumer"] },
  { slug: "maggi", name: "Maggi Korean", image: "/assets/sponsors/maggi.png", tone: "dark", categories: ["consumer"] },
  { slug: "adda52", name: "Adda52", image: "/assets/sponsors/adda52.png", tone: "dark", categories: ["media"] },
  { slug: "gmac", name: "GMAC", image: "/assets/sponsors/gmac.png", tone: "light", categories: ["startup"] },
  { slug: "ayouth-veda", name: "Ayouth Veda", image: "/assets/sponsors/ayouth-veda.png", tone: "light", categories: ["consumer"] },
  { slug: "shahnaz-husain", name: "Shahnaz Husain", image: "/assets/sponsors/shahnaz-husain.png", tone: "light", categories: ["consumer", "media"] },
  { slug: "qelica", name: "Qelica", image: "/assets/sponsors/qelica.png", tone: "light", categories: ["consumer"] }
];

export const EXAM_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "September",
  "October",
  "November",
  "December"
];

export function getTierForPoints(points: number): {
  key: TierKey;
  label: string;
  name: string;
  nextMin: number | null;
} {
  if (points >= 900) return { key: "elite", label: "ELITE FELLOW", name: "Elite", nextMin: null };
  if (points >= 550) return { key: "gold", label: "GOLD FELLOW", name: "Gold", nextMin: 900 };
  if (points >= 300) return { key: "silver", label: "SILVER FELLOW", name: "Silver", nextMin: 550 };
  if (points >= 100) return { key: "bronze", label: "BRONZE FELLOW", name: "Bronze", nextMin: 300 };
  return { key: "provisional", label: "PROVISIONAL", name: "Provisional", nextMin: 100 };
}

export const POINT_RULE_MAP = Object.fromEntries(
  POINT_RULES.map((rule) => [rule.key, rule])
) as Record<string, PointActivityRule>;

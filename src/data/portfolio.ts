export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface MetricItem {
  value: string;
  label: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
  objectPosition?: string;
  contain?: boolean;
}

export interface ProjectItem {
  index: string;
  id: string;
  title: string;
  year: string;
  category: string;
  summary: string;
  tags: string[];
  preview: ProjectImage;
  gallery: ProjectImage[];
  scopeLabel: string;
  scopeText: string;
  approachLabel: string;
  approachText: string;
  metrics: MetricItem[];
  actionLabel: string;
  actionHref: string;
  actionExternal?: boolean;
  actionLightbox?: boolean;
}

export interface CapabilitySubItem {
  title: string;
  description: string;
}

export interface CapabilityStep {
  number: string;
  title: string;
  description: string;
  pills: string[];
  image: string;
  imageAlt: string;
  imagePos?: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  entity: string;
  location: string;
  scope: string;
  competencies: string[];
  bullets: string[];
}

export type FaqCategory = "General" | "HR & Ops" | "Creative" | "Logistics";

export interface FaqEntry {
  q: string;
  a: string;
}

export const PERSON = {
  brand: "Khaerul",
  brandFull: "Khaerul Moenawar",
  fullName: "Muhammad Khoerul Umam Ramdani",
  roleTag: "(HR Generalist & IO Psychology)",
  statusText: "Open to HR & creative roles",
  location: "Bogor / Jakarta, Indonesia",
  timezone: "Asia/Jakarta",
  email: "khaerulramdanipsi@gmail.com",
  phone: "+62 851-2805-0512",
  phoneHref: "tel:+6285128050512",
  cvPath: "/assets/cv.pdf",
  cvDownloadName: "Curriculum_Vitae_Muhammad_Khoerul_Umam_Ramdani.pdf",
  formAction: "https://formsubmit.co/khaerulramdanipsi@gmail.com",
  formAjaxAction: "https://formsubmit.co/ajax/khaerulramdanipsi@gmail.com",
  portrait: "/pfp.webp",
  candidPortrait: "/abouts.webp",
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: "Work", href: "#work" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Experience", href: "#experience" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export const SOCIALS: SocialLink[] = [
  { label: "LinkedIn", href: "https://linkedin.com/in/khaerulmoenawar" },
  { label: "GitHub", href: "https://github.com/khaerulmoenawar" },
  { label: "Medium", href: "https://medium.com/@khaerulmoenawar" },
  { label: "Instagram", href: "https://instagram.com/khaerulmoenawar" },
  { label: "KM’s Archive", href: "https://kmarchive.vercel.app/" },
];

export const HERO = {
  headlineMuted: "Organizations move fast. Their people systems rarely keep up.",
  headlineStrong: "I build the clarity between them.",
  introMuted:
    "Industrial & Organizational Psychology graduate (GPA 3.81) with hands-on experience in HR operations, multi-entity payroll, BPJS reconciliation, and high-volume assessment.",
  introStrong: "Accurate records keep operations on schedule.",
  introTail:
    "Outside HR, I explore writing, photography, and visual communication — turning careful observation into structured, human work.",
  kpis: [
    { value: "3.81", label: "IO Psychology GPA · UNJ" },
    { value: "2,000+", label: "Applicants assessed" },
    { value: "15+", label: "Published works & plates" },
  ] satisfies MetricItem[],
  photo: {
    src: "/abouts.webp",
    alt: "Candid monochrome portrait of Muhammad Khoerul Umam Ramdani (Khaerul Moenawar) in window light",
    caption: "01 / KHAERUL MOENAWAR · BOGOR & JAKARTA",
    objectPosition: "center 24%",
  },
} as const;

export const STATEMENT = {
  leadStrong:
    "I’ve worked inside corporate HR teams, state civil service assessment centers, and independent digital operations. Every organization depends on details that rarely make noise until they break.",
  leadMuted:
    "Payroll cut-offs, BPJS reconciliations, clean contracts, and fair candidate evaluation look effortless only when the system behind them is built with care. I bring behavioral insight and structured trackers together so nothing slips through.",
  orgs: [
    "Ricky Putra Globalindo",
    "AEON Sentul City",
    "Badan Kepegawaian Negara",
    "Universitas Negeri Jakarta",
    "Rumah Konsul",
    "Eloquentia",
    "Lucentia",
    "Evidentia",
  ],
} as const;

/**
 * STRICT CONTENT RULE:
 * Only the 3 existing projects present in the original portfolio codebase.
 */
export const PROJECTS: ProjectItem[] = [
  {
    index: "01",
    id: "hr-operations",
    title: "People & HR Operations",
    year: "2023 – 2026",
    category: "HR Ops & Assessment",
    summary:
      "End-to-end HR operations across parent and subsidiary companies — uniting monthly payroll accuracy, BPJS reconciliation, HRIS auditing, and structured behavioral assessment for 2,000+ applicants.",
    tags: [
      "payroll administration",
      "bpjs reconciliation",
      "hris",
      "high-volume recruitment",
      "behavioral assessment",
    ],
    preview: {
      src: "/write.webp",
      alt: "Management Assessment Center session backdrop at Badan Kepegawaian Negara",
      objectPosition: "center 38%",
    },
    gallery: [
      {
        src: "/assets/km/ARCH4.webp",
        alt: "Institutional architecture photograph representing structured organizational environments",
      },
      {
        src: "/assets/km/ARCH5.webp",
        alt: "Monochrome architectural skyline study",
      },
    ],
    scopeLabel: "The scope",
    scopeText:
      "Keep multi-entity payroll cycles, BPJS Kesehatan & Ketenagakerjaan reconciliations, employment contracts, and pre-cut-off HRIS attendance records completely accurate — while supporting mass recruitment and executive assessment centers.",
    approachLabel: "The approach",
    approachText:
      "Built structured Excel & Google Sheets verification trackers, enforced policy compliance across contracts and personnel files, and paired standardized psychological testing with competency-based interviews.",
    metrics: [
      { value: "2,000+", label: "Applicants screened & coordinated across mass-hiring batches" },
      { value: "2+ Entities", label: "Parent & subsidiary monthly payroll and BPJS reconciliation" },
      { value: "3.81", label: "Cumulative GPA in Industrial & Organizational Psychology" },
    ],
    actionLabel: "Full CV (PDF)",
    actionHref: "/assets/cv.pdf",
    actionExternal: true,
  },
  {
    index: "02",
    id: "km-archive",
    title: "KM’s Archive",
    year: "2024 – Present",
    category: "Writing & Photography",
    summary:
      "A live personal publication combining Eloquentia (essays, reflections, and poetry) and Lucentia (documentary photography series exploring architecture, nature, and urban stillness).",
    tags: ["eloquentia · writing", "lucentia · photography", "editorial curation", "web build"],
    preview: {
      src: "/assets/km/ARCH.webp",
      alt: "Architectural Obscura featured night skyline plate from Lucentia",
    },
    gallery: [
      {
        src: "/assets/km/HUMAN.webp",
        alt: "Human Void concrete corridor portrait study",
      },
      {
        src: "/poto.webp",
        alt: "High-contrast shadow study from Lucentia photography collection",
      },
    ],
    scopeLabel: "The practice",
    scopeText:
      "Through lens and pen, slow down enough to preserve what is essential. Eloquentia gathers 11 written pieces on life and love; Lucentia documents four visual series across light, shadow, and stillness.",
    approachLabel: "Live archive",
    approachText:
      "Designed, written, photographed, and published as a cohesive interactive exhibition room with index browsing, theme filtering, and contact sheets at kmarchive.vercel.app.",
    metrics: [
      { value: "11", label: "Published essays, reflections & poems in Eloquentia" },
      { value: "04", label: "Curated visual photography series in Lucentia" },
      { value: "27", label: "Original documentary plates archived online" },
    ],
    actionLabel: "Open Archive",
    actionHref: "https://kmarchive.vercel.app/",
    actionExternal: true,
  },
  {
    index: "03",
    id: "evidentia-builds",
    title: "Evidentia & Digital Ops",
    year: "2022 – Present",
    category: "Visual Comm & Ops",
    summary:
      "Ongoing visual communication studies alongside freelance workflow systems, operational research reports, spreadsheet trackers, and bespoke web builds for digital ventures.",
    tags: [
      "visual communication",
      "editorial collage",
      "workflow systems",
      "documentation",
      "web builds",
    ],
    preview: {
      src: "/design.webp",
      alt: "Editorial collage poster titled Critical Thinking: Watch Your Mouth by Khaerul Moenawar",
      contain: true,
    },
    gallery: [
      {
        src: "/assets/km/NATURE2.webp",
        alt: "Misty forest road atmosphere study by Khaerul Moenawar",
      },
      {
        src: "/assets/km/NATURE3.webp",
        alt: "Twilight horizon atmosphere study by Khaerul Moenawar",
      },
    ],
    scopeLabel: "The discipline",
    scopeText:
      "Bridge analytical clarity with visual form — building operational calculation sheets, client reports, and simple websites while exploring poster collage and conceptual restraint in Evidentia.",
    approachLabel: "The outcome",
    approachText:
      "Delivered recurring financial trackers, research summaries, digital assets, and 6+ months of public brand activation events with end-to-end operational ownership.",
    metrics: [
      { value: "100+", label: "Committee members coordinated for National Essay Competition" },
      { value: "6 mos", label: "Monthly psychology public activations led at Rumah Konsul" },
      { value: "Remote", label: "Independent operational trackers, docs & web builds" },
    ],
    actionLabel: "Inspect Plate",
    actionHref: "#evidentia-lightbox",
    actionLightbox: true,
  },
];

export const CAPABILITIES_HEADING = "Three pillars. One clear baseline.";

export const CAPABILITIES: CapabilityStep[] = [
  {
    number: "01",
    title: "Understand the people before the process.",
    description:
      "Every strong workplace system begins with careful observation. Rooted in Industrial & Organizational Psychology, I evaluate behavior fairly, listen closely to team needs, and spot friction before it turns into turnover or error.",
    pills: ["IO Psychology", "Competency Assessment"],
    image: "/assets/km/HUMAN.webp",
    imageAlt: "Atmospheric monochrome silhouette representing human observation",
    imagePos: "center center",
  },
  {
    number: "02",
    title: "Build one clean, reliable operating system.",
    description:
      "Accuracy comes from structure. I pair verified HRIS attendance logs, Excel calculation trackers, and compliant documentation with clear written and visual communication so every stakeholder stays aligned.",
    pills: ["HRIS & Payroll", "Policy Compliance", "Excel & Sheets"],
    image: "/assets/km/NATURE2.webp",
    imageAlt: "Misty forest road study representing structured operational pathways",
    imagePos: "center center",
  },
  {
    number: "03",
    title: "Deliver on schedule, every single cycle.",
    description:
      "Payroll dates, hiring batches, and client deadlines do not wait. Bilingual in Bahasa Indonesia and English, I keep files audit-ready, communicate clearly across departments, and follow through from kickoff to handover.",
    pills: ["Bogor / Jakarta", "On-site & Remote", "ID / EN Fluent"],
    image: "/assets/km/ARCH3.webp",
    imageAlt: "Moonlit architectural silhouette representing calm reliable execution",
    imagePos: "center center",
  },
];

export const DISCIPLINES: CapabilitySubItem[] = [
  {
    title: "The systems",
    description:
      "Monthly payroll calculations, BPJS Ketenagakerjaan & Kesehatan reconciliation, HRIS pre-cut-off checks, contracts, and structured Excel financial trackers.",
  },
  {
    title: "The words",
    description:
      "Employment policies, competency assessment reports, operational SOPs, research summaries — plus reflective essays and poetry published in Eloquentia.",
  },
  {
    title: "The visual form",
    description:
      "Documentary street and architectural photography in Lucentia, conceptual editorial collage in Evidentia, and clean static web builds.",
  },
];

/**
 * STRICT CONTENT RULE:
 * All 6 existing experience & education entries preserved verbatim.
 */
export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "rpg",
    period: "Jun 2026 – Dec 2026",
    role: "Human Resources Generalist Staff",
    entity: "Ricky Putra Globalindo",
    location: "Jakarta, Indonesia",
    scope: "Multi-Entity Payroll · BPJS · HRIS · Contracts",
    competencies: [
      "Payroll Administration",
      "BPJS & Insurance Reconciliation",
      "HRIS Administration",
      "Employee Lifecycle & Contracts",
      "Time & Attendance",
    ],
    bullets: [
      "Processed monthly payroll calculations, including allowances, statutory deductions, and overtime, for the parent company and multiple subsidiary entities on schedule.",
      "Reconciled monthly BPJS Ketenagakerjaan, BPJS Kesehatan, and corporate insurance enrollments, member updates, and billing statements to keep coverage continuous and invoicing accurate.",
      "Checked daily attendance logs, leave balances, and overtime records in the HRIS before monthly payroll cut-offs to prevent calculation errors across business units.",
      "Drafted and managed employment contracts, internal transfer letters, salary adjustments, and disciplinary notices in accordance with company HR policies.",
      "Handled employee administrative requests and General Affairs support across departments to keep daily workplace operations running smoothly.",
    ],
  },
  {
    id: "freelance",
    period: "Nov 2024 – Present",
    role: "Operations & Project Freelancer",
    entity: "Independent Operations & Digital Ventures",
    location: "Remote",
    scope: "Workflow Trackers · Docs · Web Builds",
    competencies: [
      "Spreadsheet & Workflow Systems",
      "Documentation & Research",
      "Digital & Web Builds",
      "Financial Reconciliation",
    ],
    bullets: [
      "Built Excel and Google Sheets calculation trackers and progress sheets to record revenue, operating expenses, payment schedules, and client project deliverables against deadlines.",
      "Wrote and formatted operational documentation, research summaries, and business reports across recurring client assignments.",
      "Built digital assets, visual materials, and simple websites to support digital service operations and client projects.",
    ],
  },
  {
    id: "aeon",
    period: "Aug 2023 – Dec 2023",
    role: "Human Resources Generalist Intern",
    entity: "AEON Sentul City",
    location: "Bogor, Indonesia",
    scope: "2,000+ Mass Hiring · Testing · Onboarding",
    competencies: [
      "High-Volume Recruitment",
      "Psychological Assessment",
      "Competency-Based Interviewing",
      "Onboarding",
      "Personnel Files",
    ],
    bullets: [
      "Coordinated interview schedules and candidate shortlists with hiring managers across two mass-hiring batches totaling 2,000+ applicants (1,000+ per batch).",
      "Administered psychological tests and conducted competency-based interviews to help hiring teams evaluate candidates consistently across operational roles.",
      "Led twice-weekly onboarding and job-specific training sessions for new hires, handling room logistics, training materials, and attendance sheets.",
      "Organized and updated employee personnel files, signed contracts, and attendance records to keep files ready for internal HR checks.",
    ],
  },
  {
    id: "bkn",
    period: "May 2023 – Jul 2023",
    role: "Assessment Center Intern",
    entity: "Badan Kepegawaian Negara (BKN)",
    location: "Jakarta, Indonesia",
    scope: "JPT Executive Assessment · Reporting",
    competencies: [
      "Assessment Center Operations",
      "Behavioral Observation",
      "Data Verification",
      "Competency Reporting",
    ],
    bullets: [
      "Assisted with assessment center sessions for senior executive (JPT) and administrator-level civil service candidates, managing room setup, test distribution, and session monitoring.",
      "Checked candidate files and assessment records for completeness and accuracy before archiving, and compiled behavioral observation notes with assessors into formal competency reports.",
    ],
  },
  {
    id: "unj",
    period: "Sep 2020 – Jul 2024",
    role: "Bachelor of Psychology — Industrial & Organizational Psychology",
    entity: "Universitas Negeri Jakarta",
    location: "Jakarta, Indonesia",
    scope: "GPA 3.81 / 4.00 · PIC Expo · Chief Executive",
    competencies: [
      "Industrial & Organizational Psychology",
      "Behavioral Assessment",
      "Research & Reporting",
      "Bilingual ID / EN",
    ],
    bullets: [
      "Graduated with a 3.81 / 4.00 Cumulative GPA specializing in Industrial & Organizational Psychology.",
      "Person in Charge (PIC) — National Essay Competition, Psychology Expo UNJ (2021): structured full rundown, T&Cs, FAQs, and university MoUs across a 100+ member committee.",
      "Chief Executive — Leadership Election, Psychology Health Care FPPsi UNJ (2021–2022): oversaw candidate vetting, voting compliance, and formal handover.",
    ],
  },
  {
    id: "rumah-konsul",
    period: "2022",
    role: "Brand Activation",
    entity: "Rumah Konsul",
    location: "Jakarta, Indonesia",
    scope: "6-Month Public Events · Logistics",
    competencies: [
      "Event Operations",
      "Speaker Coordination",
      "Public Engagement",
      "Digital Sessions",
    ],
    bullets: [
      "Planned and ran monthly psychology-themed public events over six months, managing the full cycle from initial briefing to post-event wrap-up, speaker coordination, registration, logistics, and Zoom/Google Meet sessions.",
    ],
  },
];

export const FAQ_CATEGORIES: FaqCategory[] = ["General", "HR & Ops", "Creative", "Logistics"];

export const FAQ_ITEMS: Record<FaqCategory, FaqEntry[]> = {
  General: [
    {
      q: "Who is Khaerul and what roles are you focused on?",
      a: "I’m Muhammad Khoerul Umam Ramdani (Khaerul Moenawar), an Industrial & Organizational Psychology graduate from Universitas Negeri Jakarta (GPA 3.81/4.00) focused on Human Resources Generalist, HR Operations, Payroll & HRIS Administration, People & Culture, and Talent Acquisition roles — alongside selective freelance operations and creative collaborations.",
    },
    {
      q: "Where can I view or download your complete CV?",
      a: "My full, original two-page CV PDF is hosted directly on this site. You can view it in your browser or download it immediately from the top bar, hero actions, experience header, or contact footer — no forms or sign-ups required.",
    },
    {
      q: "How does your psychology degree shape your HR work?",
      a: "My Industrial & Organizational Psychology training grounds my daily operations in evidence-based behavioral observation, standardized psychological testing, competency-based interviewing, and fair employee relations — bridging policy compliance with genuine empathy.",
    },
    {
      q: "What makes your profile distinct from a typical generalist?",
      a: "I combine operational rigor (multi-entity payroll, BPJS billing reconciliation, pre-cut-off HRIS verification, Excel trackers) with strong writing, editorial clarity, and visual communication skills — meaning policies, onboarding decks, reports, and internal communications are both accurate and easy for people to understand.",
    },
  ],
  "HR & Ops": [
    {
      q: "What payroll and BPJS administration experience do you have?",
      a: "At Ricky Putra Globalindo, I processed monthly payroll calculations — allowances, statutory deductions, and overtime — across the parent company and multiple subsidiary entities, while reconciling monthly BPJS Ketenagakerjaan, BPJS Kesehatan, and corporate insurance enrollments, member updates, and billing statements.",
    },
    {
      q: "Have you handled high-volume recruitment and assessment?",
      a: "Yes. At AEON Sentul City, I coordinated interview schedules, candidate shortlists, psychological testing, competency-based interviews, and twice-weekly onboarding across two mass-hiring batches totaling 2,000+ applicants. At Badan Kepegawaian Negara (BKN), I supported senior executive (JPT) and administrator assessment center sessions and formal competency reporting.",
    },
    {
      q: "Which HR, spreadsheet, and workplace tools do you use?",
      a: "HRIS Administration platforms, Payroll & BPJS Portals, Microsoft Office (Excel, Word, PowerPoint, Teams), Google Workspace (Sheets, Docs, Drive), Zoom, Google Meet, plus HTML/CSS/JS for lightweight internal web tools and documentation.",
    },
    {
      q: "What employee lifecycle documents have you managed?",
      a: "Employment contracts, internal transfer letters, salary adjustment notices, disciplinary notices, attendance and leave reconciliation logs, and internal audit-ready personnel files.",
    },
  ],
  Creative: [
    {
      q: "What are Eloquentia, Lucentia, and Evidentia?",
      a: "They are the three pillars of my personal creative archive. Eloquentia gathers 11 essays, reflections, and poems; Lucentia curates 4 documentary photography series (27 plates) hosted at kmarchive.vercel.app; and Evidentia is my ongoing visual communication and editorial collage study.",
    },
    {
      q: "Do you take on freelance operations or web/visual projects?",
      a: "Yes. Since November 2024 I’ve worked independently building Excel/Google Sheets financial and project trackers, operational documentation, research summaries, digital assets, and clean responsive websites.",
    },
    {
      q: "Where can I read your writing or view more photography?",
      a: "Explore the full interactive archive at kmarchive.vercel.app (both Eloquentia and Lucentia), read articles on Medium (@khaerulmoenawar), or inspect my ongoing visual collage study directly in the Evidentia viewer inside Selected Works.",
    },
  ],
  Logistics: [
    {
      q: "Where are you based and how do you work?",
      a: "I’m based in Bogor / Jakarta, Indonesia (WIB / UTC+7), and I’m comfortable working on-site in Jabodetabek, hybrid, or fully remote with distributed teams.",
    },
    {
      q: "What languages do you work in?",
      a: "Bahasa Indonesia (Native) and English (Professional Working Proficiency) — comfortable writing HR policies, competency reports, business correspondence, and editorial work in both.",
    },
    {
      q: "What is the fastest way to reach you?",
      a: "Email khaerulramdanipsi@gmail.com, send a message via the contact form below, call or WhatsApp +62 851-2805-0512, or connect on LinkedIn at linkedin.com/in/khaerulmoenawar.",
    },
  ],
};

export const FOOTER = {
  ctaHeading: "Let’s talk.",
  availableTitle: "Available now.",
  availableText:
    "Open to Human Resources Generalist, HR Operations, Payroll & HRIS, Talent Acquisition roles in Bogor / Jakarta or remote — plus thoughtful creative collaborations.",
  philosophyTitle: "Philosophy",
  philosophyText:
    "The world gets more interesting when you pay attention. Whether building trustworthy HR systems or framing words and light, my goal is to make clarity felt before it has to be explained.",
  legalLine: "© 2026 Muhammad Khoerul Umam Ramdani (Khaerul)",
} as const;

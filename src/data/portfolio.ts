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
  objectPosition?: string;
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
  brandFull: "Khaerul Moenawar",
  fullName: "Muhammad Khoerul Umam Ramdani",
  roleLines: ["(HR Generalist &", "IO Psychology)"] as const,
  statusText: "Open to HR & creative roles",
  location: "Bogor / Jakarta, Indonesia",
  timezone: "Asia/Jakarta",
  email: "khaerulramdanipsi@gmail.com",
  phone: "+62 851-2805-0512",
  phoneHref: "tel:+6285128050512",
  cvPath: "/cv.pdf",
  cvDownloadName: "Curriculum_Vitae_Muhammad_Khoerul_Umam_Ramdani.pdf",
  formAction: "https://formsubmit.co/khaerulramdanipsi@gmail.com",
  formAjaxAction: "https://formsubmit.co/ajax/khaerulramdanipsi@gmail.com",
  portrait: "/images/pfp.webp",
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
    "Outside HR, I write essays, shoot documentary photography, and make editorial collage work grounded in close observation.",
  kpis: [
    { value: "3.81", label: "IO Psychology GPA · UNJ" },
    { value: "2,000+", label: "Applicants assessed" },
    { value: "15+", label: "Published works & plates" },
  ] satisfies MetricItem[],
  photo: {
    src: "/images/abouts.webp",
    alt: "Portrait of Muhammad Khoerul Umam Ramdani (Khaerul Moenawar) by a window",
    caption: "01 / KHAERUL MOENAWAR · BOGOR & JAKARTA",
    objectPosition: "68% 24%",
  },
} as const;

export const STATEMENT = {
  leadStrong:
    "I’ve worked inside corporate HR teams, state civil service assessment centers, and independent digital operations. Most workplace friction starts with small operational details nobody tracks until something breaks.",
  leadMuted:
    "Payroll cut-offs, BPJS reconciliations, clean contracts, and fair candidate evaluation only run smoothly when the system underneath is well maintained. I pair IO psychology training with structured trackers so nothing slips through.",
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

export const PROJECTS: ProjectItem[] = [
  {
    index: "01",
    id: "hr-operations",
    title: "People & HR Operations",
    year: "2023 – 2026",
    category: "HR Ops & Assessment",
    summary:
      "End-to-end HR operations across parent and subsidiary companies: monthly payroll, BPJS reconciliation, HRIS audits, and behavioral assessment for 2,000+ applicants.",
    tags: [
      "payroll administration",
      "bpjs reconciliation",
      "hris",
      "high-volume recruitment",
      "behavioral assessment",
    ],
    preview: {
      src: "/images/write.webp",
      alt: "Management Assessment Center session backdrop at Badan Kepegawaian Negara",
      objectPosition: "50% 42%",
    },
    gallery: [
      {
        src: "/images/km/ARCH4.webp",
        alt: "Multi-story institutional building exterior in afternoon light",
        objectPosition: "50% 44%",
      },
      {
        src: "/images/km/ARCH5.webp",
        alt: "Rooftop domes beneath heavy clouds",
        objectPosition: "50% 46%",
      },
    ],
    scopeLabel: "The scope",
    scopeText:
      "Keep multi-entity payroll cycles, BPJS Kesehatan and Ketenagakerjaan reconciliations, employment contracts, and pre-cut-off HRIS attendance records accurate, while supporting mass recruitment and executive assessment centers.",
    approachLabel: "The approach",
    approachText:
      "Built Excel and Google Sheets verification trackers, enforced policy compliance across contracts and personnel files, and paired standardized psychological testing with competency-based interviews.",
    metrics: [
      { value: "2,000+", label: "Applicants screened & coordinated across mass-hiring batches" },
      { value: "2+ Entities", label: "Parent & subsidiary monthly payroll and BPJS reconciliation" },
      { value: "3.81", label: "Cumulative GPA in Industrial & Organizational Psychology" },
    ],
    actionLabel: "Full CV (PDF)",
    actionHref: "/cv.pdf",
  },
  {
    index: "02",
    id: "km-archive",
    title: "KM’s Archive",
    year: "2024 – Present",
    category: "Writing & Photography",
    summary:
      "A personal online publication combining Eloquentia (essays, reflections, and poetry) and Lucentia (documentary photography series covering architecture, nature, and city streets).",
    tags: ["eloquentia · writing", "lucentia · photography", "editorial curation", "web build"],
    preview: {
      src: "/images/km/ARCH.webp",
      alt: "Nighttime office tower skyline from the Lucentia photography series",
      objectPosition: "50% 44%",
    },
    gallery: [
      {
        src: "/images/km/HUMAN.webp",
        alt: "Silhouette standing beneath a hanging lantern in a concrete corridor",
        objectPosition: "48% 46%",
      },
      {
        src: "/images/poto.webp",
        alt: "Shadow study from the Lucentia photography collection",
        objectPosition: "50% 50%",
      },
    ],
    scopeLabel: "The practice",
    scopeText:
      "Slow down enough to notice what usually gets overlooked. Eloquentia collects 11 written pieces on life and relationships; Lucentia organizes four visual series around light, architecture, and quiet places.",
    approachLabel: "Live archive",
    approachText:
      "Designed, written, photographed, and published as a browsable online archive with index views, theme filters, and contact sheets at kmarchive.vercel.app.",
    metrics: [
      { value: "11", label: "Published essays, reflections & poems in Eloquentia" },
      { value: "04", label: "Curated visual photography series in Lucentia" },
      { value: "27", label: "Original documentary plates archived online" },
    ],
    actionLabel: "Open Archive",
    actionHref: "https://kmarchive.vercel.app/",
  },
  {
    index: "03",
    id: "evidentia-builds",
    title: "Evidentia & Digital Ops",
    year: "2022 – Present",
    category: "Visual Comm & Ops",
    summary:
      "Visual communication studies alongside freelance workflow trackers, research summaries, spreadsheet tools, and lightweight websites for independent clients.",
    tags: [
      "visual communication",
      "editorial collage",
      "workflow systems",
      "documentation",
      "web builds",
    ],
    preview: {
      src: "/images/design.webp",
      alt: "Editorial collage poster titled Critical Thinking: Watch Your Mouth by Khaerul Moenawar",
    },
    gallery: [
      {
        src: "/images/km/NATURE2.webp",
        alt: "Misty pine forest road at dusk",
        objectPosition: "50% 42%",
      },
      {
        src: "/images/km/NATURE3.webp",
        alt: "Sunset clouds above a mountain ridge",
        objectPosition: "50% 62%",
      },
    ],
    scopeLabel: "The discipline",
    scopeText:
      "Pair practical calculation sheets, client reports, and small websites with editorial poster collage studies in Evidentia.",
    approachLabel: "The outcome",
    approachText:
      "Delivered recurring financial trackers, research summaries, digital assets, and six months of public psychology events with end-to-end operational ownership.",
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

export const CAPABILITIES_HEADING_LINES = ["Three steps.", "One steady process."] as const;

export const CAPABILITIES: CapabilityStep[] = [
  {
    number: "01",
    title: "Understand the people before the process.",
    description:
      "Good HR systems start with paying attention. Grounded in Industrial & Organizational Psychology, I evaluate behavior fairly, listen closely to team needs, and spot friction before it turns into turnover or reporting errors.",
    pills: ["IO Psychology", "Competency Assessment"],
    image: "/images/km/ARCH4.webp",
    imageAlt: "Multi-story institutional building exterior in afternoon light",
    objectPosition: "50% 48%",
  },
  {
    number: "02",
    title: "Build one clean, reliable operating system.",
    description:
      "Accuracy comes from structure. I pair verified HRIS attendance logs, Excel calculation trackers, and compliant documentation with clear written and visual communication so every stakeholder stays aligned.",
    pills: ["HRIS & Payroll", "Policy Compliance", "Excel & Sheets"],
    image: "/images/km/NATURE2.webp",
    imageAlt: "Misty pine forest road at dusk",
    objectPosition: "50% 44%",
  },
  {
    number: "03",
    title: "Deliver on schedule, every single cycle.",
    description:
      "Payroll dates, hiring batches, and client deadlines do not wait. Fluent in Bahasa Indonesia and English, I keep files audit-ready, communicate clearly across departments, and follow through from kickoff to handover.",
    pills: ["Bogor / Jakarta", "On-site & Remote", "ID / EN Fluent"],
    image: "/images/km/ARCH.webp",
    imageAlt: "Nighttime office tower skyline from the Lucentia photography series",
    objectPosition: "50% 42%",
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
      "Employment policies, competency assessment reports, operational SOPs, research summaries, plus reflective essays and poetry published in Eloquentia.",
  },
  {
    title: "The visual form",
    description:
      "Documentary street and architectural photography in Lucentia, editorial collage in Evidentia, and fast static web builds.",
  },
];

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
      a: "I’m Muhammad Khoerul Umam Ramdani (Khaerul Moenawar), an Industrial & Organizational Psychology graduate from Universitas Negeri Jakarta (GPA 3.81/4.00). I focus on Human Resources Generalist, HR Operations, Payroll & HRIS Administration, People & Culture, and Talent Acquisition roles, alongside freelance operations and editorial projects.",
    },
    {
      q: "Where can I view or download your complete CV?",
      a: "My original two-page CV PDF is hosted directly at /cv.pdf. You can view it in your browser or download it immediately from the top bar, hero actions, experience section, or contact drawer without any sign-up.",
    },
    {
      q: "How does your psychology degree shape your HR work?",
      a: "Industrial & Organizational Psychology grounds my work in structured behavioral observation, standardized psychological testing, competency-based interviewing, and fair employee relations, combining policy compliance with consistent day-to-day treatment.",
    },
    {
      q: "What makes your profile distinct from a typical generalist?",
      a: "I pair hands-on administration (multi-entity payroll, BPJS billing reconciliation, pre-cut-off HRIS checks, Excel trackers) with clear writing and visual layout, so policies, onboarding decks, reports, and internal notices are accurate and easy to follow.",
    },
  ],
  "HR & Ops": [
    {
      q: "What payroll and BPJS administration experience do you have?",
      a: "At Ricky Putra Globalindo, I processed monthly payroll calculations (allowances, statutory deductions, and overtime) across the parent company and multiple subsidiary entities, while reconciling monthly BPJS Ketenagakerjaan, BPJS Kesehatan, and corporate insurance enrollments, member updates, and billing statements.",
    },
    {
      q: "Have you handled high-volume recruitment and assessment?",
      a: "Yes. At AEON Sentul City, I coordinated interview schedules, candidate shortlists, psychological testing, competency-based interviews, and twice-weekly onboarding across two mass-hiring batches totaling 2,000+ applicants. At Badan Kepegawaian Negara (BKN), I supported senior executive (JPT) and administrator assessment center sessions and formal competency reporting.",
    },
    {
      q: "Which HR, spreadsheet, and workplace tools do you use?",
      a: "HRIS Administration platforms, Payroll & BPJS Portals, Microsoft Office (Excel, Word, PowerPoint, Teams), Google Workspace (Sheets, Docs, Drive), Zoom, Google Meet, plus HTML, CSS, and JavaScript for lightweight internal web tools and documentation.",
    },
    {
      q: "What employee lifecycle documents have you managed?",
      a: "Employment contracts, internal transfer letters, salary adjustment notices, disciplinary notices, attendance and leave reconciliation logs, and audit-ready personnel files.",
    },
  ],
  Creative: [
    {
      q: "What are Eloquentia, Lucentia, and Evidentia?",
      a: "They are the three sections of my personal archive. Eloquentia gathers 11 essays, reflections, and poems; Lucentia curates 4 documentary photography series (27 plates) at kmarchive.vercel.app; and Evidentia is my ongoing visual communication and editorial collage work.",
    },
    {
      q: "Do you take on freelance operations or web/visual projects?",
      a: "Yes. Since November 2024 I’ve worked independently building Excel and Google Sheets financial and project trackers, operational documentation, research summaries, digital assets, and clean responsive websites.",
    },
    {
      q: "Where can I read your writing or view more photography?",
      a: "Visit the full archive at kmarchive.vercel.app (both Eloquentia and Lucentia), read essays on Medium (@khaerulmoenawar), or open the Evidentia poster viewer inside Selected Works.",
    },
  ],
  Logistics: [
    {
      q: "Where are you based and how do you work?",
      a: "I’m based in Bogor / Jakarta, Indonesia (WIB / UTC+7), and work on-site across Jabodetabek, hybrid, or fully remote.",
    },
    {
      q: "What languages do you work in?",
      a: "Bahasa Indonesia (Native) and English (Professional Working Proficiency), writing HR policies, competency reports, business correspondence, and essays in both.",
    },
    {
      q: "What is the fastest way to reach you?",
      a: "Email khaerulramdanipsi@gmail.com, send a message through the contact drawer, call or WhatsApp +62 851-2805-0512, or connect on LinkedIn at linkedin.com/in/khaerulmoenawar.",
    },
  ],
};

export const FOOTER = {
  ctaLines: ["Ready when", "your team is."] as const,
  availableText:
    "Open to Human Resources Generalist, HR Operations, Payroll & HRIS, and Talent Acquisition roles in Bogor / Jakarta or remote, plus select freelance operations or editorial projects.",
  philosophyTitle: "Philosophy",
  philosophyText:
    "Good work starts with paying attention — whether auditing a payroll sheet before cut-off or framing a quiet street after rain.",
  legalLine: "© 2026 Muhammad Khoerul Umam Ramdani (Khaerul)",
} as const;

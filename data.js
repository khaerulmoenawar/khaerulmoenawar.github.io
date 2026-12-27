/**
 * Centralized Portfolio & CV Content Data
 * Edit any field here to update the website without touching layout or CSS.
 * Source: Curriculum_Vitae_Muhammad_Khoerul_Umam_Ramdani.pdf + existing portfolio assets.
 */
window.PORTFOLIO_DATA = {
  person: {
    brandTop: "Khaerul",
    brandBottom: "Moenawar",
    fullName: "Muhammad Khoerul Umam Ramdani",
    shortName: "Khaerul Moenawar",
    roleTag: "(HR Generalist & IO Psychology)",
    statusText: "Open to HR & creative roles",
    location: "Bogor / Jakarta, Indonesia",
    timezone: "Asia/Jakarta",
    email: "khaerulramdanipsi@gmail.com",
    phone: "+62 851-2805-0512",
    phoneHref: "tel:+6285128050512",
    cvPath: "assets/cv.pdf",
    cvDownloadName: "Curriculum_Vitae_Muhammad_Khoerul_Umam_Ramdani.pdf",
    formAction: "https://formsubmit.co/khaerulramdanipsi@gmail.com",
    portrait: "pfp.webp",
    candidPortrait: "abouts.webp"
  },

  nav: [
    { label: "Home", href: "#top" },
    { label: "Experience", href: "#experience" },
    { label: "Selected Work", href: "#work" },
    { label: "How I Work", href: "#process" },
    { label: "FAQ", href: "#faq" }
  ],

  socials: [
    { label: "LinkedIn", href: "https://linkedin.com/in/khaerulmoenawar" },
    { label: "GitHub", href: "https://github.com/khaerulmoenawar" },
    { label: "Medium", href: "https://medium.com/@khaerulmoenawar" },
    { label: "Instagram", href: "https://instagram.com/khaerulmoenawar" },
    { label: "KM’s Archive", href: "https://kmarchive.vercel.app/" }
  ],

  hero: {
    headlineMuted: "Organizations move fast. Their people systems rarely keep up.",
    headlineStrong: "I build the clarity between them.",
    introMuted: "Industrial & Organizational Psychology graduate (GPA 3.81) with hands-on experience in HR operations, multi-entity payroll, BPJS reconciliation, and high-volume assessment.",
    introStrong: "Accurate records keep operations on schedule.",
    introTail: "Outside HR, I explore writing, photography, and visual communication — turning careful observation into structured, human work.",
    kpis: [
      { value: "3.81", label: "IO Psychology GPA · UNJ" },
      { value: "2,000+", label: "Applicants assessed" },
      { value: "15+", label: "Published works & plates" }
    ],
    reel: [
      {
        src: "abouts.webp",
        alt: "Candid portrait of Muhammad Khoerul Umam Ramdani (Khaerul Moenawar) in window light",
        caption: "01 / Khaerul Moenawar · Bogor & Jakarta",
        fit: "cover",
        pos: "center 24%"
      },
      {
        src: "assets/km/ARCH.webp",
        alt: "Architectural Obscura nocturnal skyline photograph by Khaerul Moenawar",
        caption: "02 / Lucentia · Architectural Obscura",
        fit: "cover",
        pos: "center center"
      },
      {
        src: "write.webp",
        alt: "Management Assessment Center session screen at BKN",
        caption: "03 / Field Record · Assessment Center",
        fit: "cover",
        pos: "center 35%"
      },
      {
        src: "assets/km/HUMAN.webp",
        alt: "Human Void urban light and shadow study by Khaerul Moenawar",
        caption: "04 / Lucentia · Human Void",
        fit: "cover",
        pos: "center center"
      },
      {
        src: "assets/km/ARCH5.webp",
        alt: "Monochrome sky and architecture plate by Khaerul Moenawar",
        caption: "05 / Lucentia · Plate 05",
        fit: "cover",
        pos: "center center"
      }
    ]
  },

  darkSection: {
    leadStrong: "I’ve worked inside corporate HR teams, state civil service assessment centers, and independent digital operations. Every organization depends on details that rarely make noise until they break.",
    leadMuted: "Payroll cut-offs, BPJS reconciliations, clean contracts, and fair candidate evaluation look effortless only when the system behind them is built with care. I bring behavioral insight and structured trackers together so nothing slips through.",
    railIntroStrong: "Every role I’ve stepped into taught me the same lesson.",
    railIntroBody: [
      "Good HR work isn’t just administration — it’s designing fair, reliable processes that people can trust before a question is even asked.",
      "From reconciling multi-entity payroll cycles to screening 2,000+ applicants and publishing independent editorial archives, clarity is the common thread."
    ],
    railKpis: [
      { value: "2,000+", label: "Applicants coordinated across two mass-hiring batches at AEON Sentul City" },
      { value: "3.81", label: "Cumulative GPA in Industrial & Organizational Psychology at Universitas Negeri Jakarta" },
      { value: "100%", label: "Pre-cut-off HRIS attendance, leave, and BPJS reconciliation focus across entities" }
    ],
    experienceHeading: "Track record across HR, government & independent work",
    experiences: [
      {
        org: "Ricky Putra Globalindo",
        role: "Human Resources Generalist Staff",
        meta: "Jakarta, Indonesia · Jun 2026 – Dec 2026",
        competencies: ["Payroll Administration", "BPJS & Insurance Reconciliation", "HRIS Administration", "Employee Lifecycle & Contracts", "Time & Attendance"],
        bullets: [
          "Processed monthly payroll calculations, including allowances, statutory deductions, and overtime, for the parent company and multiple subsidiary entities on schedule.",
          "Reconciled monthly BPJS Ketenagakerjaan, BPJS Kesehatan, and corporate insurance enrollments, member updates, and billing statements to keep coverage continuous and invoicing accurate.",
          "Checked daily attendance logs, leave balances, and overtime records in the HRIS before monthly payroll cut-offs to prevent calculation errors across business units.",
          "Drafted and managed employment contracts, internal transfer letters, salary adjustments, and disciplinary notices in accordance with company HR policies.",
          "Handled employee administrative requests and General Affairs support across departments to keep daily workplace operations running smoothly."
        ]
      },
      {
        org: "Independent Operations & Digital Ventures",
        role: "Operations & Project Freelancer",
        meta: "Remote · Nov 2024 – Present",
        competencies: ["Spreadsheet & Workflow Systems", "Documentation & Research", "Digital & Web Builds", "Financial Reconciliation"],
        bullets: [
          "Built Excel and Google Sheets calculation trackers and progress sheets to record revenue, operating expenses, payment schedules, and client project deliverables against deadlines.",
          "Wrote and formatted operational documentation, research summaries, and business reports across recurring client assignments.",
          "Built digital assets, visual materials, and simple websites to support digital service operations and client projects."
        ]
      },
      {
        org: "AEON Sentul City",
        role: "Human Resources Generalist Intern",
        meta: "Bogor, Indonesia · Aug 2023 – Dec 2023",
        competencies: ["High-Volume Recruitment", "Psychological Assessment", "Competency-Based Interviewing", "Onboarding", "Personnel Files"],
        bullets: [
          "Coordinated interview schedules and candidate shortlists with hiring managers across two mass-hiring batches totaling 2,000+ applicants (1,000+ per batch).",
          "Administered psychological tests and conducted competency-based interviews to help hiring teams evaluate candidates consistently across operational roles.",
          "Led twice-weekly onboarding and job-specific training sessions for new hires, handling room logistics, training materials, and attendance sheets.",
          "Organized and updated employee personnel files, signed contracts, and attendance records to keep files ready for internal HR checks."
        ]
      },
      {
        org: "Badan Kepegawaian Negara (BKN)",
        role: "Assessment Center Intern",
        meta: "Jakarta, Indonesia · May 2023 – Jul 2023",
        competencies: ["Assessment Center Operations", "Behavioral Observation", "Data Verification", "Competency Reporting"],
        bullets: [
          "Assisted with assessment center sessions for senior executive (JPT) and administrator-level civil service candidates, managing room setup, test distribution, and session monitoring.",
          "Checked candidate files and assessment records for completeness and accuracy before archiving, and compiled behavioral observation notes with assessors into formal competency reports."
        ]
      },
      {
        org: "Universitas Negeri Jakarta",
        role: "Bachelor of Psychology — Industrial & Organizational Psychology",
        meta: "Jakarta, Indonesia · Sep 2020 – Jul 2024 · GPA 3.81 / 4.00",
        competencies: ["Industrial & Organizational Psychology", "Behavioral Assessment", "Research & Reporting", "Bilingual ID / EN"],
        bullets: [
          "Graduated with a 3.81 / 4.00 Cumulative GPA specializing in Industrial & Organizational Psychology.",
          "Person in Charge (PIC) — National Essay Competition, Psychology Expo UNJ (2021): structured full rundown, T&Cs, FAQs, and university MoUs across a 100+ member committee.",
          "Chief Executive — Leadership Election, Psychology Health Care FPPsi UNJ (2021–2022): oversaw candidate vetting, voting compliance, and formal handover."
        ]
      },
      {
        org: "Rumah Konsul",
        role: "Brand Activation",
        meta: "Jakarta, Indonesia · 2022",
        competencies: ["Event Operations", "Speaker Coordination", "Public Engagement", "Digital Sessions"],
        bullets: [
          "Planned and ran monthly psychology-themed public events over six months, managing the full cycle from initial briefing to post-event wrap-up, speaker coordination, registration, logistics, and Zoom/Google Meet sessions."
        ]
      }
    ],

    transitionTitle: "Structured systems.\nHuman clarity.",
    transitionNote: "Whether reconciling monthly payroll across subsidiaries, observing leadership competencies, or curating essays and photographs — the craft is paying attention to what others rush past.",
    transitionPhoto: {
      src: "abouts.webp",
      alt: "Candid portrait of Khaerul Moenawar beside window light",
      pos: "center 24%"
    },

    caseStudiesIntro: "Selected work across people operations, behavioral assessment, writing, photography, and visual communication — each record built from real projects and lived practice.",
    caseStudies: [
      {
        id: "hr-operations",
        name: "People & HR Operations",
        actionLabel: "Full CV (PDF)",
        actionHref: "assets/cv.pdf",
        actionExternal: true,
        summary: "End-to-end HR operations across parent and subsidiary companies — uniting monthly payroll accuracy, BPJS reconciliation, HRIS auditing, and structured behavioral assessment for 2,000+ applicants.",
        tags: ["payroll administration", "bpjs reconciliation", "hris", "high-volume recruitment", "behavioral assessment"],
        heroMedia: { src: "write.webp", alt: "Management Assessment Center session backdrop at BKN", pos: "center 38%" },
        gallery: [
          { src: "assets/km/ARCH4.webp", alt: "Institutional architecture photograph representing structured organizational environments", pos: "center center" },
          { src: "assets/km/ARCH5.webp", alt: "Monochrome architectural skyline study", pos: "center center" }
        ],
        challengeLabel: "The scope",
        challengeText: "Keep multi-entity payroll cycles, BPJS Kesehatan & Ketenagakerjaan reconciliations, employment contracts, and pre-cut-off HRIS attendance records completely accurate — while supporting mass recruitment and executive assessment centers.",
        resultLabel: "The approach",
        resultText: "Built structured Excel & Google Sheets verification trackers, enforced policy compliance across contracts and personnel files, and paired standardized psychological testing with competency-based interviews.",
        metrics: [
          { value: "2,000+", label: "Applicants screened & coordinated across mass-hiring batches" },
          { value: "2+ Entities", label: "Parent & subsidiary monthly payroll and BPJS reconciliation" },
          { value: "3.81", label: "Cumulative GPA in Industrial & Organizational Psychology" }
        ]
      },
      {
        id: "km-archive",
        name: "KM’s Archive",
        actionLabel: "Open Archive",
        actionHref: "https://kmarchive.vercel.app/",
        actionExternal: true,
        summary: "A live personal publication combining Eloquentia (essays, reflections, and poetry) and Lucentia (documentary photography series exploring architecture, nature, and urban stillness).",
        tags: ["eloquentia · writing", "lucentia · photography", "editorial curation", "web build"],
        heroMedia: { src: "assets/km/ARCH.webp", alt: "Architectural Obscura featured night skyline plate from Lucentia", pos: "center center" },
        gallery: [
          { src: "assets/km/HUMAN.webp", alt: "Human Void concrete corridor portrait study", pos: "center center" },
          { src: "poto.webp", alt: "High-contrast shadow study from Lucentia photography collection", pos: "center center" }
        ],
        challengeLabel: "The practice",
        challengeText: "Through lens and pen, slow down enough to preserve what is essential. Eloquentia gathers 11 written pieces on life and love; Lucentia documents four visual series across light, shadow, and stillness.",
        resultLabel: "Live archive",
        resultText: "Designed, written, photographed, and published as a cohesive interactive exhibition room with index browsing, theme filtering, and contact sheets at kmarchive.vercel.app.",
        metrics: [
          { value: "11", label: "Published essays, reflections & poems in Eloquentia" },
          { value: "04", label: "Curated visual photography series in Lucentia" },
          { value: "27", label: "Original documentary plates archived online" }
        ]
      },
      {
        id: "evidentia-builds",
        name: "Evidentia & Digital Ops",
        actionLabel: "Inspect Study",
        actionHref: "#evidentia-lightbox",
        actionLightbox: true,
        summary: "Ongoing visual communication studies alongside freelance workflow systems, operational research reports, spreadsheet trackers, and bespoke web builds for digital ventures.",
        tags: ["visual communication", "editorial collage", "workflow systems", "documentation", "web builds"],
        heroMedia: { src: "design.webp", alt: "Editorial collage poster titled Critical Thinking: Watch Your Mouth by Khaerul Moenawar", pos: "center center", contain: true },
        gallery: [
          { src: "assets/km/NATURE2.webp", alt: "Misty forest road atmosphere study by Khaerul Moenawar", pos: "center center" },
          { src: "assets/km/NATURE3.webp", alt: "Golden twilight horizon study by Khaerul Moenawar", pos: "center center" }
        ],
        challengeLabel: "The discipline",
        challengeText: "Bridge analytical clarity with visual form — building operational calculation sheets, client reports, and simple websites while exploring poster collage and conceptual restraint in Evidentia.",
        resultLabel: "The outcome",
        resultText: "Delivered recurring financial trackers, research summaries, digital assets, and 6+ months of public brand activation events with end-to-end operational ownership.",
        metrics: [
          { value: "100+", label: "Committee members coordinated for National Essay Competition" },
          { value: "6 mos", label: "Monthly psychology public activations led at Rumah Konsul" },
          { value: "Remote", label: "Independent operational trackers, docs & web builds" }
        ]
      }
    ]
  },

  statementSection: {
    segments: [
      { text: "I combine ", bold: false },
      { text: "HR operations", bold: true },
      { text: ", ", bold: false },
      { text: "organizational psychology", bold: true },
      { text: ", and ", bold: false },
      { text: "visual storytelling", bold: true },
      { text: " across corporate, civil service, and independent work — keeping ", bold: false },
      { text: "every record accurate", bold: true },
      { text: " and ", bold: false },
      { text: "every system human.", bold: true }
    ],
    marqueeItems: [
      "Ricky Putra Globalindo",
      "AEON Sentul City",
      "Badan Kepegawaian Negara",
      "Universitas Negeri Jakarta",
      "Rumah Konsul",
      "Eloquentia",
      "Lucentia",
      "Evidentia"
    ],
    spotlights: [
      {
        quote: "Graduated with a <strong>3.81 / 4.00 Cumulative GPA</strong> in Industrial & Organizational Psychology from Universitas Negeri Jakarta — applying behavioral observation, psychological assessment, and fair people systems in both corporate and civil service environments.",
        secondary: "From senior executive (JPT) assessment centers at Badan Kepegawaian Negara to 2,000+ mass-hiring candidates at AEON Sentul City and multi-entity payroll at Ricky Putra Globalindo.",
        name: "Education & Foundation",
        role: "Universitas Negeri Jakarta · 2020 – 2024",
        image: "pfp.webp",
        imagePos: "center 18%"
      },
      {
        quote: "Led the <strong>National Essay Competition (Psychology Expo UNJ)</strong> as Person in Charge — defining themes, structuring the full rundown, drafting Terms & Conditions, and coordinating university MoUs across a <strong>100+ member committee</strong>.",
        secondary: "Also served as Chief Executive of the Psychology Health Care leadership election at FPPsi UNJ, overseeing candidate vetting, voting compliance, and formal handover.",
        name: "Leadership & Governance",
        role: "Psychology Expo UNJ & FPPsi · 2021 – 2022",
        image: "abouts.webp",
        imagePos: "center 22%"
      },
      {
        quote: "Planned and executed <strong>six months of monthly public events</strong> for Rumah Konsul — owning initial briefings, speaker outreach, registration, logistics, and live Zoom & Google Meet operations from start to wrap-up.",
        secondary: "Paired with ongoing freelance workflow trackers, financial reconciliations, operational documentation, and web builds since November 2024.",
        name: "Operations & Activation",
        role: "Rumah Konsul & Independent Ventures · 2022 – Present",
        image: "assets/km/ARCH3.webp",
        imagePos: "center center"
      }
    ]
  },

  processSection: {
    heading: "Three pillars.\nOne clear baseline.",
    steps: [
      {
        number: "01",
        title: "Understand the people before the process.",
        description: "Every strong workplace system begins with careful observation. Rooted in Industrial & Organizational Psychology, I evaluate behavior fairly, listen closely to team needs, and spot friction before it turns into turnover or error.",
        pills: ["IO Psychology", "Competency Assessment"],
        image: "assets/km/HUMAN.webp",
        imageAlt: "Atmospheric urban silhouette representing human observation",
        imagePos: "center center"
      },
      {
        number: "02",
        title: "Build one clean, reliable operating system.",
        description: "Accuracy comes from structure. I pair verified HRIS attendance logs, Excel calculation trackers, and compliant documentation with clear written and visual communication so every stakeholder stays aligned.",
        pills: ["HRIS & Payroll", "Policy Compliance", "Excel & Sheets"],
        cards: [
          {
            title: "The systems",
            description: "Monthly payroll calculations, BPJS Ketenagakerjaan & Kesehatan reconciliation, HRIS pre-cut-off checks, contracts, and structured Excel financial trackers.",
            image: "assets/km/NATURE2.webp",
            imageAlt: "Misty forest road photography representing steady operational pathways",
            aspect: "portrait"
          },
          {
            title: "The words",
            description: "Employment policies, competency assessment reports, operational SOPs, research summaries — plus reflective essays and poetry published in Eloquentia.",
            image: "write.webp",
            imageAlt: "Assessment Center presentation frame",
            aspect: "square"
          },
          {
            title: "The visual form",
            description: "Documentary street and architectural photography in Lucentia, conceptual editorial collage in Evidentia, and clean static web builds.",
            image: "design.webp",
            imageAlt: "Critical Thinking editorial collage poster",
            aspect: "contain"
          }
        ]
      },
      {
        number: "03",
        title: "Deliver on schedule, every single cycle.",
        description: "Payroll dates, hiring batches, and client deadlines do not wait. Bilingual in Bahasa Indonesia and English, I keep files audit-ready, communicate clearly across departments, and follow through from kickoff to handover.",
        pills: ["Bogor / Jakarta", "On-site & Remote", "ID / EN Fluent"],
        image: "assets/km/ARCH3.webp",
        imageAlt: "Moonlit architectural silhouette representing calm reliable execution",
        imagePos: "center center"
      }
    ]
  },

  faqSection: {
    heading: "The things worth asking before we work together.",
    cardCaptions: [
      "HR Generalist · IO Psychology · Bogor / Jakarta",
      "Payroll, BPJS, HRIS & High-Volume Recruitment",
      "B.Sc. Psychology · GPA 3.81 / 4.00 · UNJ",
      "Writing, Photography & Visual Communication"
    ],
    cardPrompt: "Still have a question?\nLet’s get it cleared up.",
    categories: ["General", "HR & Ops", "Creative", "Logistics"],
    items: {
      "General": [
        {
          q: "Who is Khaerul and what roles are you focused on?",
          a: "I’m Muhammad Khoerul Umam Ramdani (Khaerul Moenawar), an Industrial & Organizational Psychology graduate from Universitas Negeri Jakarta (GPA 3.81/4.00) focused on Human Resources Generalist, HR Operations, Payroll & HRIS Administration, People & Culture, and Talent Acquisition roles — alongside selective freelance operations and creative collaborations."
        },
        {
          q: "Where can I view or download your complete CV?",
          a: "My full, original two-page CV PDF is hosted directly on this site. You can view it in your browser or download it immediately from the top bar, the Quick Access row above, the Contact drawer, or the footer — no forms or sign-ups required."
        },
        {
          q: "How does your psychology degree shape your HR work?",
          a: "My Industrial & Organizational Psychology training grounds my daily operations in evidence-based behavioral observation, standardized psychological testing, competency-based interviewing, and fair employee relations — bridging policy compliance with genuine empathy."
        },
        {
          q: "What makes your profile distinct from a typical generalist?",
          a: "I combine operational rigor (multi-entity payroll, BPJS billing reconciliation, pre-cut-off HRIS verification, Excel trackers) with strong writing, editorial clarity, and visual communication skills — meaning policies, onboarding decks, reports, and internal communications are both accurate and easy for people to understand."
        }
      ],
      "HR & Ops": [
        {
          q: "What payroll and BPJS administration experience do you have?",
          a: "At Ricky Putra Globalindo, I processed monthly payroll calculations — allowances, statutory deductions, and overtime — across the parent company and multiple subsidiary entities, while reconciling monthly BPJS Ketenagakerjaan, BPJS Kesehatan, and corporate insurance enrollments, member updates, and billing statements."
        },
        {
          q: "Have you handled high-volume recruitment and assessment?",
          a: "Yes. At AEON Sentul City, I coordinated interview schedules, candidate shortlists, psychological testing, competency-based interviews, and twice-weekly onboarding across two mass-hiring batches totaling 2,000+ applicants. At Badan Kepegawaian Negara (BKN), I supported senior executive (JPT) and administrator assessment center sessions and formal competency reporting."
        },
        {
          q: "Which HR, spreadsheet, and workplace tools do you use?",
          a: "HRIS Administration platforms, Payroll & BPJS Portals, Microsoft Office (Excel, Word, PowerPoint, Teams), Google Workspace (Sheets, Docs, Drive), Zoom, Google Meet, plus HTML/CSS/JS for lightweight internal web tools and documentation."
        },
        {
          q: "What employee lifecycle documents have you managed?",
          a: "Employment contracts, internal transfer letters, salary adjustment notices, disciplinary notices, attendance and leave reconciliation logs, and internal audit-ready personnel files."
        }
      ],
      "Creative": [
        {
          q: "What are Eloquentia, Lucentia, and Evidentia?",
          a: "They are the three pillars of my personal creative archive. Eloquentia gathers 11 essays, reflections, and poems; Lucentia curates 4 documentary photography series (27 plates) hosted at kmarchive.vercel.app; and Evidentia is my ongoing visual communication and editorial collage study."
        },
        {
          q: "Do you take on freelance operations or web/visual projects?",
          a: "Yes. Since November 2024 I’ve worked independently building Excel/Google Sheets financial and project trackers, operational documentation, research summaries, digital assets, and clean responsive websites."
        },
        {
          q: "Where can I read your writing or view more photography?",
          a: "Explore the full interactive archive at kmarchive.vercel.app (both Eloquentia and Lucentia), read articles on Medium (@khaerulmoenawar), or inspect my ongoing visual collage study directly in the Evidentia viewer on this page."
        }
      ],
      "Logistics": [
        {
          q: "Where are you based and how do you work?",
          a: "I’m based in Bogor / Jakarta, Indonesia (WIB / UTC+7), and I’m comfortable working on-site in Jabodetabek, hybrid, or fully remote with distributed teams."
        },
        {
          q: "What languages do you work in?",
          a: "Bahasa Indonesia (Native) and English (Professional Working Proficiency) — comfortable writing HR policies, competency reports, business correspondence, and editorial work in both."
        },
        {
          q: "What is the fastest way to reach you?",
          a: "Email khaerulramdanipsi@gmail.com, send a message via the Contact drawer right here on the site, call or WhatsApp +62 851-2805-0512, or connect on LinkedIn at linkedin.com/in/khaerulmoenawar."
        }
      ]
    }
  },

  scrambleWall: {
    anchorLine: "So let’s work with intention.",
    columns: [
      "The world gets more interesting when you pay attention. A payroll log checked twice before cut-off, a quiet pause during an interview, a shaft of window light across concrete — every detail reveals what a system truly values.\n\nMost friction inside teams never arrives with a siren. It accumulates quietly in mismatched attendance records, vague job expectations, and policies written without the people who live by them.\n\nClarity is rarely about being louder. It is coherence: reliable trackers, compliant contracts, fair behavioral observation, and words chosen with care.",
      "Understanding people is a form of curiosity. In Industrial & Organizational Psychology, observation comes before assumption. Listen first, verify the data, and build processes that hold up on ordinary Tuesdays.\n\nAcross parent and subsidiary companies, mass-hiring rooms of two thousand applicants, and state civil service assessment centers, trust is earned through precision.\n\nWhen every piece lines up — attendance, BPJS coverage, contracts, onboarding — teams stop worrying about administration and focus on meaningful work.",
      "Every judgment starts before a word is read. A clean spreadsheet, a thoughtful onboarding morning, a candid photograph framed with restraint.\n\nThrough writing in Eloquentia, light studies in Lucentia, and visual collage in Evidentia, creativity keeps my eye sharp for structure, rhythm, and human nuance.\n\nNoticing more. Assuming less. Always becoming.",
      "Good HR operations feel calm because the rigor happened ahead of schedule. Reconcile before billing closes. Audit personnel files before internal checks. Document expectations clearly so nobody is left guessing.\n\nFrom Bogor and Jakarta to remote digital ventures, the baseline stays identical: respect people’s time, protect accuracy, and leave every workflow clearer than you found it.",
      "Curiosity is my starting point. Psychology taught me how people think, connect, and grow; HR taught me how organizations keep their promises; writing and photography taught me how to see.\n\nWhether you’re hiring an HR Generalist who cares deeply about both compliance and culture, or looking for a thoughtful collaborator — let’s make something lasting."
    ]
  },

  closingCta: {
    background: "assets/km/ARCH.webp",
    headline: "Let’s find where I can\nadd value to your team",
    primaryLabel: "View full CV (PDF)",
    secondaryLabel: "Send a message",
    footnoteTitle: "Available now.",
    footnoteText: "Open to Human Resources Generalist, HR Operations, Payroll & HRIS, Talent Acquisition roles in Bogor / Jakarta or remote — plus thoughtful creative collaborations.",
    stripItems: ["Ricky Putra Globalindo", "AEON Sentul City", "BKN", "UNJ · 3.81", "KM’s Archive"]
  },

  footer: {
    philosophyTitle: "Philosophy",
    philosophyText: "The world gets more interesting when you pay attention. Whether building trustworthy HR systems or framing words and light, my goal is to make clarity felt before it has to be explained."
  }
};

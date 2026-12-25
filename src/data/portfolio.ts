export type ProjectAccentId = "default" | "zeriq" | "tony" | "nexora";

export const SITE = {
  brand: "YOGII",
  fullName: "Yogeshwaran V",
  roleBadge: "Software developer · Chennai",
  taglineLeft: "Java backends",
  taglineRight: "Applied AI",
  lede: "Final-year Computer Science & Engineering student graduating in 2027. I build Spring Boot APIs and AI-powered web and Android applications.",
  status: "Open to software engineering & backend roles",
  portraitSrc: "/assets/yogii-hero.webp",
  portraitAlt: "Stylized, blue rim-lit portrait of Yogeshwaran V",
  portraitCaption: "Developer · 2027",
  cvHref: "/assets/Yogeshwaran_Software_Engineer_CV.pdf",
  email: "yogeshwaranv2006@gmail.com",
  location: "Chennai, Tamil Nadu",
  ogUrl: "https://yogeshwaran-portfolio.boiledswift128.chatgpt.site/",
  ogImage: "https://yogeshwaran-portfolio.boiledswift128.chatgpt.site/assets/signal.webp",
  favicon: "/assets/favicon.png",
} as const;

export const NAV_ITEMS = [
  { href: "#work", label: "Work", index: "01" },
  { href: "#experience", label: "Experience", index: "02" },
  { href: "#skills", label: "Skills", index: "03" },
  { href: "#contact", label: "Contact", index: "04" },
] as const;

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectItem {
  id: Exclude<ProjectAccentId, "default">;
  index: string;
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  lead: string;
  facts: string[];
  tags: string[];
  links: ProjectLink[];
}

export const CORE_PROJECTS: ProjectItem[] = [
  {
    id: "zeriq",
    index: "01",
    eyebrow: "Web app · TECHNOVA internship project",
    titlePrefix: "Zeriq",
    titleAccent: "AI",
    lead: "An AI study companion. Students ask questions, work through lessons, take quizzes and keep notes in one place.",
    facts: [
      "Spring Boot REST endpoints for courses, lessons, quizzes, progress and study notes, backed by MySQL through Spring Data JPA.",
      "Gemini powers the tutoring. Installable as a PWA with an offline fallback page.",
      "11 passing JUnit 5 and MockMvc tests covering login, study-note CRUD and missing required inputs.",
    ],
    tags: ["Java 17", "Spring Boot", "MySQL", "Gemini API", "JUnit 5"],
    links: [
      { label: "Source on GitHub", href: "https://github.com/yogii1019/Zeriq_Ai-01-" },
      { label: "View API tests", href: "https://github.com/yogii1019/Zeriq_Ai-01-/tree/test/zeriq-api-coverage" },
    ],
  },
  {
    id: "tony",
    index: "02",
    eyebrow: "Android app · personal assistant",
    titlePrefix: "T",
    titleAccent: "ony",
    lead: "A personal assistant for Android that combines Gemini chat, voice input and spoken replies.",
    facts: [
      "Kotlin and Jetpack Compose UI, with state held in a ViewModel and StateFlow.",
      "Retrofit sends requests to Gemini through a repository and use-case layer.",
      "Room stores data locally, and the assistant handles basic commands offline.",
    ],
    tags: ["Kotlin", "Jetpack Compose", "Room", "Retrofit", "Gemini API"],
    links: [
      { label: "Source on GitHub", href: "https://github.com/yogii1019/PersonalAIAsistant" },
    ],
  },
];

export const NEXORA = {
  id: "nexora" as const,
  index: "03",
  eyebrow: "AI-powered personal life operating system",
  titlePrefix: "NEX",
  titleAccent: "ORA",
  tagline: "Your Life. One Intelligent System.",
  status: "Under development",
  lead: "An intelligent, AI-powered personal management platform that brings everyday productivity, career management, financial tracking, personal goals and digital organization into one interconnected ecosystem.",
  sub: "Unlike conventional productivity apps, NEXORA aims to include a conversational assistant that understands natural language commands and carries out authorized actions across its modules.",
  sidebar: ["Dashboard", "Planner", "Career", "Finance", "Goals", "Notes", "Wellness"],
  chartHeights: ["35%", "55%", "42%", "70%", "50%", "85%", "60%"],
  promptText: "Move my gym session to 7 am tomorrow",
  modules: [
    { name: "Intelligent dashboard", desc: "Overview of daily activity and personal progress.", ai: false },
    { name: "Smart planner", desc: "AI-assisted tasks, scheduling and reminders.", ai: false },
    { name: "Career management", desc: "Job application tracking, interviews and skill development.", ai: false },
    { name: "Financial management", desc: "Expense tracking, budgeting and financial insights.", ai: false },
    { name: "Goal management", desc: "Personal goal setting and progress monitoring.", ai: false },
    { name: "Notes & documents", desc: "Centralized digital knowledge management.", ai: false },
    { name: "Health & wellness", desc: "Personal wellness and habit tracking.", ai: false },
    { name: "AI assistant", desc: "Context-aware chat with authorized action execution.", ai: true },
    { name: "Secure authentication", desc: "Privacy-focused design with user-specific data isolation.", ai: false },
  ],
  stack: [
    { label: "Frontend", items: [{ name: "Next.js" }, { name: "React" }, { name: "TypeScript" }] },
    { label: "Backend", items: [{ name: "Java" }, { name: "Spring Boot" }] },
    { label: "Database", items: [{ name: "PostgreSQL" }] },
    { label: "DevOps", items: [{ name: "Docker" }, { name: "GitHub Actions" }] },
    { label: "Architecture", items: [{ name: "Modular full-stack" }] },
    {
      label: "AI",
      items: [
        { name: "LLM integration (planned)", planned: true },
        { name: "NLP (planned)", planned: true },
      ],
    },
  ],
  vision:
    "To end the dependence on fragmented productivity apps with one unified, intelligent and privacy-conscious personal digital ecosystem.",
};

export const EXPERIENCE = [
  {
    date: "Oct – Nov 2026",
    role: "Artificial Intelligence Intern",
    org: "Corizo · Remote",
    description:
      "Preprocessed data, engineered features and evaluated machine learning models with Python and scikit-learn.",
  },
  {
    date: "Aug 2026",
    role: "Data Analyst Intern",
    org: "Corizo · Remote",
    description: "Cleaned structured datasets in Python and visualised patterns for project reports.",
  },
  {
    date: "Jun – Jul 2026",
    role: "Java Full-Stack Intern",
    org: "TECHNOVA",
    description: "Built ZeriqAI as an individual project and tested its REST API requests in Postman.",
  },
] as const;

export const EDUCATION = {
  degree: "B.E. Computer Science & Engineering",
  school: "Agni College of Technology, Chennai · 2023 – 2027",
} as const;

export const SKILLS = [
  {
    category: "Backend",
    items: "Java, Spring Boot, Spring Data JPA, REST APIs, MySQL",
    pills: ["Java", "Spring Boot", "Spring Data JPA", "REST APIs", "MySQL"],
  },
  {
    category: "Data & AI",
    items: "Python, scikit-learn, data cleaning, feature engineering, Gemini API",
    pills: ["Python", "scikit-learn", "Data cleaning", "Feature engineering", "Gemini API"],
  },
  {
    category: "Web & Android",
    items: "JavaScript, Tailwind CSS, Kotlin, Jetpack Compose, Room, Retrofit",
    pills: ["JavaScript", "Tailwind CSS", "Kotlin", "Jetpack Compose", "Room", "Retrofit"],
  },
  {
    category: "Testing & tools",
    items: "JUnit 5, MockMvc, Postman, Git",
    pills: ["JUnit 5", "MockMvc", "Postman", "Git"],
  },
] as const;

export const SOCIALS = [
  {
    name: "GitHub",
    handle: "@yogii1019",
    note: "Projects & source code",
    href: "https://github.com/yogii1019",
    variant: "default" as const,
  },
  {
    name: "LinkedIn",
    handle: "Yogeshwaran V",
    note: "Professional profile",
    href: "https://www.linkedin.com/in/yogeshwaran-v-techi/",
    variant: "default" as const,
  },
  {
    name: "Instagram",
    handle: "@_yogii.v_",
    note: "Personal profile",
    href: "https://www.instagram.com/_yogii.v_/",
    variant: "instagram" as const,
  },
] as const;

/**
 * Unified 3D Orbital Core -> Particle Tunnel scroll keyframes.
 * Normalized document scroll progress (`0.00` top of hero -> `1.00` bottom of footer):
 *
 * - 0.00 – 0.14  HERO DOCKING:
 *   Orbital Core docked on the right side behind/beside the portrait frame,
 *   tracking pointer parallax and subtle hover reactivity while camera sits at z = 30.
 *
 * - 0.14 – 0.32  DOCK-TO-TUNNEL LAUNCH:
 *   Orbital Core smoothly undocks toward world center, scales up slightly, and opens
 *   the surrounding 2600-particle additive network tunnel (1100 on mobile) + lines.
 *
 * - 0.32 – 1.00  TUNNEL FLIGHT & LANDMARKS:
 *   Camera scrubs z: 30 -> -140 with subtle x/y mouse parallax and roll (rotation.z),
 *   flying past 4 wireframe landmarks:
 *     - Landmark 1: IcosahedronGeometry(4, 1)    cyan   @ ( 10,  2,  -22)  ~p = 0.38
 *     - Landmark 2: TorusGeometry(5, 0.35, ...)  violet @ (-11, -1,  -58)  ~p = 0.54
 *     - Landmark 3: OctahedronGeometry(4.5, 1)   cyan   @ ( 10, -2,  -92)  ~p = 0.72
 *     - Landmark 4: IcosahedronGeometry(6, 2)    violet @ ( -4,  0, -124)  ~p = 0.90
 */
export const SCROLL_KEYFRAMES = {
  dockStart: 0.0,
  dockEnd: 0.14,
  launchStart: 0.14,
  launchEnd: 0.32,
  tunnelStart: 0.32,
  tunnelEnd: 1.0,
  cameraZStart: 30,
  cameraZEnd: -140,
  maxRoll: 0.4,
  landmarks: [
    { name: "Icosahedron (inner)", z: -22, approxProgress: 0.38, color: "#5ee7ff" },
    { name: "Torus ring", z: -58, approxProgress: 0.54, color: "#8f7dff" },
    { name: "Octahedron", z: -92, approxProgress: 0.72, color: "#5ee7ff" },
    { name: "Icosahedron (outer)", z: -124, approxProgress: 0.9, color: "#8f7dff" },
  ],
} as const;

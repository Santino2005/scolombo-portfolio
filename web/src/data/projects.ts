import type { StaticImageData } from "next/image";
import bravitoLogin from "@/assets/projects/bravito-login.webp";
import bravitoPoster from "@/assets/projects/bravito-demo-poster.webp";
import timonTest from "@/assets/projects/mi-test.webp";
import genopassLogin from "@/assets/projects/genopass-home.webp";
import aureaPoster from "@/assets/projects/aurea-poster.webp";
import aureaReview from "@/assets/projects/aurea-review.webp";
import aureaStudent from "@/assets/projects/aurea-student.webp";
import vinchiPaid from "@/assets/projects/vinchi-paid.webp";
import vinchiPay from "@/assets/projects/vinchi-pay.webp";
import qjCurve from "@/assets/projects/quantumjam-curva-energia.webp";
import qjHardware from "@/assets/projects/quantumjam-ibm-marrakesh.webp";
import segundosPoster from "@/assets/projects/segundos-poster.webp";
import segundosProfile from "@/assets/projects/segundos-profile.webp";
import segundosCards from "@/assets/projects/segundos-cards.webp";
import visionPoster from "@/assets/projects/vision-poster.webp";
import visionChess from "@/assets/projects/vision-chess.webp";
import visionHomography from "@/assets/projects/vision-homography.webp";

export type ProjectLink = {
  label: string;
  href: string;
  kind: "demo" | "repo" | "download";
};

export type Metric = { value: string; label: string };
export type Milestone = { when: string; text: string };

/** Why a project has no public demo: shown in place of the demo spotlight. */
export type Access = "work" | "private" | "thesis";

export type Project = {
  slug: string;
  year: string;
  title: string;
  subtitle: string;
  area: string;
  summary: string;
  features: string[];
  /** What Santino did, when the project was a team effort. */
  role?: string;
  stack: string[];
  links: ProjectLink[];
  /** Set when the source code can't be shared. */
  privateNote?: string;
  shots?: { src: StaticImageData; caption: string }[];
  /** A recorded walkthrough served from `public/`; `subtitles` means `<src>.{es,en}.vtt` exist next to it. */
  video?: { src: string; poster: StaticImageData; caption: string; subtitles?: boolean };
  /** Big numbers shown when the row opens. Only real, checkable figures. */
  metrics?: Metric[];
  /** What happened when, oldest first. */
  milestones?: Milestone[];
  access?: Access;
  group: ProjectGroup;
};

export type ProjectGroup = "work" | "featured" | "hackathon" | "challenge" | "university" | "more";

/** The sections of the list, in order; they mirror the folders of the portfolio repository. */
export const GROUPS: { id: ProjectGroup; title: string; blurb?: string; compact: boolean }[] = [
  { id: "work", title: "Work", blurb: "Products built for real clients and companies.", compact: false },
  { id: "featured", title: "Selected projects", compact: false },
  { id: "hackathon", title: "Hackathons", blurb: "Built in days, with a demo video for each.", compact: false },
  { id: "challenge", title: "Technical challenges", blurb: "Hiring challenges, solved end to end.", compact: true },
  { id: "university", title: "Universidad Austral", blurb: "Coursework and course projects from Computer Engineering.", compact: true },
  { id: "more", title: "More projects", compact: true },
];

const REPO = "https://github.com/Santino2005/scolombo-portfolio/tree/main";

export const projects: Project[] = [
  {
    slug: "bravito",
    year: "2026",
    title: "Bravito",
    subtitle: "Vocational guidance platform for counselors and students",
    area: "Education, full stack",
    summary:
      "Counselors run each student's vocational guidance process in Bravito: they schedule meetings, assign tasks, run sessions and share material, while students follow their own timeline. Built in Universidad Austral's Lab III for a real client, from product discovery to production.",
    features: [
      "Weekly agenda for the counselor, with tasks per meeting and a session mode that starts from each meeting.",
      "Meeting preparation: agenda topics that carry into the session, and private notes that are never sent to the AI.",
      "An AI chat where the counselor asks about a student's case and gathers career options.",
      "Counselors share YouTube videos, files and links with a student, who finds them all in one place.",
      "CV review against ATS rules and comparison with job offers.",
      "University comparison with every data point as a filter, and starting points by province.",
      "A multiple-intelligences self-assessment (Timón) that students take without creating an account.",
    ],
    role: "Full-stack developer on a team of six, co-leading the product with one teammate: discovery interviews with the client and stakeholders, decisions on infrastructure, architecture and team management, ADRs, and API and web features end to end. 160+ commits.",
    stack: ["Spring Boot", "Java", "PostgreSQL", "Flyway", "Firebase Auth", "Claude API", "OpenPDF", "Next.js", "React", "TanStack Query", "Tailwind", "Playwright"],
    links: [
      { label: "Open Bravito", href: "https://bravitoapp.vercel.app/login", kind: "demo" },
      { label: "Take the Timón assessment", href: "https://v0-prototype-chi-eight.vercel.app", kind: "demo" },
    ],
    privateNote: "University lab project; the code isn't public.",
    shots: [
      { src: bravitoLogin, caption: "Sign-in" },
      { src: timonTest, caption: "Multiple-intelligences assessment (Timón)" },
    ],
    video: {
      src: "/projects/bravito-demo.mp4",
      poster: bravitoPoster,
      caption: "One-minute walkthrough on demo data: agenda, session, test results, shared material, CV and comparators",
      subtitles: true,
    },
    metrics: [
      { value: "6", label: "people on the team" },
      { value: "2", label: "co-leading the product" },
      { value: "160+", label: "commits of mine" },
      { value: "10", label: "months, Mar – Dec 2026" },
    ],
    milestones: [
      { when: "Mar 2026", text: "Discovery with the client and stakeholders to understand the problem." },
      { when: "Jun 2026", text: "Foundations: database schema, CI quality gates, Docker and continuous deployment." },
      { when: "Sep 2026", text: "University results, study plans ingested from any format and shared notes between counselors." },
      { when: "Oct 2026", text: "AI chat about each case, meeting agenda, CV builder with ATS review and professional videos." },
      { when: "Nov 2026", text: "University comparison, starting points by province and talks with a professional." },
    ],
    access: "work",
    group: "work",
  },
  {
    slug: "citypooling",
    year: "2026",
    title: "CityPooling",
    subtitle: "Carpooling app for daily commutes and company trips",
    area: "Mobility, mobile and backend",
    summary:
      "Drivers publish routes and recurring routines, passengers book seats, and communities keep trips among people who know each other. I work on the Flutter app and on the Firebase backend that runs bookings, payments and notifications.",
    features: [
      "Company routes: routines owned by a company, with seats, vehicle and instant booking, listed in driver search.",
      "Passengers leave a company trip with a full refund up to a deadline; admins cancel departures with refunds and email notices.",
      "One current-location service shared by Home, search and trip setup, which keeps the last location when a refresh fails.",
      "Stricter Firestore and Storage rules: verified email for sensitive data, upload size and file type limits, phone validation, all covered by emulator tests.",
      "Ratings recomputed inside transactions, and product analytics events in Mixpanel.",
      "Web push notifications through the service worker, and an admin page that shares open trips over WhatsApp.",
    ],
    role: "Developer on a team of about eight. 220 commits across the app and the backend since September 2026.",
    stack: ["Flutter", "Dart", "Firebase", "Cloud Functions", "Firestore", "Node.js", "Jest", "Mixpanel", "GitHub Actions"],
    links: [],
    privateNote: "Company repositories; the code isn't public.",
    metrics: [
      { value: "220", label: "commits" },
      { value: "~8", label: "developers" },
      { value: "2", label: "apps: Flutter web and mobile" },
    ],
    milestones: [
      { when: "Sep 2026", text: "Joined the team: Flutter app and Firebase backend, starting with the driver's trip cards." },
      { when: "Oct 2026", text: "Admin tools: WhatsApp and daily email broadcasts of open trips, with community and location filters." },
      { when: "Nov 2026", text: "Company trips with full refunds, identity checks through the backend, rating prompts and Mixpanel events." },
    ],
    access: "work",
    group: "work",
  },
  {
    slug: "aurea",
    year: "2026",
    title: "AUREA",
    subtitle: "Automation layer over SIU Guaraní and Moodle",
    area: "Education, hackathon",
    summary:
      "Built at HackAI 2026 for Universidad Austral. AUREA reads academic records from SIU Guaraní and keeps Moodle in step with them, starting with removing students from a course once SIU records that they passed it. During the hackathon it ran only on generated, realistic data.",
    features: [
      "Student office home with what awaits a decision, and a review flow that shows SIU, the rule and the course side by side for each case.",
      "An audit log that explains what AUREA did and why, and removal rules the office can edit.",
      "Student home with what to do, new grades, classes and notices, plus exams and progress through the study plan.",
      "Teacher view with submissions to grade and the road to each section's grade record.",
      "A grade check that reports disagreements between Moodle and SIU before any student is removed.",
      "A redesign in Universidad Austral's look: night-blue institutional band, Austral blue actions and classical capitals, every colour pair checked at WCAG AA.",
    ],
    role: "Team of three. I built the office, student and teacher views, the grade check and the Austral-look redesign shown in the video.",
    stack: ["TypeScript", "Node.js", "PostgreSQL", "Moodle", "Vitest", "Playwright", "ESLint", "Podman", "Nix"],
    links: [{ label: "Project folder", href: `${REPO}/Hackathons/AUREA`, kind: "repo" }],
    privateNote: "Hackathon repository; the code isn't public. The folder has the video and screenshots.",
    video: { src: "/projects/aurea-demo.mp4", poster: aureaPoster, caption: "One-minute walkthrough on synthetic data: office, student and teacher", subtitles: true },
    shots: [
      { src: aureaReview, caption: "Office: reviewing one case" },
      { src: aureaStudent, caption: "Student home" },
    ],
    metrics: [
      { value: "4th", label: "place out of 10 teams" },
      { value: "3", label: "people on the team" },
      { value: "3", label: "views: office, student, teacher" },
    ],
    group: "hackathon",
  },
  {
    slug: "vinchi",
    year: "2026",
    title: "Vinchi",
    subtitle: "Private payments with advanced yield, on Midnight",
    area: "Blockchain, hackathon",
    summary:
      "Built for the Midnight hackathon. You deposit USDC for a term and get lUSDv right away for the principal plus the yield it will earn; you pay merchants privately with it, and when the lot matures it keeps earning as mUSDv. Midnight's note model keeps amounts and recipients off the public ledger.",
    features: [
      "Deposits mint the principal plus the advanced yield at 12% APR, one private note per lot.",
      "Private payments to .midnight merchants consume lots oldest first; the change keeps its lot's maturity date.",
      "A keeper snapshots the yield index at maturity and turns the lot into rebasing mUSDv.",
      "The demo splits the screen into what you see (your decrypted notes) and what the network sees (commitments, nullifiers and the note tree root).",
      "Compact contracts for the vault, batches, private transfers, merchant registry and yield index, plus a dApp that deposits through Lace on a local Midnight devnet.",
    ],
    role: "Team of three. I worked on the Midnight-native spec and the dApp front end, and built the simulated demo in the video.",
    stack: ["Midnight Compact", "Zero-knowledge proofs", "TypeScript", "React", "Vite", "Lace", "Node.js", "Docker"],
    links: [
      { label: "Project folder", href: `${REPO}/Hackathons/Vinchi`, kind: "repo" },
      { label: "Spec on GitHub", href: "https://github.com/ianespinillo/vinchi", kind: "repo" },
    ],
    video: { src: "/projects/vinchi-demo.mp4", poster: vinchiPaid, caption: "Simulated wallet: deposit, private payment, maturity and withdrawal", subtitles: true },
    shots: [
      { src: vinchiPay, caption: "Paying a merchant: which lot the money comes from" },
      { src: vinchiPaid, caption: "After paying: the ledger only sees commitments and nullifiers" },
    ],
    metrics: [
      { value: "5th", label: "place out of 16 teams" },
      { value: "3", label: "people on the team" },
      { value: "12%", label: "APR advanced up front" },
    ],
    group: "hackathon",
  },
  {
    slug: "printscript",
    year: "2026",
    title: "PrintScript",
    subtitle: "An interpreter for a small typed teaching language",
    area: "Languages, Java",
    summary:
      "PrintScript is the language of the Software Engineering course: a typed, JavaScript-like language with its own lexer, parser, semantic analysis, interpreter, formatter and linter, published as a library that the Snippet Searcher platform runs.",
    features: [
      "Interpreter pipeline for language versions 1.0 and 1.1: tokens, syntax tree, semantic checks and execution.",
      "A REPL and a CLI to run, validate, format and lint files.",
      "Formatter and static analyzer configured with YAML rules.",
      "Streaming execution with an input queue, so programs that read input run from the browser.",
      "Published as Gradle packages consumed by the platform's services.",
    ],
    role: "Sole contributor to the 2026 interpreter.",
    stack: ["Java 21", "Gradle", "JUnit 5", "JaCoCo", "GitHub Actions", "GitHub Packages"],
    links: [{ label: "Interpreter on GitHub", href: "https://github.com/IngsisPrintScript2026/PrintScript", kind: "repo" }],
    metrics: [
      { value: "2", label: "language versions, 1.0 and 1.1" },
      { value: "6", label: "stages: lexer to linter" },
      { value: "1", label: "contributor: me" },
    ],
    group: "university",
  },
  {
    slug: "snippet-searcher",
    year: "2025 – 2026",
    title: "Snippet Searcher",
    subtitle: "A platform to write, share, test and lint PrintScript snippets",
    area: "Distributed systems, full stack",
    summary:
      "The web platform around PrintScript: users write, share, test, lint and format snippets, served by Spring Boot microservices behind NGINX on Azure. I worked on it two years in a row, on two different teams.",
    features: [
      "Snippets are linted and formatted automatically through an outbox, and revalidated when the parser version changes.",
      "A rule catalog with toggles and typed values, and per-snippet tests that report their result.",
      "Sharing with permissions managed by a separate service, and Auth0 sign-in.",
      "Interactive execution from the browser, with an input queue.",
      "Deployed on Azure VMs behind NGINX with HTTPS, using Docker Compose, GitHub Actions and New Relic.",
    ],
    role: "2025: owned the snippet service and the infrastructure (200+ commits). 2026: the snippet service and the web UI.",
    stack: ["Java 21", "Spring Boot", "PostgreSQL", "Redis", "Auth0", "React", "Vite", "Cypress", "Docker", "NGINX", "Azure", "New Relic"],
    links: [{ label: "2025 snippet service", href: "https://github.com/IngsisPrintScript/snippet-service-Ingsis", kind: "repo" }],
    metrics: [
      { value: "200+", label: "commits in 2025" },
      { value: "2", label: "years, two teams" },
    ],
    milestones: [
      { when: "2025", text: "Owned the snippet service and the Azure infrastructure: NGINX, HTTPS, Docker Compose and CI." },
      { when: "2026", text: "Snippet service again, plus the web UI and the outbox that lints and formats snippets." },
    ],
    group: "university",
  },
  {
    slug: "advanced-agent",
    year: "2026",
    title: "advanced-agent",
    subtitle: "A multi-agent system that analyses an unknown repository, built without frameworks",
    area: "AI agents, Python",
    summary:
      "For the Artificial Intelligence course: a coding-agent harness that grew into a team of agents. A coordinator delegates to an explorer, a researcher, an implementer, a tester and a reviewer to analyse an unknown FastAPI repository and write a verifiable report, with RAG, per-project memory, guardrails and observability, using only the OpenAI and Tavily SDKs.",
    features: [
      "A coordinator that owns no tools and delegates to five specialised subagents, each with its own tools.",
      "RAG over a curated corpus, and web search when the corpus isn't enough.",
      "Per-project memory that briefs the next run with what earlier runs learned.",
      "Config-driven security policies that fail closed, no-progress nudges and loop guards.",
      "Observability through an event bus: tokens, cost and latency per model call, exported to OpenTelemetry or Phoenix.",
      "A web console that streams every delegation, tool call and retrieval live over Server-Sent Events.",
    ],
    role: "Team project. I built the web console: the Flask server that runs the coordinator and streams its event bus, the agent-team panel, live activity, observability metrics and the final report.",
    stack: ["Python 3.11", "OpenAI API", "Tavily", "Flask", "Server-Sent Events", "OpenTelemetry", "Phoenix", "pytest", "uv", "Ruff"],
    links: [{ label: "Code on GitHub", href: "https://github.com/GarroteSantiago/advanced-agent", kind: "repo" }],
    metrics: [
      { value: "6", label: "agents on the team" },
      { value: "197", label: "automated tests" },
      { value: "0", label: "orchestration frameworks" },
    ],
    group: "university",
  },
  {
    slug: "vision-artificial",
    year: "2026",
    title: "Computer vision",
    subtitle: "Five coursework projects, from gaze tracking to reading a chess game from a photo",
    area: "Academic, computer vision",
    summary:
      "The Computer Vision course at Universidad Austral, as a team of three: a gaze tracker, a Tetris piece classifier, metric localization with a homography, a custom YOLOv8 detector, and a final project that turns a photo of a real chess board into its position.",
    features: [
      "Gaze tracker: MediaPipe eye and iris landmarks; ten frames looking away trigger an alert.",
      "Tetris pieces recognised by shape with Hu moments and a decision tree (74.5% leave-one-out accuracy).",
      "ArUco markers located in millimetres through a planar homography, 2.6 to 5.2 mm error on a scene with known ground truth.",
      "A YOLOv8n trained for people, cars, airplanes and tanks.",
      "Final project: YOLOv8n-pose finds the board, YOLOv8n the 12 piece classes (mAP50 0.979), a homography maps them to squares and the app returns the FEN with a Lichess link.",
    ],
    role: "Team of three. My commits are in TP2: the dataset of photos for each piece, the Hu-moment extraction and the live camera demo. For this portfolio I also built the demo page and video, generated by running each project's own code.",
    stack: ["Python", "OpenCV", "MediaPipe", "scikit-learn", "YOLOv8", "Ultralytics", "python-chess", "Gradio"],
    links: [
      { label: "Open the demo page", href: "/demos/vision-artificial/index.html", kind: "demo" },
      { label: "Project folder", href: `${REPO}/IngenieriaAustral/VisionArtificial`, kind: "repo" },
    ],
    video: {
      src: "/projects/vision-artificial-demo.mp4",
      poster: visionPoster,
      caption: "A walk through the five projects, with results produced by their own code",
    },
    shots: [
      { src: visionChess, caption: "Final project: squares and pieces detected on a real board" },
      { src: visionHomography, caption: "TP3: markers located in millimetres, camera and top-down view" },
    ],
    metrics: [
      { value: "5", label: "projects" },
      { value: "0.979", label: "mAP50 on 12 chess pieces" },
      { value: "2.6–5.2", label: "mm error with a homography" },
    ],
    group: "university",
  },
  {
    slug: "uberclocked",
    year: "2025",
    title: "UberClocked",
    subtitle: "Custom PC builder and hardware store",
    area: "E-commerce, full stack",
    summary:
      "People pick parts for a custom PC and UberClocked checks that they fit together before checkout. It also has a hardware catalog, a community marketplace and company accounts with discounts.",
    features: [
      "Compatibility checks for sockets, memory and power supply while building a PC.",
      "Catalog with filters by technical specification and product search by SKU.",
      "Community posts where buyers show interest and pay to get the seller's contact.",
      "Company accounts: users join their company by email domain and get its discount.",
      "Checkout with Mercado Pago and product reviews per user.",
    ],
    role: "Backend with one teammate: users, companies and discounts, products, purchases and the community. 36 commits.",
    stack: ["Java 21", "Spring Boot", "Spring Security", "Auth0", "PostgreSQL", "Mercado Pago", "React 19", "Vite", "TypeScript", "Tailwind", "Storybook", "Playwright"],
    links: [
      { label: "Open UberClocked", href: "https://uberclocked.vercel.app", kind: "demo" },
      { label: "Backend on GitHub", href: "https://github.com/Uberclocked/backend", kind: "repo" },
    ],
    group: "university",
  },
  {
    slug: "scolar",
    year: "2026",
    title: "Scolar",
    subtitle: "School management for many institutions in one platform",
    area: "Education, full stack",
    summary:
      "A global admin creates schools and each school's admin loads cycles, terms, subjects, courses, students and teachers. Grades, attendance, bulletins and a forum live in a web app that changes with each role.",
    features: [
      "Each institution's data is kept apart, and new admins get an email invite to set their password.",
      "Access tokens signed with the platform's own RSA key, with a published JWKS.",
      "Official bulletin, forum inbox, exports and bulk student import.",
      "An in-app assistant and dark mode.",
      "Runs with Docker Compose, with OpenAPI docs and a local mail catcher for development.",
    ],
    stack: ["Java", "Spring Boot", "PostgreSQL", "Next.js", "React", "TanStack Query", "Tailwind", "Docker"],
    links: [],
    privateNote: "Product in development; the code isn't public.",
    access: "private",
    group: "featured",
  },
  {
    slug: "genopass",
    year: "2026",
    title: "GenoPass PRO",
    subtitle: "Visitor access control with QR badges",
    area: "Technical challenge, full stack",
    summary:
      "Built for the Geno Insights hiring challenge: a local-only visitor log became a central system where guards register visitors, issue QR badges and record exits.",
    features: [
      "Guard station with live visitor counts and webcam photo capture.",
      "A QR badge per visit, scanned from the browser to record the exit.",
      "Guard sign-in with hashed PINs.",
      "Daily and historical visitor logs exported to Excel.",
      "Unit and integration tests above 80% coverage.",
    ],
    stack: ["Java 21", "Spring Boot", "Spring Data JPA", "PostgreSQL", "Supabase Storage", "Apache POI", "React 19", "Vite", "JaCoCo"],
    links: [
      { label: "Open GenoPass", href: "https://genopasspro.vercel.app", kind: "demo" },
      { label: "Code on GitHub", href: `${REPO}/Challenges/GenoPass`, kind: "repo" },
    ],
    shots: [{ src: genopassLogin, caption: "Guard sign-in" }],
    metrics: [
      { value: "80%+", label: "test coverage" },
      { value: "1", label: "QR badge per visit" },
    ],
    group: "challenge",
  },
  {
    slug: "zerodebt",
    year: "2025",
    title: "ZeroDebt",
    subtitle: "Shared expenses and who owes whom",
    area: "Android app",
    summary:
      "For trips, shared flats and dinners: everyone logs what they paid, and ZeroDebt works out the fewest transfers that settle the group.",
    features: [
      "Groups for trips, roommates or events.",
      "Expenses with description, amount, date and who paid.",
      "Balances that show exactly who owes whom, with the minimum number of payments.",
      "Settled debts kept as payment history.",
    ],
    stack: ["Kotlin", "Jetpack Compose", "Material 3", "MVVM", "StateFlow", "Coroutines", "Navigation Compose"],
    links: [
      { label: "Download the APK", href: "/zeroDebt-SC.apk", kind: "download" },
      { label: "Code on GitHub", href: "https://github.com/Santino2005/Santino-MobileApp-ZeroDebt", kind: "repo" },
    ],
    group: "featured",
  },
  {
    slug: "nufli",
    year: "2026",
    title: "NuFli",
    subtitle: "One backend for a nutrition app and a fitness app",
    area: "Health, backend",
    summary:
      "Shared accounts, nutrition and training for two mobile apps, Nutrity and Flitness, with each domain kept separate and a daily energy balance that combines both.",
    features: [
      "Access tokens with rotating refresh tokens.",
      "Calorie and macro targets from the Mifflin-St Jeor and TDEE formulas.",
      "Training volume, estimated one-rep max and cardio energy burn.",
      "OpenAPI docs and Flyway migrations.",
    ],
    stack: ["Java 21", "Spring Boot", "Spring Security", "PostgreSQL", "Flyway", "Docker"],
    links: [{ label: "Code on GitHub", href: "https://github.com/Sownly/NuFli-bakcend", kind: "repo" }],
    group: "more",
  },
  {
    slug: "vir-ttend",
    year: "2026",
    title: "Vir-ttend",
    subtitle: "School attendance with early dropout alerts",
    area: "Education, contribution",
    summary:
      "A multi-tenant attendance system for primary and secondary schools, by day or by subject, with alerts for repeated absences and monthly reports.",
    features: [
      "A role-based onboarding tour in the client and the demo.",
      "User management and role filters in the demo app.",
      "Fixes to attendance persistence, absence justifications and alerts.",
      "Docker setup.",
    ],
    role: "Contributor: the features listed above.",
    stack: ["NestJS", "MikroORM", "PostgreSQL", "Redis", "Next.js", "React", "Turborepo"],
    links: [{ label: "Code on GitHub", href: "https://github.com/ianespinillo/vir-ttend", kind: "repo" }],
    group: "more",
  },
  {
    slug: "quantumjam",
    year: "2026",
    title: "QuantumJam 2026",
    subtitle: "Beating a classical method where it fails, with a quantum algorithm",
    area: "Quantum computing, hackathon",
    summary:
      "A team of four computed the energy curve of a stretched H4 chain (8 qubits) with VQE and beat CCSD exactly where that classical method breaks down. Every energy was measured with shots, as on real hardware, and the whole judged zone landed within chemical accuracy. As an extra, we ran the problem on IBM's ibm_marrakesh processor and measured what error mitigation recovers.",
    features: [
      "Energy curve at 19 distances, each with its ±σ, against CCSD and the exact energy (FCI).",
      "Beats CCSD in 7 of 7 stretched points (d ≥ 1.8 Å), all within chemical accuracy; maximum error 1.31 mHa.",
      "Equilibrium distance R_e = 0.874 ± 0.077 Å and dissociation energy D_e = 318.4 ± 18.7 mHa.",
      "A custom ansatz (19 excitations, 465 CZ gates) and grouped measurement with an optimal shot budget.",
      "Noise model, error mitigation (symmetry post-selection, ZNE, readout correction) and tapering from 8 to 5 qubits.",
      "A run on ibm_marrakesh: readout correction plus ZNE recovered 52 mHa of the noise error.",
    ],
    role: "Team of four. I computed the classical references (HF, CCSD, FCI), built the shared noise model, the ansatz comparison, error mitigation and qubit tapering, and the results page in the video.",
    stack: ["Python", "Qiskit", "Qiskit Aer", "Qiskit IBM Runtime", "PySCF", "Jupyter", "Nix"],
    links: [
      { label: "Project folder and results", href: `${REPO}/Hackathons/QuantumJam`, kind: "repo" },
      { label: "Team repository", href: "https://github.com/Santiago-Garrote/QJ", kind: "repo" },
    ],
    video: { src: "/projects/quantumjam-demo.mp4", poster: qjCurve, caption: "The results page: energy curve, error against FCI, hardware run and decisions", subtitles: true },
    shots: [
      { src: qjCurve, caption: "VQE follows the exact energy while CCSD drifts up to 30.6 mHa away" },
      { src: qjHardware, caption: "The same problem on ibm_marrakesh, before and after mitigation" },
    ],
    metrics: [
      { value: "4th", label: "place out of 12 teams" },
      { value: "7/7", label: "stretched points beating CCSD" },
      { value: "1.31", label: "mHa maximum error" },
    ],
    group: "hackathon",
  },
  {
    slug: "segundos-fc",
    year: "2026",
    title: "Segundos FC",
    subtitle: "Which World Cup 2026 matches are worth your time",
    area: "Web, AI, hackathon",
    summary:
      "Built at Universidad Austral's \"Tu tiempo, tu Mundial\" hackathon. The 2026 group stage packs 72 matches into a few weeks, many during work or school hours in Argentina. Segundos FC ranks every match for each person from their favorite teams and players, free hours and taste for history, virality or upsets, so they only watch the ones worth it.",
    features: [
      "Profile questions and favorite teams, saved in the browser.",
      "Every match ranked by relevance and sorted into must-watch, relevant and highlights only, with the hours each list takes.",
      "A daily cap on full matches that demotes lower-priority games competing for the same day.",
      "Gemini adjusts the ranking weights and infers teams from a free-text answer, with a local fallback if it fails.",
      "Results from the last four World Cups as one of the weighting factors.",
    ],
    role: "Built with one teammate.",
    stack: ["React", "Vite", "TypeScript", "Gemini API", "GitHub Pages"],
    links: [
      { label: "Open Segundos FC", href: "https://segundofs-fc.github.io/segundos-fc/", kind: "demo" },
      { label: "Project folder", href: `${REPO}/Hackathons/SegundosFC`, kind: "repo" },
      { label: "Code on GitHub", href: "https://github.com/segundofs-fc/segundos-fc", kind: "repo" },
    ],
    video: { src: "/projects/segundos-fc-demo.mp4", poster: segundosPoster, caption: "Building a profile, the ranked matches and the category filters", subtitles: true },
    shots: [
      { src: segundosProfile, caption: "The profile: teams, players, free hours and preferences" },
      { src: segundosCards, caption: "Each match with the reasons behind its rank" },
    ],
    metrics: [
      { value: "5th", label: "place out of 8 teams" },
      { value: "72", label: "matches ranked per person" },
      { value: "2", label: "people on the team" },
    ],
    group: "hackathon",
  },
  {
    slug: "besysoft",
    year: "2026",
    title: "Sales manager",
    subtitle: "Console app for a store's products, sellers and sales",
    area: "Technical challenge, Java",
    summary:
      "Built for the Besysoft hiring challenge: a layered Java application for a store's catalog, sellers and sales, with commissions.",
    features: [
      "Model, repository, service and CLI layers with single responsibilities.",
      "Results returned as values instead of exceptions, with one error handler.",
      "Command-line interface with Picocli.",
    ],
    stack: ["Java 21", "Gradle", "Picocli", "JUnit"],
    links: [{ label: "Code on GitHub", href: `${REPO}/Challenges/BesysoftChallenge`, kind: "repo" }],
    group: "challenge",
  },
  {
    slug: "tome",
    year: "2025",
    title: "Tome",
    subtitle: "Personal libraries and book clubs",
    area: "Thesis project, full stack",
    summary:
      "People keep a personal and a public library, add books in bulk from CSV, and run book clubs with invites and discussions.",
    features: [
      "Search, filters and bulk upload from CSV files.",
      "Book clubs: create, invite, subscribe and share.",
      "Sign-in with Okta on the frontend and the backend.",
      "Database tests in isolated containers with Testcontainers.",
    ],
    role: "Built for Jorge López Bauer's thesis project: my own Kotlin backend and Next.js front end.",
    stack: ["Kotlin", "Spring Boot", "Okta", "PostgreSQL", "Testcontainers", "JaCoCo", "ktlint", "Next.js", "TypeScript", "shadcn/ui"],
    links: [{ label: "Code on GitHub", href: `${REPO}/Tome`, kind: "repo" }],
    access: "thesis",
    group: "more",
  },
  {
    slug: "baby-io",
    year: "2025",
    title: "Baby-IO",
    subtitle: "Baby monitor with sensors and a phone app",
    area: "Hardware and IoT",
    summary:
      "An Arduino reads sound, movement and temperature to tell whether a baby is awake, and caregivers see the state live on their phone. An electronics project with Rawson and Ritondale.",
    features: [
      "Sound, motion and temperature sensors on an Arduino.",
      "Readings sent to a Spring Boot backend over MQTT.",
      "Live updates to caregivers over WebSockets.",
      "React app packaged for Android with Capacitor.",
    ],
    stack: ["Arduino C++", "Java 17", "Spring Boot", "MQTT", "WebSockets", "React 19", "Capacitor", "PostgreSQL"],
    links: [{ label: "Code on GitHub", href: `${REPO}/IngenieriaAustral/Baby-IO`, kind: "repo" }],
    group: "university",
  },
  {
    slug: "email-service",
    year: "2025",
    title: "Email service",
    subtitle: "Email API that switches provider when one fails",
    area: "Technical challenge, backend",
    summary:
      "Built for the Sirius hiring challenge: a REST API that sends email through SparkPost and falls back to SendGrid when SparkPost fails.",
    features: [
      "Automatic failover between providers.",
      "Auth0 tokens with user and admin roles.",
      "Runs with Docker Compose.",
    ],
    stack: ["Java", "Spring Boot", "Spring Security", "Auth0", "SendGrid", "SparkPost", "PostgreSQL", "Docker"],
    links: [{ label: "Code on GitHub", href: `${REPO}/Challenges/SiriusChallenge`, kind: "repo" }],
    group: "challenge",
  },
  {
    slug: "chess",
    year: "2024",
    title: "Chess engine",
    subtitle: "Chess rules kept apart from the interface",
    area: "Academic",
    summary: "A chess engine in Java and Kotlin where the board rules don't depend on the interface that draws them.",
    features: [
      "Check, checkmate, castling, promotion and the pawn's double step.",
      "Factories and polymorphic move validators.",
    ],
    stack: ["Java 21", "Kotlin", "Gradle", "JUnit 5"],
    links: [{ label: "Code on GitHub", href: `${REPO}/IngenieriaAustral/MyChessWithUI`, kind: "repo" }],
    group: "university",
  },
  {
    slug: "tictactoe",
    year: "2025",
    title: "Immutable tic-tac-toe",
    subtitle: "A game where no state is ever modified",
    area: "Academic",
    summary: "Every move builds a new board instead of changing the old one.",
    features: [
      "Fully immutable game state.",
      "Over 85% coverage, with Checkstyle and Spotless enforcing Google Java style.",
    ],
    stack: ["Java 21", "Gradle", "JaCoCo", "Checkstyle", "Spotless"],
    links: [{ label: "Code on GitHub", href: `${REPO}/IngenieriaAustral/InmutableTicTacToe`, kind: "repo" }],
    group: "university",
  },
  {
    slug: "algorithms",
    year: "2024",
    title: "Data structures and algorithms",
    subtitle: "Coursework library from Universidad Austral",
    area: "Academic",
    summary: "Data structures, sorting, search and compression algorithms, implemented and measured.",
    features: [
      "Red-black and randomized binary search trees.",
      "Huffman, Burrows-Wheeler, run-length and move-to-front compression.",
      "Ternary search tries, R-way tries and Rabin-Karp.",
      "Sorting algorithms measured empirically.",
    ],
    stack: ["Java", "Gradle", "JUnit 5", "JaCoCo"],
    links: [{ label: "Code on GitHub", href: `${REPO}/IngenieriaAustral/Algorithms`, kind: "repo" }],
    group: "university",
  },
];

/**
 * ============================================================================
 *  PORTFOLIO CONFIGURATION — DAKSH BISHT
 * ============================================================================
 *  Populated from Daksh's previous portfolio (daksh-bisht.github.io) and
 *  workspace project (PlatePulse).
 */

window.PORTFOLIO_DATA = {
  // ── Identity & Hero ────────────────────────────────────────────────────────
  profile: {
    name: "Daksh Bisht",
    handle: "daksh-bisht",
    badge: "B.TECH CSE · 3RD YEAR",
    availability: "OPEN TO INTERNSHIPS 2027",
    headlinePrefix: "Building",
    headlineAccent: "Digital Solutions",
    roles: [
      "Student · Web Enthusiast · Tech Learner",
      "Full-Stack & Web Developer",
      "AI Agent & Backend Builder",
      "B.Tech CSE · 3rd Year",
      "Python · C · JavaScript · HTML/CSS"
    ],
    bio: "Dedicated 3rd-year Computer Science student passionate about technology, web design, and software development. I enjoy exploring how websites and software work behind the scenes, building creative, user-friendly, and scalable digital solutions to solve real-world problems.",
    careerGoal: "Grow into a skilled software engineer and web developer contributing to innovative tech projects, scalable applications, and real-world problem solving.",
    hobbies: ["Sports", "Music", "Chilling & Socializing"],
    location: "Mhow, M.P., India · IST",
    college: "B.Tech in Computer Science & Engineering",
    degree: "3rd Year Undergraduate · Class of 2028",
    email: "dakshbisht0710@gmail.com",
    resumeUrl: "#contact",             // drop resume.pdf in portfolio/ & set "./resume.pdf"
    socials: {
      github: "https://github.com/Daksh-bisht",
      linkedin: "",                    // paste your exact LinkedIn profile URL here!
      website: "https://daksh-bisht.github.io"
    }
  },

  // ── Telemetry Stats Strip ──────────────────────────────────────────────────
  stats: [
    { value: 3, suffix: "rd", label: "Year B.Tech CSE", sub: "Core CS & Web Tech" },
    { value: 2, suffix: "", label: "Featured Builds", sub: "PlatePulse · SuperHead Soccer" },
    { value: 0, suffix: "", label: "Runtime Deps", sub: "Zero-Dep Engineering" },
    { value: 24, suffix: "/7", label: "Learning Mode", sub: "Exploring New Tech" }
  ],

  // ── Projects (PlatePulse + SuperHead Soccer) ───────────────────────────────
  projects: [
    {
      id: "platepulse",
      featured: true,
      badge: "FLAGSHIP PROJECT",
      title: "PlatePulse",
      subtitle: "Agent-Driven Surplus Food Donation & Redistribution Platform",
      category: ["Full-Stack", "AI / Agents", "Web / PWA"],
      year: "2026",
      status: "Production-Ready",
      summary: "A zero-dependency Python 3.13 + SQLite WAL + bilingual (EN/HI) mobile-first PWA that converts natural-language surplus food posts into verified, safety-checked NGO matches in real time.",
      problem: "Restaurants and events waste tons of edible food because manual donor-to-NGO coordination is too slow for short cooked-food safety windows.",
      solution: "Built an end-to-end platform with an AI NLP extraction agent, deterministic safety guardrails, stepwise radius discovery (5 → 10 → 15 km), 6-factor weighted NGO ranking, 6-digit OTP/QR handover verification, and real-time Server-Sent Events.",
      highlights: [
        "Zero external runtime dependencies: pure Python 3.13 stdlib backend, SQLite WAL persistence, and Vanilla ES6 offline-capable PWA.",
        "Hardened security layer: RBAC (donor / ngo / volunteer / admin), PBKDF2-HMAC-SHA256 hashing, HS256 signed tokens, Admin MFA step-up, magic-byte upload checks, and DPDP Act 2023 export & anonymization.",
        "Agentic matching pipeline: optional LLM API key with offline deterministic NLP fallback, multi-NGO splitting for large events, urgent parallel offers, and background timeout cascading.",
        "Live ops & deployment: SSE real-time stream (/api/events/stream), masked in-app chat, printable Impact Certificate, CSV exports, Docker, Compose, Render, Fly.io, and Procfile configs."
      ],
      metrics: [
        { k: "Dependencies", v: "0 pip pkgs" },
        { k: "Discovery Radius", v: "5 → 15 km" },
        { k: "Roles / Security", v: "4 RBAC + MFA" },
        { k: "Languages", v: "EN / HI PWA" }
      ],
      architecture: [
        { node: "Bilingual PWA", detail: "Offline drafts · ES6" },
        { node: "HTTP Router", detail: "Auth · Rate limit · MFA" },
        { node: "AI Matching Agent", detail: "NLP + 6-factor ranker" },
        { node: "SQLite WAL + SSE", detail: "ACID + Live Events" }
      ],
      codeSnippet: {
        filename: "app/services/ — modular architecture",
        code: `app/
├── api/
│   ├── context.py        # Request auth & tracing
│   ├── router.py         # REST + SSE route dispatch
│   └── handlers.py       # Listings, offers, tasks, admin
├── services/
│   ├── matching_agent.py # NLP extract + 6-factor ranker
│   ├── listing_service.py# Safety windows & multi-NGO split
│   ├── pickup_service.py # OTP/QR handover & grace monitor
│   ├── notifications.py  # Quiet hours, webhooks & SSE
│   └── scheduler.py      # Timeout cascading engine
├── security.py           # PBKDF2, HS256, MFA, DPDP Act
└── db.py                 # SQLite WAL migrations & backup`
      },
      stack: ["Python", "SQLite", "JavaScript", "HTML5", "CSS3", "REST APIs", "SSE", "AI Agents", "Docker", "Security"],
      skillIds: ["python", "sqlite", "javascript", "html5", "css3", "rest-api", "ai-agents", "docker", "security", "pwa"],
      links: {
        github: "https://github.com/Daksh-bisht",
        demo: ""
      }
    },
    {
      id: "superhead-soccer",
      featured: true,
      badge: "ARCADE WEB GAME",
      title: "SuperHead Soccer",
      subtitle: "1v1 Cyber-Arcade Football with 15 Superpowers & Predictive AI",
      category: ["Game Dev", "Frontend"],
      year: "2026",
      status: "Live",
      summary: "A zero-dependency HTML5 Canvas2D + Web Audio cyber-arcade 1v1 football game featuring 90-second matches (plus Golden Goal overtime), 6 procedural vector strikers, 15 tactical superpowers, Hard & Very Hard predictive AI, and 2-player local PvP.",
      problem: "Browser arcade sports games often rely on heavy engines, external sprite sheets, or basic AI that fails to anticipate aerial ball trajectories and power counters.",
      solution: "Engineered a custom 1280×720 2D physics & rendering engine in Vanilla JavaScript featuring step-based ball trajectory prediction AI, 15 equippable superpowers with cooldowns, procedural vector character animation, and synthesized Web Audio sound effects.",
      highlights: [
        "Custom 2D physics engine: gravity, crossbar & goalpost collisions, dynamic net ripples, player-vs-player bumps, and live goal-height & striker-scale modifiers.",
        "15 equippable superpowers (3-slot loadout): Fireball, Freeze Player, Giant Player, Shrink Enemy, Double Goal (2X), Small/Big Goal, Invisible, Clone Goalie, Plasma Bomb, Disorient, Ball Clone, Freeze Ball, Extra Time +15s, and Mirror Power.",
        "Hard & Very Hard predictive AI + 2P Local PvP: simulates future ball bounces for aerial headers and goal-line intercepts, or lets two players battle head-to-head on one keyboard.",
        "100% procedural visuals & audio: sweeping stadium floodlights, cheering crowd silhouettes, particle VFX, 6 animated cyber strikers, and Web Audio API synth SFX with zero external assets."
      ],
      metrics: [
        { k: "Superpowers", v: "15 Powers" },
        { k: "Strikers", v: "6 Fighters" },
        { k: "Game Modes", v: "2 AI + 2P PvP" },
        { k: "Dependencies", v: "0 External" }
      ],
      architecture: [
        { node: "Menu & Loadout", detail: "Mode, Striker & 3 Powers" },
        { node: "Physics Engine", detail: "1280×720 · Collisions" },
        { node: "Predictive AI", detail: "Trajectory + Counters" },
        { node: "Canvas2D + Audio", detail: "Stadium VFX + Synth" }
      ],
      codeSnippet: {
        filename: "Superhead-soccer/ — modular Vanilla JS engine",
        code: `Superhead-soccer/
├── index.html          # Menu setup, HUD & match screens
├── styles.css          # Cyber-arcade UI & responsive layout
└── js/
    ├── game.js         # Match loop, input & loadout state
    ├── physics.js      # 1280×720 pitch, crossbars & collisions
    ├── ai.js           # Predictive Hard / Very Hard AI
    ├── powers.js       # 15 superpowers, cooldowns & effects
    ├── characters.js   # 6 procedural vector strikers
    ├── renderer.js     # Stadium spotlights, crowd & VFX
    └── audio.js        # Procedural Web Audio API SFX`
      },
      stack: ["JavaScript", "HTML5", "CSS3", "Canvas2D", "Web Audio API", "Game Physics", "AI Logic"],
      skillIds: ["javascript", "html5", "css3", "git"],
      links: {
        github: "https://github.com/Daksh-bisht/Superhead-soccer",
        demo: "https://daksh-bisht.github.io/Superhead-soccer/"
      }
    }
  ],

  // ── Skill Constellation (Interactive Force-Directed Graph) ─────────────────
  skillCategories: [
    { id: "core", label: "Core CS & C", color: "#00f0ff" },
    { id: "lang", label: "Languages", color: "#00ff9d" },
    { id: "frontend", label: "Web & Frontend", color: "#ff5ea8" },
    { id: "backend", label: "Backend & Data", color: "#7c5cff" },
    { id: "ai", label: "AI & Agents", color: "#ffb800" },
    { id: "devops", label: "DevOps & Sec", color: "#38bdf8" }
  ],

  skills: [
    // Core CS & C
    { id: "c-lang", name: "C Programming", category: "core", level: 85, ring: 0, desc: "Foundational systems programming, pointers, memory, structured logic, and core CS coursework." },
    { id: "dsa", name: "DSA", category: "core", level: 82, ring: 1, desc: "Arrays, linked lists, trees, graphs, sorting, searching & complexity analysis." },
    { id: "os", name: "OS", category: "core", level: 78, ring: 1, desc: "Processes, threads, scheduling, memory management & concurrency basics." },
    { id: "dbms", name: "DBMS", category: "core", level: 82, ring: 1, desc: "Relational modeling, SQL queries, ACID transactions, indexing & WAL logs." },
    { id: "cn", name: "Networks", category: "core", level: 75, ring: 1, desc: "HTTP/HTTPS, TCP/IP, DNS, REST communication & real-time SSE streaming." },

    // Languages
    { id: "python", name: "Python", category: "lang", level: 92, ring: 1, desc: "Primary language for PlatePulse backend services, automation, AI agents & scripting." },
    { id: "javascript", name: "JavaScript", category: "lang", level: 88, ring: 1, desc: "Modern ES6+, DOM interactivity, Canvas2D physics, async APIs & offline PWAs." },

    // Web & Frontend
    { id: "html5", name: "HTML5", category: "frontend", level: 92, ring: 1, desc: "Semantic markup, accessible structures, forms, and SEO-friendly web pages." },
    { id: "css3", name: "CSS3", category: "frontend", level: 90, ring: 1, desc: "Responsive Flexbox/Grid layouts, glassmorphism, custom properties & animations." },
    { id: "pwa", name: "PWAs", category: "frontend", level: 84, ring: 2, desc: "Mobile-first, offline-capable web apps and bilingual EN/HI user experiences." },

    // Backend & Data
    { id: "rest-api", name: "REST APIs", category: "backend", level: 89, ring: 1, desc: "Clean HTTP routing, validation, rate limiting, and modular service endpoints." },
    { id: "sqlite", name: "SQLite WAL", category: "backend", level: 88, ring: 2, desc: "Concurrent WAL-mode databases, schema migrations, backups & zero-ops storage." },
    { id: "sse", name: "SSE / Real-Time", category: "backend", level: 84, ring: 2, desc: "Live Server-Sent Events for instant notifications and status updates." },

    // AI & Agents
    { id: "ai-agents", name: "AI Agents", category: "ai", level: 86, ring: 1, desc: "Structured extraction, deterministic safety guardrails & weighted ranking engines." },
    { id: "nlp", name: "NLP Parsing", category: "ai", level: 80, ring: 2, desc: "Natural-language listing extraction with reliable offline deterministic fallbacks." },

    // DevOps & Security
    { id: "security", name: "AppSec / Auth", category: "devops", level: 85, ring: 1, desc: "RBAC, PBKDF2 hashing, HS256 tokens, Admin MFA, upload checks & DPDP Act 2023." },
    { id: "docker", name: "Docker", category: "devops", level: 79, ring: 2, desc: "Containerized builds, Compose configs & reproducible cloud deployments." },
    { id: "git", name: "Git / GitHub", category: "devops", level: 88, ring: 2, desc: "Version control, GitHub Pages hosting, branches & clean commit workflows." },
    { id: "linux", name: "Linux / CLI", category: "devops", level: 78, ring: 2, desc: "Terminal workflows, scripting, debugging & local server tooling." }
  ],

  skillLinks: [
    ["c-lang", "dsa"], ["c-lang", "os"], ["c-lang", "python"],
    ["dsa", "python"], ["dsa", "dbms"], ["os", "linux"], ["os", "cn"],
    ["dbms", "sqlite"], ["cn", "rest-api"], ["cn", "sse"], ["cn", "security"],

    ["python", "rest-api"], ["python", "sqlite"], ["python", "ai-agents"],
    ["python", "nlp"], ["python", "security"], ["python", "docker"],
    ["rest-api", "sqlite"], ["rest-api", "sse"], ["rest-api", "security"],

    ["html5", "css3"], ["html5", "javascript"], ["css3", "javascript"],
    ["javascript", "pwa"], ["javascript", "rest-api"], ["pwa", "html5"],
    ["pwa", "css3"], ["pwa", "sse"],

    ["ai-agents", "nlp"], ["ai-agents", "dsa"], ["ai-agents", "rest-api"],
    ["docker", "linux"], ["docker", "git"], ["git", "linux"],
    ["git", "html5"], ["security", "sqlite"]
  ],

  // ── Education & Journey Timeline (with old portfolio schooling!) ───────────
  journey: [
    {
      phase: "10TH STANDARD · 2022",
      status: "completed",
      title: "High School — 73%",
      detail: "Rajeshwar Higher Secondary School, Mhow, M.P. Built strong early curiosity in mathematics, computers, and how software works.",
      tags: ["High School", "Score: 73%", "Mhow, M.P."]
    },
    {
      phase: "12TH STANDARD · 2024",
      status: "completed",
      title: "Higher Secondary — 75%",
      detail: "Rajeshwar Higher Secondary School, Mhow, M.P. Completed senior secondary education and stepped into Computer Science & Engineering.",
      tags: ["Higher Secondary", "Score: 75%", "Mhow, M.P."]
    },
    {
      phase: "B.TECH CSE · 2024–2026",
      status: "completed",
      title: "Web Foundations & Core Computer Science",
      detail: "Mastered HTML5, CSS3, JavaScript, Python, and C Programming while diving into DSA, OS, DBMS, and Computer Networks. Launched my first personal site on GitHub Pages.",
      tags: ["HTML5", "CSS3", "JavaScript", "Python", "C Programming"]
    },
    {
      phase: "YEAR 03 · 2026 (NOW)",
      status: "active",
      title: "Shipping PlatePulse & Interactive Portfolio v2",
      detail: "Engineered PlatePulse — a zero-dependency Python 3.13 + SQLite WAL + bilingual PWA with AI matching agents and RBAC/MFA security — and upgraded my portfolio into this interactive cyberpunk experience.",
      tags: ["PlatePulse", "AI Agents", "Portfolio v2", "AppSec", "Docker"]
    },
    {
      phase: "NEXT · 2027+",
      status: "upcoming",
      title: "Software Engineer & Web Developer Role",
      detail: "Aiming to contribute to innovative tech projects, build scalable applications, and solve real-world problems through impactful internships and engineering roles.",
      tags: ["Career Goal", "SWE Intern", "Scalable Apps"]
    }
  ],

  // ── Accent Theme Presets ───────────────────────────────────────────────────
  themes: [
    { id: "cyan", name: "Cyber Cyan", primary: "#00f0ff", secondary: "#00ff9d", glow: "rgba(0, 240, 255, 0.25)" },
    { id: "emerald", name: "Matrix Emerald", primary: "#00ff9d", secondary: "#00d4ff", glow: "rgba(0, 255, 157, 0.25)" },
    { id: "amber", name: "Solar Amber", primary: "#ffb800", secondary: "#ff5ea8", glow: "rgba(255, 184, 0, 0.25)" },
    { id: "violet", name: "Plasma Violet", primary: "#a855f7", secondary: "#00f0ff", glow: "rgba(168, 85, 247, 0.25)" }
  ]
};

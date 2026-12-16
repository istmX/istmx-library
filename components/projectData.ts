import type { TechIconName } from './icons'

export type ProjectSection = {
  id: string
  title: string
  paragraphs: string[]
  highlightPhrases?: string[]
  marginNote?: string
  cryingCat?: boolean
  code?: {
    label: string
    content: string
  }
}

export type Project = {
  slug: string
  name: string
  eyebrow: string
  qualifier?: string
  description: string
  overview: string[]
  sections: ProjectSection[]
  architecture: { label: string; value: string }[]
  metadata: string
  technologies: TechIconName[]
  links: { label: string; href: string }[]
  status?: string
  statusTone?: 'active' | 'live' | 'paused' | 'closed'
  warning?: string
}

export const PROJECTS: Project[] = [
  {
    slug: 'ace',
    name: 'Ace AI',
    eyebrow: 'Voice AI interviewing for candidates and recruiters',
    description:
      'Two-sided, resume-grounded AI interview platform. Runs parallel PDF and pgvector RAG, live WebRTC voice interviews over ElevenLabs and Groq Whisper, and LangGraph multi-provider fallback scored at 82/100.',
    overview: [
      'Ace AI 2.0 is a two-sided, resume-grounded AI interviewing platform built for both candidates (practice interviews, instant feedback, transcripts, and progress analytics) and recruiters (uploading role JDs, configuring interview rubrics, sharing invite links, and reviewing candidate evaluations).',
      'Under the hood, it runs a parallel PDF ingestion and RAG pipeline (pdf-parse, RecursiveCharacterTextSplitter, and 768-dim pgvector cosine retrieval on Neon Postgres and Neon Object Storage) with role/JD-aware topic filtering and prompt-injection defense.',
    ],
    sections: [
      {
        id: 'voice-webrtc',
        title: 'Live Voice & Streaming Pipeline',
        highlightPhrases: [
          'WebRTC',
          'ElevenLabs TTS/Scribe',
          'Groq Whisper',
        ],
        paragraphs: [
          'Live voice interviews stream over WebRTC, ElevenLabs TTS/Scribe (English), and Groq Whisper (Romanized Hinglish) with VAD silence detection, incremental speech chunking, and filler/script normalization.',
        ],
      },
      {
        id: 'orchestration-evals',
        title: 'LangGraph Orchestration & Evals',
        highlightPhrases: [
          'Groq → Mistral → Gemini',
          '1025ms avg latency',
          '82/100',
        ],
        paragraphs: [
          'The AI orchestration layer uses LangChain (ChatPromptTemplate with 2-layer prefix prompt caching), LangGraph state workflows, GitHub/LeetCode developer context integration, and automatic Groq → Mistral → Gemini provider fallback with Redis cooldown circuit breakers, idempotent credit billing, and Upstash rate limiting.',
          'Validated by a 10-case automated evaluation suite (pnpm eval, 1025ms avg latency, 85/100 target benchmark / 82/100 observed strong-hire report score).',
        ],
      },
    ],
    architecture: [
      { label: 'Core', value: 'Next.js 16, TypeScript, LangChain, LangGraph' },
      { label: 'Data', value: 'PostgreSQL (pgvector), Neon, Prisma, Upstash Redis' },
      { label: 'Voice & Models', value: 'WebRTC, ElevenLabs, Groq, Mistral, Gemini' },
    ],
    metadata: '1025ms avg latency · 82/100 evals · WebRTC + ElevenLabs',
    technologies: [
      'Next.js',
      'TypeScript',
      'LangChain',
      'LangGraph',
      'PostgreSQL',
      'Neon',
      'Prisma',
    ],
    links: [],
    status: 'New',
    statusTone: 'live',
  },
  {
    slug: 'istmx-interfaces',
    name: 'istmX Interfaces',
    eyebrow: 'Source-first AI engineering ecosystem',
    description:
      'Shadcn for AI engineering — reusable, source-first implementations, AI skills, documentation, and MCP tools for OpenAI, Anthropic, Google Gemini, LangChain, LangGraph, AI SDK, and Amazon Bedrock.',
    overview: [
      'IstmX Interfaces is an AI engineering ecosystem built for developers and AI coding agents. Every team ends up rebuilding the same provider fallbacks, rate limiters, streaming guards, retrieval pipelines, and agent workflows from scratch—often copying fragile snippets across repos.',
      'Instead of shipping an oversized SDK or hosted black-box proxy, IstmX Interfaces follows a Find → Install → Own → Integrate model. You pull clean, typed source files directly into your repository, adapt them to your stack, and own every line.',
    ],
    sections: [
      {
        id: 'philosophy',
        title: 'Shadcn for AI Engineering',
        highlightPhrases: ['Find → Install → Own → Integrate'],
        marginNote: 'zero SDK lock-in — you own every line',
        paragraphs: [
          'Traditional AI libraries force you to accept their abstractions, dependency tree, and error model. When a provider changes a header or a streaming chunk breaks mid-response, you are stuck waiting on an upstream patch.',
          'With a source-first registry, each Interface lands directly in your project with explicit TypeScript interfaces or Python Protocols, docstrings, environment config, and tests—so you can swap providers or strip unused adapters in minutes.',
        ],
      },
      {
        id: 'ecosystem',
        title: 'Unified Across Providers & SDKs',
        highlightPhrases: [
          'Google Gemini',
          'OpenAI',
          'Anthropic',
          'Groq',
          'xAI Grok',
          'Amazon Bedrock',
          'Vercel AI SDK',
          'LangChain',
          'LangGraph',
        ],
        marginNote: 'mix any SDK in one fallback chain',
        paragraphs: [
          'Implementations work natively across Google Gemini, OpenAI, Anthropic, Groq, xAI Grok, and Amazon Bedrock, as well as frameworks like Vercel AI SDK, LangChain, and LangGraph—with Python and TypeScript both treated as first-class citizens.',
          'Every provider adapter normalizes output into a single { text, usage, raw } contract so your application routes and LangGraph nodes stay clean even when switching models mid-flight.',
        ],
        code: {
          label: 'Multi-SDK Fallback',
          content: `import { createFallback, LeastFailuresRoutingStrategy } from "./fallback-provider";
import { fromGemini, fromOpenAI, fromAnthropic, fromVercelAI, fromLangChain } from "./provider-adapters";

export const ai = createFallback({
  timeoutMs: 12_000,
  retry: { maxRetries: 1, baseDelayMs: 250 },
  health: { failureThreshold: 3, cooldownMs: 30_000 },
  routingStrategy: new LeastFailuresRoutingStrategy(),
  providers: [
    fromGemini({ model: "gemini-2.5-flash" }),
    fromOpenAI(openai, { model: "gpt-4o-mini" }),
    fromAnthropic(anthropic, { model: "claude-sonnet-4" }),
    fromVercelAI({ model: "gpt-4o-mini", sdkModel, generateText }),
    fromLangChain(lcModel, { model: "gpt-4o-mini" }),
  ],
});

const res = await ai.execute({ system: "Be concise.", prompt });
// -> { data: { text, usage }, providerId, fallbackUsed, latencyMs }`,
        },
      },
      {
        id: 'ai-kit',
        title: 'AI Kit: Built for Agents Too',
        highlightPhrases: ['Source Code', 'AI Skills', 'Documentation', 'MCP'],
        marginNote: 'humans & coding agents read the same kit',
        paragraphs: [
          'AI Kit bundles four layers together: runnable Source Code implementations, structured AI Skills that teach coding agents how to wire them up, concise Documentation, and an MCP server for discovery.',
          'An agent does not have to guess which dependencies or environment variables are needed—it queries the MCP tools, reads the skill instructions, and integrates the Interface cleanly.',
        ],
      },
      {
        id: 'reliability',
        title: 'Production Reliability Matrix',
        marginNote: 'tested under real failure modes',
        paragraphs: [
          'Happy-path demos hide the bugs that actually wake teams up: race conditions at quota boundaries, non-idempotent retries duplicating side effects, stale plan caches, and streams dropping halfway through.',
          'Before any Interface is marked production-ready, it is tested across distributed Redis consistency, concurrent boundary races, 429/auth error classification, mid-stream failure recovery, and circuit recovery.',
        ],
      },
    ],
    architecture: [
      { label: 'Distribution', value: 'Source-first registry (TypeScript & Python)' },
      { label: 'Providers', value: 'Google Gemini, OpenAI, Anthropic, Amazon Bedrock, Groq & xAI' },
      { label: 'Frameworks', value: 'Vercel AI SDK, LangChain & LangGraph' },
      { label: 'Agent Layer', value: 'AI Kit (Source Code + AI Skills + Docs + MCP)' },
    ],
    metadata:
      'TypeScript · Python · Next.js · Google Gemini · OpenAI · Anthropic · LangChain · LangGraph · Vercel AI SDK · AWS · Amazon Bedrock',
    technologies: [
      'TypeScript',
      'Python',
      'Next.js',
      'Google Gemini',
      'OpenAI',
      'Anthropic',
      'LangChain',
      'LangGraph',
      'Vercel AI SDK',
      'AWS ',
    ],
    links: [{ label: 'Open istmX Interfaces', href: 'https://interfaces-zeta.vercel.app/' }],
    status: 'Building',
    statusTone: 'active',
  },
  {
    slug: 'istmx-ui',
    name: 'ISTMX UI',
    eyebrow: 'Components, interactions & effects',
    description:
      'A growing UI library with public code, free components and interactions, basic and animated components, pages, blocks, shaders, and WebGL effects.',
    overview: [
      'ISTMX UI started as a personal collection of interactions I kept rebuilding across projects—smooth text reveals, spring docks, WebGL image shaders, and playful canvas experiments.',
      'It grew into a source-first library of 99+ components, website blocks, and page templates installable via @istmx/ui, the shadcn CLI, or the hosted ISTMX MCP server.',
    ],
    sections: [
      {
        id: 'architecture',
        title: 'Source-First Component Architecture',
        highlightPhrases: ['99+ components', 'shaders', 'interactions'],
        marginNote: 'copy, tweak & ship',
        paragraphs: [
          'With 99+ components across core UI, interactive motion, and WebGL shaders, every file ships with explicit TypeScript types, keyboard navigation, and prefers-reduced-motion fallbacks.',
          'You can drop in everyday primitives like File Tree and Selection Toolbar or full canvas and shader interactions like Bloom Text, Pixel Cat, Aquarium Prompt, Guided Gallery, and Video Shader.',
        ],
        code: {
          label: 'Terminal',
          content: `npx @istmx/ui add bloom-text\n# or via shadcn CLI\nnpx shadcn@latest add @istmx/bloom-text`,
        },
      },
      {
        id: 'motion-craft',
        title: 'Performance & Reduced Motion',
        highlightPhrases: ['React', 'Tailwind CSS', 'Motion'],
        marginNote: '60fps without layout thrashing',
        paragraphs: [
          'Built on React, Tailwind CSS, and Motion, animations stick to composite-only transforms and opacity, while heavy canvas components lazy-mount their geometry only when interacted with.',
        ],
      },
      {
        id: 'mcp',
        title: 'MCP Server Integration',
        highlightPhrases: ['search_components', 'get_component_specs', 'inject_component'],
        marginNote: 'agents pull components directly',
        paragraphs: [
          'The hosted ISTMX MCP server exposes search_components, recommend_component, get_component_specs, and inject_component tools so AI coding assistants can inspect props and write components directly into a workspace.',
        ],
      },
    ],
    architecture: [
      { label: 'Catalog', value: '99+ components, interactions, blocks & shaders' },
      { label: 'Installation', value: 'npx @istmx/ui add, shadcn CLI & MCP server' },
      { label: 'Stack', value: 'React, Next.js, Tailwind CSS, Motion & WebGL' },
    ],
    metadata:
      'Next.js · React · TypeScript · Tailwind CSS · Motion · WebGL · GLSL · UI components · Blocks · Pages',
    technologies: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Motion',
    ],
    links: [{ label: 'Browse ISTMX UI', href: 'https://ui.istmx.xyz' }],
    status: 'Live',
    statusTone: 'live',
  },
  {
    slug: 'istmx-skills',
    name: 'ISTMX Skills',
    eyebrow: 'Developer workflow toolkit',
    description:
      'A collection of reusable skills and structured workflows for AI coding agents, helping them understand projects, follow engineering practices, and produce consistent results.',
    overview: [
      'ISTMX Skills turns repeated engineering practices, codebase conventions, and verification checklists into portable skill files that AI coding agents can load on demand.',
      'Instead of re-explaining architecture rules, testing expectations, or UI patterns in every new prompt, teams and solo developers can install a shared set of skills via npm and keep agent output predictable.',
    ],
    sections: [
      {
        id: 'how-it-works',
        title: 'Portable Agent Workflows',
        highlightPhrases: ['structured workflows', 'AI coding agents'],
        marginNote: 'install once, reuse everywhere',
        paragraphs: [
          'Each skill provides structured workflows for AI coding agents—describing when to activate, what architectural constraints to respect, and how to verify the result before finishing.',
        ],
        code: {
          label: 'Install',
          content: `npx @istmx/skills init\nnpx @istmx/skills add code-review`,
        },
      },
      {
        id: 'verification',
        title: 'Deterministic Guardrails',
        highlightPhrases: ['JavaScript', 'NPM'],
        marginNote: 'no bloated system prompts',
        paragraphs: [
          'Distributed via JavaScript and NPM, skills load progressively only when relevant to the task at hand, keeping context windows lean while enforcing consistent engineering standards.',
        ],
      },
    ],
    architecture: [
      { label: 'Distribution', value: 'Open-source npm package (@istmx/skills)' },
      { label: 'Format', value: 'Portable Markdown skills & workflow instructions' },
      { label: 'Goal', value: 'Consistent, repeatable agent-assisted engineering' },
    ],
    metadata: 'JavaScript · NPM',
    technologies: ['JavaScript', 'NPM'],
    links: [
      { label: 'Visit ISTMX Skills', href: 'https://skills.istmx.xyz/' },
      { label: 'Read the docs', href: 'https://skills.istmx.xyz/docs' },
      { label: 'View source on GitHub', href: 'https://github.com/aryynx/skills' },
      {
        label: 'View npm package',
        href: 'https://www.npmjs.com/package/@istmx/skills',
      },
    ],
    status: 'Open source',
    statusTone: 'live',
  },
  {
    slug: 'crew',
    name: 'Crew',
    eyebrow: 'Autonomous AI agent platform',
    qualifier: '(web and mobile app)',
    description:
      'An independent AI agent platform for creating and running multiple agents that work on their own cloud computers—using tools, browsing the web, and collaborating to finish tasks.',
    overview: [
      'Crew was designed to move AI agents beyond single-turn chat boxes by giving each agent its own isolated cloud computer—complete with a shell, file system, browser, and tool access.',
      'Users could assign multi-step goals from either the Next.js web app or the React Native / Expo mobile app, monitor agent progress, and let multiple specialist agents collaborate via LangGraph orchestration and shared memory.',
    ],
    sections: [
      {
        id: 'execution',
        title: 'Sandboxed Cloud Execution',
        highlightPhrases: ['Docker', 'AWS', 'Qdrant'],
        marginNote: 'shell + browser + file system',
        paragraphs: [
          'Each agent ran inside an isolated Docker environment on AWS with persistent workspace state, Qdrant vector retrieval for long-horizon context, and real-time streaming back to the web and mobile clients.',
        ],
      },
      {
        id: 'orchestration',
        title: 'Multi-Agent Collaboration',
        highlightPhrases: ['LangChain', 'LangGraph', 'FastAPI'],
        marginNote: 'coordinator + specialist workers',
        paragraphs: [
          'Using FastAPI, LangChain, and LangGraph, a coordinator agent could decompose a goal, spin up specialist workers, inspect tool outputs, and recover from mid-task failures.',
        ],
        code: {
          label: 'Agent Graph',
          content: `coordinator.plan(goal)\n  -> spawn("researcher", { tools: ["browser", "search"] })\n  -> spawn("builder", { tools: ["shell", "editor"] })\n  -> verify_and_deliver()`,
        },
      },
      {
        id: 'status-note',
        title: 'Why Development Is Paused',
        marginNote: 'cloud sandboxes + LLM loops are expensive 😭',
        cryingCat: true,
        paragraphs: [
          'Running isolated cloud computers, Docker sandboxes, and multi-agent LLM loops is also costly 😿😭—especially when agents browse, run commands, and iterate autonomously. On top of that, Crew exposed how much shared AI infrastructure (provider fallbacks, rate limiting, and tool reliability) every agent product needs, so development is paused while I build those foundations in istmX Interfaces.',
        ],
      },
    ],
    architecture: [
      { label: 'Clients', value: 'Next.js web app & React Native (Expo) mobile app' },
      { label: 'Orchestration', value: 'FastAPI, LangChain, LangGraph & RAG' },
      { label: 'Infra', value: 'Docker sandboxes, AWS, PostgreSQL (Neon) & Qdrant' },
    ],
    metadata:
      'Next.js · React · TypeScript · Tailwind CSS · Vercel · React Native · Expo · Python · FastAPI · LangChain · LangGraph · RAG · Multi-agent execution · PostgreSQL · Neon · Qdrant · Docker · AWS ',
    technologies: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Vercel',
      'React Native',
      'Expo',
      'Python',
      'FastAPI',
      'LangChain',
      'LangGraph',
      'RAG',
      'Multi-agent execution',
      'PostgreSQL',
      'Neon',
      'Qdrant',
      'Docker',
      'AWS ',
    ],
    links: [],
    status: 'Paused',
    statusTone: 'paused',
    warning:
      'Development is currently paused — cloud sandboxes & multi-agent LLM costs add up fast 😿😭, so I am focusing on istmX Interfaces for now.',
  },
  {
    slug: 'codecat',
    name: 'CodeCat',
    eyebrow: 'AI code review platform',
    description:
      'An AI-powered code review platform that analyzes your code, finds potential issues, explains what went wrong, and helps you improve your implementation.',
    overview: [
      'CodeCat focused on making code reviews educational and immediately actionable—highlighting bugs, edge cases, and architectural smells with clear explanations of why an issue matters and how to fix it.',
      'Built as a full-stack Next.js application using the Vercel AI SDK, Prisma, Neon PostgreSQL, and Auth.js.',
    ],
    sections: [
      {
        id: 'review-pipeline',
        title: 'Structured Review Passes',
        highlightPhrases: ['Vercel AI SDK', 'Neon', 'Prisma', 'Auth.js'],
        marginNote: 'more than generic lint rules',
        paragraphs: [
          'Instead of dumping a single wall of markdown, CodeCat used the Vercel AI SDK alongside Neon, Prisma, and Auth.js to run targeted review passes—correctness, edge cases, security boundaries, and readability—so developers could understand the reasoning behind every suggestion.',
        ],
        code: {
          label: 'Review Passes',
          content: `const passes = ["correctness", "edge-cases", "security", "readability"];\nconst findings = await runReviewPasses(diff, { passes });`,
        },
      },
      {
        id: 'sunset',
        title: 'Why It Closed',
        marginNote: 'LLM token costs add up fast',
        paragraphs: [
          'Running multi-pass LLM reviews across full repositories became too expensive to keep hosted for free without charging users. I closed the hosted service, while keeping the full source repository open on GitHub.',
        ],
      },
    ],
    architecture: [
      { label: 'Frontend', value: 'Next.js, TypeScript & Tailwind CSS' },
      { label: 'AI Layer', value: 'Vercel AI SDK with structured review passes' },
      { label: 'Data & Auth', value: 'Neon PostgreSQL, Prisma & Auth.js' },
    ],
    metadata:
      'Next.js · TypeScript · Tailwind CSS · Vercel AI SDK · Neon · Prisma · Auth.js',
    technologies: [
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'Vercel AI SDK',
      'Neon',
      'Prisma',
      'Auth.js',
    ],
    links: [
      { label: 'Open archived app', href: 'https://codecat-ten.vercel.app/' },
      { label: 'View source on GitHub', href: 'https://github.com/aryynx/codecat' },
    ],
    status: 'Closed',
    statusTone: 'closed',
    warning:
      'Closed due to ongoing LLM & API costs. The source code remains available on GitHub.',
  },
  {
    slug: 'noiseless',
    name: 'Noiseless',
    eyebrow: 'Autonomous research agent',
    description:
      'An autonomous research agent that follows topics you care about, searches for new information, filters out the noise, and delivers digests through Slack and Gmail.',
    overview: [
      'Noiseless automated continuous topic monitoring—running scheduled search passes, filtering out duplicate or low-signal articles, and synthesizing concise digests.',
      'Digests were delivered directly to Slack channels and Gmail so users stayed updated on fast-moving topics without manually checking feeds.',
    ],
    sections: [
      {
        id: 'pipeline',
        title: 'Signal Filtering & Digest Delivery',
        highlightPhrases: ['FastAPI', 'LangChain', 'Slack', 'Gmail'],
        marginNote: 'delivered to Slack & Gmail',
        paragraphs: [
          'A scheduled FastAPI and LangChain worker gathered fresh sources per topic, deduplicated against prior digests stored in Neon PostgreSQL, and delivered crisp summaries through Slack and Gmail.',
        ],
        code: {
          label: 'Digest Flow',
          content: `search(topics) -> dedupe(neon_history) -> rank_signal() -> send(slack, gmail)`,
        },
      },
      {
        id: 'sunset',
        title: 'Why It Closed',
        marginNote: 'search & scraping APIs cost real money',
        paragraphs: [
          'Continuous web search, page extraction, and summarization across scheduled jobs carried recurring API costs that were not sustainable for a free side project. The codebase remains public on GitHub for anyone who wants to self-host it.',
        ],
      },
    ],
    architecture: [
      { label: 'Frontend', value: 'Next.js, TypeScript & Tailwind CSS' },
      { label: 'Backend', value: 'Python, FastAPI & LangChain' },
      { label: 'Delivery', value: 'Scheduled digests via Slack & Gmail' },
    ],
    metadata:
      'Next.js · TypeScript · Tailwind CSS · Neon · Python · FastAPI · LangChain · Slack',
    technologies: [
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'Neon',
      'Python',
      'FastAPI',
      'LangChain',
      'Slack',
    ],
    links: [
      { label: 'Open archived app', href: 'https://noiseless-gold.vercel.app/' },
      { label: 'View source on GitHub', href: 'https://github.com/aryynx/Noiseless' },
    ],
    status: 'Closed',
    statusTone: 'closed',
    warning:
      'Stopped due to AWS deployment & infrastructure costs. The source code remains available on GitHub.',
  },
]

export function getProject(slug: string) {
  return PROJECTS.find((project) => project.slug === slug)
}

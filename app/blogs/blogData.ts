export type BlogSection = {
  heading: string
  paragraphs?: string[]
  points?: string[]
  highlightPhrases?: string[]
  marginNote?: string
}

export type BlogPost = {
  slug: string
  title: string
  excerpt: string
  category: string
  publishedAt: string
  readTime: string
  image?: string
  imageAlt?: string
  featuredOnHome?: boolean
  isNew?: boolean
  sections: BlogSection[]
}

export function formatBlogDate(
  iso: string,
  mode: 'short' | 'full' = 'short',
): string {
  const [year, month, day] = iso.split('-')
  if (!year || !month || !day) return iso
  if (mode === 'short') return `${day}/${month}`
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

const unsplashImage = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=entropy&w=1600&q=85`

const EXTRA_POST_COVERS: Record<string, readonly [string, string]> = {
  'designing-fastapi-services-for-ai-products': [
    'photo-1752742111841-f490c48aa668',
    'A blue-lit data center representing the infrastructure behind an API',
  ],
  'python-type-hints-for-api-teams': [
    'photo-1753613648242-6b6c5b88e4d1',
    'A developer coding and reviewing data on a laptop',
  ],
  'background-jobs-for-ai-tasks': [
    'photo-1485827404703-89b55fcc595e',
    'A small robot representing automated background work',
  ],
  'rag-is-a-data-pipeline': [
    'photo-1741958193874-6ef299f6b053',
    'An isometric illustration of data storage and file processing',
  ],
  'evaluate-agents-by-outcomes': [
    'photo-1784729553968-07da5d7b7c99',
    'A laptop displaying analytics charts and performance metrics',
  ],
  'tool-schemas-as-interfaces': [
    'photo-1555949963-ff9fe0c870eb',
    'A developer workstation with code and software tools',
  ],
  'prompt-injection-boundaries': [
    'photo-1563013544-824ae1b704d3',
    'A secure online account interface representing digital security',
  ],
  'useful-ai-error-states': [
    'photo-1659479749989-8f6b3387dff9',
    'A website interface on a laptop, representing product experience design',
  ],
  'mobile-ai-long-running-work': [
    'photo-1726066012801-14d892021339',
    'A person using a smartphone app interface',
  ],
  'expo-and-web-backend': [
    'photo-1757165792338-b4e8a88ae1c7',
    'A phone displaying code beside a mobile development workflow',
  ],
  'authentication-vs-authorization': [
    'photo-1518770660439-4636190af475',
    'A close-up of a circuit board representing secure system architecture',
  ],
  'recoverable-agent-task-data': [
    'photo-1544383835-bda2bc66a55d',
    'Database infrastructure for persistent task state',
  ],
  'typescript-api-contracts': [
    'photo-1515879218367-8466d910aaa4',
    'A developer laptop displaying source code',
  ],
  'streaming-ai-responses': [
    'photo-1677442136019-21780ecad995',
    'An abstract artificial intelligence visualization',
  ],
  'agent-workflow-observability': [
    'photo-1551288049-bebda4e38f71',
    'A dashboard of charts used to monitor system activity',
  ],
  'accessible-ai-interfaces': [
    'photo-1587355760421-b9de3226a046',
    'A designer working through interface wireframes and user experience',
  ],
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'shadcn-for-ai-engineering',
    title: 'Why AI engineering needs a source-first model',
    excerpt:
      'Instead of locking provider logic inside an opaque SDK, istmX Interfaces drops readable, customizable implementations straight into your repo.',
    category: 'istmX Interfaces',
    publishedAt: '2026-12-02',
    readTime: '5 min read',
    featuredOnHome: true,
    isNew: true,
    sections: [
      {
        heading: 'The problem with monolithic AI SDKs',
        highlightPhrases: ['Find → Install → Own → Integrate'],
        marginNote: 'zero black-box lock-in',
        paragraphs: [
          'Most AI libraries hide retries, timeouts, rate-limit backoff, and provider quirks behind heavy abstractions. That feels convenient on day one when you only want a single prompt to work. By week three, when a provider changes a streaming chunk format or returns an undocumented 429 header, you end up fighting the wrapper instead of fixing your product.',
          'Waiting for an upstream package release to patch a one-line header parser or add a custom fallback rule slows down real engineering teams. Worse, monolithic wrappers often pull in dozens of transitive dependencies you never asked for.',
          'istmX Interfaces follows a Find → Install → Own → Integrate model: you pull clean, typed source files directly into your codebase and own every line from day one.',
        ],
      },
      {
        heading: 'Why source-first beats another wrapper',
        highlightPhrases: ['inspect', 'modify', 'delete'],
        marginNote: 'shadcn/ui proved this for UI',
        paragraphs: [
          'In frontend engineering, shadcn/ui showed that developers do not want a giant component package they have to override with CSS hacks. They want well-crafted source code inside their own repository that they can inspect, modify, and delete.',
          'AI backend and infrastructure code has the exact same problem. Every team ends up rewriting provider fallbacks, token-bucket rate limiters, SSE stream guards, and tool validation. Putting the source code directly in your project means you can read the retry policy, change the storage adapter, or strip out features you do not run.',
        ],
        points: [
          'Read every line of retry, timeout, and error-classification logic in your own repo.',
          'Swap storage backends or provider SDKs without waiting on an external library maintainer.',
          'Remove unused adapters or instrumentation so your bundle stays lean.',
        ],
      },
      {
        heading: 'Modular by design',
        highlightPhrases: ['TypeScript', 'Python'],
        marginNote: 'one capability at a time',
        paragraphs: [
          'Each Interface is self-contained across TypeScript and Python—with explicit TypeScript interfaces or Python Protocols, docstrings, environment configuration, and tests. You can adopt a single fallback engine or rate limiter without buying into an entire framework.',
          'Interfaces are also designed to compose naturally when you use more than one: errors expose standard HTTP status codes and Retry-After metadata so a fallback engine can react to a rate limiter automatically.',
        ],
      },
      {
        heading: 'Built for both humans and agents',
        marginNote: 'readable code helps agents too',
        paragraphs: [
          'When source code lives inside your repository instead of inside node_modules, AI coding agents can read it directly. They see your exact types, your exact error classes, and your exact configuration—making every follow-up edit faster and far more reliable.',
        ],
      },
    ],
  },
  {
    slug: 'multi-sdk-provider-fallback',
    title: 'One fallback chain across Gemini, OpenAI, Anthropic, and Bedrock',
    excerpt:
      'Normalizing outputs and health tracking across native provider SDKs, Vercel AI SDK, LangChain, and LangGraph without rewriting your app routes.',
    category: 'istmX Interfaces',
    publishedAt: '2026-11-24',
    readTime: '5 min read',
    featuredOnHome: true,
    isNew: true,
    sections: [
      {
        heading: 'Why single-provider calls break in production',
        highlightPhrases: ['Google Gemini', 'OpenAI', 'Anthropic', 'Amazon Bedrock'],
        marginNote: '429s happen at the worst time',
        paragraphs: [
          'Even the most reliable model providers experience transient 429 rate limits, regional latency spikes, upstream 503s, and sudden model deprecations. If your application calls a single SDK directly inside a route handler, any upstream hiccup turns into a broken user flow.',
          'Mixing Google Gemini, OpenAI, Anthropic, Groq, xAI Grok, and Amazon Bedrock inside one fallback chain keeps requests moving—and lets you pair a fast, low-cost primary model with a resilient secondary provider.',
        ],
      },
      {
        heading: 'Classifying errors before retrying',
        highlightPhrases: ['permanent errors', 'temporary failures'],
        marginNote: 'never retry a bad API key',
        paragraphs: [
          'Blindly retrying every failure makes outages worse. A 401 authentication error or a 400 malformed schema will fail identically three times in a row while burning latency budget.',
          'A proper fallback engine distinguishes permanent client errors from transient failures like timeouts, 429s, and 5xx responses, and honors provider Retry-After headers before switching to the next healthy target.',
        ],
        points: [
          'Classify 401/403 auth errors and schema validation errors as non-retryable on the same key.',
          'Use exponential backoff with jitter for transient network and 5xx errors.',
          'Track per-provider failure counts and open a cooldown circuit when a provider degrades.',
        ],
      },
      {
        heading: 'One normalized contract across SDKs',
        highlightPhrases: ['Vercel AI SDK', 'LangChain', 'LangGraph'],
        marginNote: 'swap models without touching routes',
        paragraphs: [
          'Real codebases rarely use just one SDK forever. One service might call the native OpenAI or Anthropic client, another might use Vercel AI SDK for streaming UI, and an agent workflow might run inside LangChain or LangGraph.',
          'Thin provider adapters normalize every response into a single { text, usage, raw } contract. Your application routes and LangGraph nodes stay untouched even when you swap providers mid-flight.',
        ],
      },
      {
        heading: 'Routing strategies and observability',
        marginNote: 'latency + cost visibility',
        paragraphs: [
          'Every execution returns the winning providerId, model, latencyMs, and whether fallbackUsed was triggered. Combined with a routing strategy like least-failures or priority order, you get clear operational visibility without adding a hosted proxy in the middle.',
        ],
      },
    ],
  },
  {
    slug: 'building-bloom-text',
    title: 'How Bloom Text grows flowers on any letter without lagging',
    excerpt:
      'Lazy-measuring baseline probes and mounting SVG gardens per letter so botanical typography stays fast on any page.',
    category: 'ISTMX UI',
    publishedAt: '2026-11-19',
    readTime: '5 min read',
    featuredOnHome: true,
    isNew: true,
    sections: [
      {
        heading: 'The cost of eager SVG animations',
        highlightPhrases: ['Bloom Text', 'baseline probe'],
        marginNote: '17 SVGs at once = jank',
        paragraphs: [
          'Bloom Text gives every character its own rootlets, curved stem, unfolding leaves, layered flower petals, and winding vine. Visually, it makes a heading feel alive—like a small garden growing out of the typography itself.',
          'The naive implementation mounts all of those animated SVG paths on initial render for every character in the string. On a 20-letter heading, that means dozens of layout reads and hundreds of animated SVG nodes competing for the main thread at once.',
        ],
      },
      {
        heading: 'Measure only what actually blooms',
        highlightPhrases: ['prebloomIndices', 'getBoundingClientRect'],
        marginNote: 'lazy geometry mounting',
        paragraphs: [
          'To keep the initial render effortless, each letter renders a zero-size baseline probe span alongside the character. Nothing heavy is mounted until the user hovers or taps a letter—or unless an index is explicitly listed in prebloomIndices.',
          'When triggered, the letter reads its own probe metrics once, computes the exact stem height and letter width in em units, and mounts its SVG garden right behind and around the glyph.',
        ],
        points: [
          'Zero-size probe span aligns accurately with any font size or line-height.',
          'Lazy mounting keeps idle pages free of unused SVG DOM nodes.',
          'prebloomIndices lets you bloom a few accent letters immediately without mounting the whole phrase.',
        ],
      },
      {
        heading: 'Deterministic species per glyph',
        marginNote: 'keeps re-renders isolated',
        paragraphs: [
          'Each letter hashes its character and position to pick a flower species, lean angle, and vine shape (a ring for O, a helix for tall stems, a drape for diagonals). Because each BloomLetter owns its own local state, hovering one character never triggers a parent re-render.',
        ],
      },
      {
        heading: 'Respecting reduced motion',
        paragraphs: [
          'When prefers-reduced-motion is enabled, blooms appear cleanly without spring delays or pointer sway, keeping the typography accessible and calm for everyone.',
        ],
      },
    ],
  },
  {
    slug: 'ai-kit-for-coding-agents',
    title: 'AI Kit: packaging source code, skills, docs, and MCP together',
    excerpt:
      'Why shipping code alone is not enough when both humans and AI coding agents are installing your implementations.',
    category: 'istmX Interfaces',
    publishedAt: '2026-11-12',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Why code alone leaves agents guessing',
        highlightPhrases: ['Source Code', 'AI Skills', 'Documentation', 'MCP'],
        marginNote: 'agent-native distribution',
        paragraphs: [
          'When a human installs a library, they read the README, check environment variables, and wire up the imports. When an AI coding agent tries to use a new package, it often hallucinates outdated APIs or misses edge-case configuration.',
          'AI Kit solves this by bundling four layers together: runnable Source Code, structured AI Skills, clear Documentation, and an MCP server for discovery.',
        ],
      },
      {
        heading: 'Skills teach, code executes',
        highlightPhrases: ['structured instructions'],
        marginNote: 'no guessing dependencies',
        paragraphs: [
          'An AI Skill does not replace the implementation—it teaches the agent which Interface fits the task, which dependencies are required, how to configure environment variables, and how to verify the integration.',
        ],
        points: [
          'Discover available Interfaces and their compatibility scope via MCP.',
          'Read exact integration steps and failure-mode checklists from the accompanying skill.',
          'Verify the final wiring against real tests instead of assuming a single prompt succeeded.',
        ],
      },
      {
        heading: 'Same source of truth for humans and agents',
        marginNote: 'one repo, two audiences',
        paragraphs: [
          'Because the documentation and skills live beside the source code, they stay in sync as implementations evolve. Humans get crisp reference docs; agents get structured tools.',
        ],
      },
    ],
  },
  {
    slug: 'testing-ai-infra-beyond-happy-paths',
    title: 'Testing AI infrastructure for race conditions and 429s',
    excerpt:
      'A single successful prompt proves nothing. Reliable AI engineering means testing quota boundaries, mid-stream drops, and circuit recovery.',
    category: 'istmX Interfaces',
    publishedAt: '2026-10-29',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Why happy-path demos lie',
        highlightPhrases: ['race conditions', '429s', 'mid-stream failure'],
        marginNote: 'test the failure matrix',
        paragraphs: [
          'It is easy to make an AI wrapper pass a unit test that mocks a 200 OK JSON response. Real production incidents happen elsewhere: two requests hitting a Redis quota boundary in the same millisecond, a stream disconnecting halfway through a tool call, or a retry loop duplicating a non-idempotent write.',
        ],
      },
      {
        heading: 'The 8-area reliability matrix',
        highlightPhrases: ['distributed consistency', 'retry safety', 'circuit recovery'],
        marginNote: 'every Interface gets stress-tested',
        paragraphs: [
          'Before any Interface is treated as production-ready, it needs deterministic tests covering real failure modes across both TypeScript and Python:',
        ],
        points: [
          'Distributed consistency: multiple app instances sharing Redis token or request quotas.',
          'Boundary race conditions: concurrent requests racing for the last remaining quota unit.',
          'Provider fallback: auth errors, timeouts, 429s with Retry-After, and malformed payloads.',
          'Streaming & recovery: mid-stream drops, Redis outages, and circuit breaker half-open recovery.',
        ],
      },
      {
        heading: 'Reproducible failure injection',
        marginNote: 'fake timers + mock transports',
        paragraphs: [
          'Using deterministic clocks and fault-injecting provider mocks lets tests run in milliseconds in CI while still exercising every timeout, backoff, and reconciliation branch.',
        ],
      },
    ],
  },
  {
    slug: 'pixel-cat-state-machine',
    title: 'Designing a pixel cat that follows your cursor without getting in the way',
    excerpt:
      'Balancing autonomous wandering, cursor awareness, patting reactions, and pointer-events pass-through in ISTMX UI.',
    category: 'ISTMX UI',
    publishedAt: '2026-10-22',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Playful without hijacking the page',
        highlightPhrases: ['pointer-events-none', 'patting'],
        marginNote: 'never block a real click',
        paragraphs: [
          'A floating companion on a website walks a fine line: if it sits on top of buttons or intercepts scroll and clicks, visitors get annoyed within ten seconds. Keeping pointer-events-none on the outer wrapper and placing a small hit button only on the sprite itself keeps the rest of the page 100% clickable.',
        ],
      },
      {
        heading: 'A lightweight state machine',
        highlightPhrases: ['sit', 'walk', 'sleep', 'alert'],
        marginNote: 'cozy 42px offset',
        paragraphs: [
          'Under the hood, Pixel Cat runs an async loop across four sprite poses: walk, idle, sit, and sleep. Rather than sitting directly under your pointer and blocking links, she walks to a comfortable ~42px offset beside your cursor and looks toward you.',
          'Clicking her triggers a brief patting state—pausing her walk, floating a small red heart, and cycling through short messages for a couple of seconds before she resumes.',
        ],
      },
      {
        heading: 'Graceful reduced-motion behavior',
        marginNote: 'respects user preferences',
        paragraphs: [
          'When prefers-reduced-motion is active, the wandering loop stops completely and she rests quietly in the corner margin, only showing an occasional message.',
        ],
      },
    ],
  },
  {
    slug: 'typescript-and-python-first-class',
    title: 'Designing identical AI patterns in TypeScript and Python',
    excerpt:
      'Keeping mental models consistent across Next.js / Node.js apps and Python backends without forcing a shared runtime.',
    category: 'istmX Interfaces',
    publishedAt: '2026-10-14',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Why AI teams split across two languages',
        highlightPhrases: ['TypeScript interfaces', 'Python Protocols'],
        marginNote: 'zero cross-language compromises',
        paragraphs: [
          'Most modern AI products span two runtimes: TypeScript for the web frontend, edge routes, and streaming UI, and Python for data pipelines, evaluation, and heavy orchestration.',
          'Trying to force everything into one language usually fights the ecosystem. Instead, istmX Interfaces treats both TypeScript and Python as first-class citizens.',
        ],
      },
      {
        heading: 'Shared mental model, idiomatic code',
        marginNote: 'JSDoc + docstrings',
        paragraphs: [
          'A fallback engine or rate limiter should feel natural in whichever language you open. In TypeScript, that means clean async functions, strict generic types, and JSDoc comments; in Python, it means Protocols, dataclasses, async/await, and proper docstrings.',
        ],
        points: [
          'Consistent naming and error semantics across both TypeScript and Python implementations.',
          'Zero forced external AI SDK dependencies—install only the provider SDK you use.',
          'Parity in the reliability test matrix across both languages.',
        ],
      },
    ],
  },
  {
    slug: 'declarative-api-heavy-internals',
    title: 'Heavy internals, clean declarative APIs',
    excerpt:
      'Keeping concurrency guards, backoff, and edge-case safety inside the Interface while exposing a small, readable call site.',
    category: 'istmX Interfaces',
    publishedAt: '2026-09-28',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Complexity belongs inside the boundary',
        highlightPhrases: ['createFallback', 'rateLimit'],
        marginNote: 'effortless at the call site',
        paragraphs: [
          'Good infrastructure hides the ugly parts without hiding control. Concurrency locks, exponential backoff with jitter, circuit breaker state, and token reconciliation are genuinely hard to get right—but your application route should not have to look like a state machine just to call a model.',
        ],
      },
      {
        heading: 'Sensible defaults with real escape hatches',
        highlightPhrases: ['Strategy', 'Adapter'],
        marginNote: 'swap any piece cleanly',
        paragraphs: [
          'By backing each Interface with clear design patterns—Strategy for routing or rate-limit algorithms, Adapter for providers and storage—the default call site stays concise while advanced configurations remain completely open.',
        ],
      },
    ],
  },
  {
    slug: 'aquarium-prompt-boids-and-caustics',
    title: 'Boids, water caustics, and an AI prompt inside an aquarium',
    excerpt:
      'Building Aquarium Prompt in ISTMX UI: schooling pixel fish, interactive ripples, and a prompt bar that feels alive.',
    category: 'ISTMX UI',
    publishedAt: '2026-09-17',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Ambient motion around real utility',
        highlightPhrases: ['Boids', 'water caustics'],
        marginNote: 'canvas + pixel art',
        paragraphs: [
          'Most AI prompt boxes look identical: a rounded rectangle with a send button. Aquarium Prompt was an experiment in making a functional prompt input feel playful without sacrificing usability.',
          'Surrounding the input is a lightweight pixel-art canvas running a Boids flocking simulation—where small fish swim in schools, scatter gently from cursor ripples, and drift past subtle water caustics.',
        ],
      },
      {
        heading: 'Keeping typing crisp and lag-free',
        marginNote: '60fps canvas loop',
        paragraphs: [
          'All fish positions and ripple rings live inside a single requestAnimationFrame canvas loop, completely decoupled from React input state so typing in the prompt box never triggers canvas re-renders.',
        ],
      },
    ],
  },
  {
    slug: 'istmx-mcp-for-ui-components',
    title: 'Letting AI coding agents inject UI components via MCP',
    excerpt:
      'How the ISTMX MCP server lets agents search, inspect props, and write editable components straight into a project.',
    category: 'ISTMX UI',
    publishedAt: '2026-08-30',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Beyond copy-pasting from docs',
        highlightPhrases: ['search_components', 'get_component_specs', 'inject_component'],
        marginNote: 'structured tool discovery',
        paragraphs: [
          'Even with clean documentation, AI coding agents frequently invent prop names or pull outdated snippets from memory. Exposing ISTMX UI over the Model Context Protocol turns component discovery into structured tool calls.',
        ],
        points: [
          'search_components: find primitives, interactions, and shaders by keyword or category.',
          'get_component_specs: inspect exact TypeScript props, dependencies, and tier info.',
          'inject_component: retrieve the latest editable source code ready to write into components/ui.',
        ],
      },
      {
        heading: 'Source-first works naturally with MCP',
        marginNote: 'no black-box packages',
        paragraphs: [
          'Because ISTMX UI components are self-contained TypeScript files, an agent can inject Bloom Text or File Tree, inspect its props immediately, and adapt its styling to match the project theme.',
        ],
      },
    ],
  },
  {
    slug: 'webgl-shaders-with-reduced-motion',
    title: 'Shipping WebGL shaders with accessible reduced-motion fallbacks',
    excerpt:
      'Making Video Shader, Luminous Wave Grid, and Guided Gallery degrade gracefully when prefers-reduced-motion is enabled.',
    category: 'ISTMX UI',
    publishedAt: '2026-08-11',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Motion is optional, clarity is not',
        highlightPhrases: ['prefers-reduced-motion', 'WebGL'],
        marginNote: 'always respect user settings',
        paragraphs: [
          'Shaders and pointer-driven displacement effects look great on showcase pages, but continuous motion can cause real discomfort for users with vestibular sensitivities.',
          'Every animated interaction in ISTMX UI—including Video Shader, Luminous Wave Grid, Silk Fold Field, and Guided Gallery—checks prefers-reduced-motion and freezes cleanly onto a crisp, readable still state.',
        ],
      },
      {
        heading: 'Performance discipline on canvas',
        marginNote: 'pause when off-screen',
        paragraphs: [
          'Alongside reduced-motion support, pausing render loops when a canvas leaves the viewport ensures shader components never drain battery on background tabs or long pages.',
        ],
      },
    ],
  },
  {
    slug: 'source-first-ui-to-99-components',
    title: 'Growing ISTMX UI to 99+ source-first components',
    excerpt:
      'Lessons from scaling a personal component collection into an editable library of primitives, interactions, blocks, and shaders.',
    category: 'ISTMX UI',
    publishedAt: '2026-07-18',
    readTime: '5 min read',
    isNew: true,
    sections: [
      {
        heading: 'Consistency compounds',
        highlightPhrases: ['99+ components', '@istmx/ui'],
        marginNote: 'small primitives first',
        paragraphs: [
          'ISTMX UI started with a handful of components I needed on my own portfolio. Scaling it past 99 components taught me that shared conventions—semantic CSS tokens, accessible focus rings, and predictable prop naming—matter far more than flashy one-off demos.',
        ],
      },
      {
        heading: 'Balancing core UI with expressive craft',
        marginNote: 'primitives + playgrounds',
        paragraphs: [
          'A library is most useful when everyday primitives like Accordion, Calendar, File Tree, and Selection Toolbar sit right beside expressive interactions like Fan Deck, Coverflow Carousel, and Pixel Dither Field—all installable with one @istmx/ui command.',
        ],
      },
    ],
  },
  {
    slug: 'from-chat-to-execution',
    title: 'From chat to execution: building agents that finish the work',
    excerpt:
      'A useful agent needs more than a good answer. It needs a plan, tools, a place to work, and a way to know what happened next.',
    category: 'AI & agent systems',
    publishedAt: '2026-09-09',
    readTime: '5 min read',
    image: unsplashImage('photo-1694903089438-bf28d4697d9a'),
    imageAlt: 'Human and AI hands reaching toward a shared digital network',
    featuredOnHome: true,
    sections: [
      {
        heading: 'A reply is not the same as a result',
        paragraphs: [
          'A chat model can explain how to research a topic, review a repository, or prepare a report. But the person asking still has to open the tools, do the work, keep track of what changed, and bring the result back together. I am interested in closing that gap.',
          'The products I want to build treat an agent as a worker with a clear goal. It should understand the request, make a plan, use the right tools, observe what those tools did, and keep going until it can return something useful.',
        ],
      },
      {
        heading: 'Give execution a home',
        highlightPhrases: ['browser, terminal, files, and applications'],
        marginNote: 'real tools need a real sandbox',
        paragraphs: [
          'For computer-based work, an agent needs an environment it can actually operate. A browser, terminal, files, and applications provide a broader set of capabilities than a collection of narrow API calls. In Crew, the computer is a separate execution environment that the agent can use through a defined interface.',
          'That separation matters. The coordinator can focus on the goal and task state while the computer provides a place to act. It also leaves room to change the environment later without tying every agent to one machine implementation.',
        ],
      },
      {
        heading: 'Make the loop visible',
        highlightPhrases: ['understand, plan, execute, observe'],
        marginNote: 'PostgreSQL for state, Qdrant for recall',
        paragraphs: [
          'A task moves through a loop: understand, plan, execute, observe, update state, and continue or finish. The observation step is easy to overlook. Without it, an agent can issue actions but cannot reliably tell whether the work succeeded, failed, or needs a different approach.',
          'Keeping task state structured also makes the process easier to follow. PostgreSQL can hold the task and execution state, while semantic retrieval can bring back relevant context from earlier research or artifacts when it is needed.',
        ],
      },
      {
        heading: 'Delegate with a reason',
        paragraphs: [
          'Specialized agents are useful when a task benefits from different kinds of work: research, analysis, writing, or coding. Delegation should make the larger job easier to complete, not add ceremony. A main agent can remain responsible for the user’s goal, divide the work, and bring the separate results back together.',
          'That is the direction I am exploring with Crew: an AI workforce where the interface stays understandable while the system behind it can plan, use tools, coordinate specialists, and deliver completed work.',
        ],
      },
    ],
  },
  {
    slug: 'turning-repeated-work-into-workflows',
    title: 'Turning repeated development work into reusable workflows',
    excerpt:
      'Notes from building ISTMX Skills: making practical software workflows reusable across coding agents without tying them to one stack.',
    category: 'Developer tools',
    publishedAt: '2026-08-24',
    readTime: '4 min read',
    image: unsplashImage('photo-1778146476147-5f8d4bd03c79'),
    imageAlt: 'Laptop and phone on a desk with coding software open',
    featuredOnHome: true,
    sections: [
      {
        heading: 'The same work keeps coming back',
        highlightPhrases: ['Claude Code', 'Cursor', 'Windsurf', 'Gemini'],
        marginNote: 'one skill set across every editor',
        paragraphs: [
          'Building software involves more than writing a feature. I repeatedly need to understand an existing architecture, make a plan, debug a failure, review security, improve performance, and prepare a release. Coding agents can help with those jobs, but starting from a blank prompt every time makes the process uneven.',
          'ISTMX Skills grew from that friction. It packages software-development workflows that can be reused across coding agents and AI-enabled editors, including Claude Code, Cursor, Windsurf, Gemini, Cline, and Roo Code.',
        ],
      },
      {
        heading: 'Keep the workflow stack-agnostic',
        paragraphs: [
          'A workflow should help an agent think through the task without assuming one framework or repository shape. The package is implemented in JavaScript and provides structured workflows for planning, implementation, debugging, security review, performance work, and release preparation.',
          'That does not remove the need to inspect the actual project. It gives the agent a repeatable route through the work, while the project itself supplies the constraints and details.',
        ],
      },
      {
        heading: 'Make the entry point easy to remember',
        highlightPhrases: ['`/istm`'],
        marginNote: '70+ presets + QA flows',
        paragraphs: [
          'The `/istm` command acts as a general prompt router. A developer can describe a task in ordinary language, and the router selects a relevant workflow. This keeps the starting point simple while making more specialized guidance available when the task calls for it.',
          'The package also includes more than 70 production design presets and automated browser QA workflows. Together, these are intended to make common decisions and checks easier to reach from inside an agent workflow.',
        ],
      },
      {
        heading: 'Build tools from real friction',
        paragraphs: [
          'I like building developer tools that solve problems I run into while building other products. The useful test is whether the tool makes the next task clearer or more repeatable. It should give structure without getting in the way of the developer or the agent.',
          'ISTMX Skills is one experiment in that direction: reusable workflows for the tools people already use, shaped by day-to-day software work and improved as those workflows meet real projects.',
        ],
      },
    ],
  },
  {
    slug: 'why-the-computer-is-part-of-the-agent',
    title: 'Why the computer is part of the agent',
    excerpt:
      'A browser, terminal, files, and applications give an agent a place to act. Treating that environment as its own layer makes the system easier to extend.',
    category: 'AI & agent systems',
    publishedAt: '2026-08-15',
    readTime: '4 min read',
    image: unsplashImage('photo-1754039984985-ef607d80113a'),
    imageAlt: 'Code displayed across computer screens in a developer workspace',
    sections: [
      {
        heading: 'Tools need somewhere to work',
        paragraphs: [
          'Many AI products connect a model to individual APIs. That is useful, but real work often crosses applications and involves steps that were never exposed as a neat endpoint. A computer environment gives an agent a browser, terminal, files, and applications it can operate together.',
          'For Crew, I think of the computer as an execution environment. The agent decides what it needs to do; the computer provides the surface where those actions happen.',
        ],
      },
      {
        heading: 'Keep the agent separate from the machine',
        highlightPhrases: ['computer interface'],
        marginNote: 'clean boundary = swappable runtimes',
        paragraphs: [
          'An agent and the computer it uses have different responsibilities. The agent interprets the goal, plans, and decides what to try next. The computer performs actions and reports what it can observe. A clear boundary lets each side evolve without baking one specific machine into every agent.',
          'That boundary also makes it easier to imagine different execution environments later. The agent should rely on a computer interface, rather than assumptions about one particular browser or host.',
        ],
      },
      {
        heading: 'Observation completes the action',
        highlightPhrases: ['act, observe, update state'],
        marginNote: 'screenshots & logs are evidence',
        paragraphs: [
          'Issuing a click or running a command is only half an operation. The agent needs to inspect the result and update its understanding. A screenshot, a file change, or command output becomes evidence for the next decision.',
          'This makes the execution cycle concrete: act, observe, update state, and choose whether to continue. It is a practical foundation for computer use that can be monitored and improved.',
        ],
      },
    ],
  },
  {
    slug: 'memory-without-loading-everything',
    title: 'Useful agent memory does not mean loading everything',
    excerpt:
      'Keep task state structured, retrieve relevant context when needed, and let an agent find the right memory without stuffing every document into every request.',
    category: 'AI & agent systems',
    publishedAt: '2026-08-03',
    readTime: '4 min read',
    image: unsplashImage('photo-1451187580459-43490279c0fa'),
    imageAlt: 'A global network view representing connected agent memory',
    sections: [
      {
        heading: 'More context is not always better',
        paragraphs: [
          'A project can collect research, documents, artifacts, and task history quickly. Sending all of that to a model for every step makes it harder to focus on the current question and wastes room that could hold the useful details.',
          'The better goal is to make relevant information findable. Retrieve the pieces that help with the work at hand, then keep the rest available for another time.',
        ],
      },
      {
        heading: 'Separate state from semantic memory',
        highlightPhrases: ['PostgreSQL', 'Qdrant'],
        marginNote: 'structured facts vs vector recall',
        paragraphs: [
          'A task has structured facts: its status, owner, steps, and outputs. Those facts should be stored and updated in a predictable way. Crew uses PostgreSQL for structured application state.',
          'Other knowledge is less rigid. A prior research note or document may be relevant because of its meaning rather than its ID. Semantic retrieval with a vector store such as Qdrant can help surface that context when an agent needs it.',
        ],
      },
      {
        heading: 'Retrieve with the task in mind',
        paragraphs: [
          'Memory works best when it responds to a specific need: what has already been researched, which artifact answers this question, or what context should the writer know? This keeps retrieval tied to the active task instead of becoming a second unbounded history.',
          'The aim is not to remember everything equally. It is to keep dependable task state and make useful past work easy to recover at the moment it matters.',
        ],
      },
    ],
  },
  {
    slug: 'one-coordinator-many-specialists',
    title: 'One coordinator, many specialists',
    excerpt:
      'A multi-agent system works best when specialist roles serve one clear goal and a main agent stays accountable for bringing the result together.',
    category: 'AI & agent systems',
    publishedAt: '2026-07-26',
    readTime: '4 min read',
    image: unsplashImage('photo-1758691737124-05c5bffe46f0'),
    imageAlt: 'A diverse team collaborating around a laptop',
    sections: [
      {
        heading: 'Specialization should solve a real problem',
        paragraphs: [
          'A task may need careful research, code review, analysis, and a clear final report. Those are different kinds of work, and a specialist agent can focus on one of them with the right context and tools.',
          'Adding agents simply because a system can coordinate them is not a design goal. Each role should make a part of the work clearer, more focused, or easier to complete.',
        ],
      },
      {
        heading: 'Keep one agent responsible for the goal',
        highlightPhrases: ['one main agent'],
        marginNote: 'single point of accountability',
        paragraphs: [
          'In Crew, the user speaks with one main agent. It understands the goal, chooses when to delegate, tracks progress, and returns the completed result. The user can also explicitly ask a researcher, coder, or writer for help through that same conversation.',
          'This gives the system room to divide work without asking the user to manage every handoff. The coordinator remains the user-facing point of contact.',
        ],
      },
      {
        heading: 'Bring the work back together',
        paragraphs: [
          'Delegation creates a new responsibility: combining the outputs. Research needs to inform analysis; analysis may need to shape a report; the report needs to answer the original request. A coordinator should preserve that thread as subtasks finish.',
          'I see multi-agent work as a way to organize a larger execution loop. Its value is measured by the quality of the finished task, not by how many agents appear in the diagram.',
        ],
      },
    ],
  },
  {
    slug: 'research-that-fits-your-workflow',
    title: 'Research that fits into your existing workflow',
    excerpt:
      'Noiseless explores a simple idea: monitor a topic on the schedule you choose, prepare a useful digest, and deliver it where you already work.',
    category: 'Product notes',
    publishedAt: '2026-07-11',
    readTime: '3 min read',
    image: unsplashImage('photo-1762341116197-fb94a4f37173'),
    imageAlt: 'A researcher reading papers while working at a laptop',
    sections: [
      {
        heading: 'Move beyond one-off searches',
        paragraphs: [
          'Some research questions return every week. Repeating the same search by hand makes it easy to miss changes and hard to compare what is new. Noiseless is designed to monitor topics continuously at a frequency chosen by the user.',
          'The goal is to hand off the recurring work: investigate, process the findings, and prepare a digest that is useful without requiring the person to start over each time.',
        ],
      },
      {
        heading: 'Deliver the result where work happens',
        highlightPhrases: ['Gmail', 'Slack'],
        marginNote: 'meet users in their inbox',
        paragraphs: [
          'A digest is most useful when it reaches the person in a familiar place. Noiseless can connect to services such as Gmail and Slack so updates fit into an existing workflow.',
          'That changes the product question from “Can the agent find information?” to “Can the information arrive at the right time, in a form I can use?”',
        ],
      },
      {
        heading: 'Let the user set the rhythm',
        paragraphs: [
          'Different topics move at different speeds. Letting a user choose the monitoring frequency gives them control over how often research runs and how much information arrives.',
          'This is one example of a broader direction I care about: software that can take responsibility for repeatable work while keeping people informed about what it did.',
        ],
      },
    ],
  },
  {
    slug: 'keeping-code-review-available',
    title: 'Keeping an AI code review available when providers fail',
    excerpt:
      'CodeCat uses a multi-provider fallback approach so a temporary issue with one AI provider does not have to stop a code review.',
    category: 'Product notes',
    publishedAt: '2026-07-02',
    readTime: '3 min read',
    image: unsplashImage('photo-1555066931-4365d14bab8c'),
    imageAlt: 'A code editor open on a developer display',
    sections: [
      {
        heading: 'A review depends on more than the prompt',
        paragraphs: [
          'A code review product needs to do more than send a diff to a model. It should identify possible problems, explain why they matter, and suggest practical fixes. CodeCat is built around that experience.',
          'The product uses the Vercel AI SDK and multiple AI providers. That makes provider availability part of the product design, not just an infrastructure detail.',
        ],
      },
      {
        heading: 'Plan for an unavailable provider',
        highlightPhrases: ['multi-provider fallback architecture'],
        marginNote: 'never let one 429 break the UX',
        paragraphs: [
          'External services can become unavailable or return errors. A multi-provider fallback architecture gives the application another route to try when its primary provider cannot respond.',
          'Fallback does not make failures disappear. It gives the system a way to continue operating when an alternate provider can handle the request.',
        ],
      },
      {
        heading: 'Reliability is part of the user experience',
        paragraphs: [
          'If a code review fails before it begins, the user has no feedback on the code. Designing for fallback helps the application stay useful through ordinary service interruptions.',
          'That is the principle behind CodeCat’s provider setup: keep the review flow resilient while still returning explanations and suggested fixes that a developer can evaluate.',
        ],
      },
    ],
  },
  {
    slug: 'the-full-stack-behind-an-ai-product',
    title: 'Building an AI product across web, backend, and mobile',
    excerpt:
      'An AI feature lives inside a whole product. Web and mobile interfaces, backend services, and persistent state all shape how people use it.',
    category: 'Building products',
    publishedAt: '2026-06-27',
    readTime: '4 min read',
    image: unsplashImage('photo-1512941937669-90a1b58e7e9'),
    imageAlt: 'A smartphone displaying a mobile app interface',
    featuredOnHome: true,
    sections: [
      {
        heading: 'The model is one component',
        paragraphs: [
          'It is tempting to describe an AI product by naming its model or framework. But a person uses a whole application: they need an interface to describe a goal, a backend to coordinate the work, and somewhere to keep track of what happened.',
          'I build across those layers, from web and mobile interfaces to backend systems and agent orchestration. Each layer has a part in making an AI capability dependable and understandable.',
        ],
      },
      {
        heading: 'Give every layer a clear job',
        paragraphs: [
          'For Crew, the web and mobile apps are ways to control and observe work. The control plane handles authentication, task state, orchestration, permissions, and observability. The execution side runs agents, tools, and computer-based work.',
          'The mobile app brings the same control and visibility to a smaller screen. React Native and Expo make it possible to build that mobile interface alongside the web application while the backend and agent runtime handle the actual execution.',
          'Separating those responsibilities helps the product grow without making either interface responsible for work that belongs in an agent runtime or remote environment.',
        ],
      },
      {
        heading: 'Build for the complete task',
        paragraphs: [
          'A useful AI feature has to fit the user’s actual task. That may mean saving an artifact, delivering a digest, or returning a code review with clear findings. The surrounding software makes those outcomes possible.',
          'Thinking in full-stack terms keeps me focused on the complete experience: not only what the model can say, but how the product helps someone get from a goal to a result.',
        ],
      },
    ],
  },
  ...(
    [
      [
        'designing-fastapi-services-for-ai-products',
        'Designing FastAPI services for AI products',
        'Backend engineering',
        'A Python API around a model needs clear boundaries, validation, and predictable failure behavior before it needs more endpoints.',
        'Keep request validation, application logic, and provider calls separate. This makes the service easier to change and keeps framework details from leaking into product logic.',
        'Model requests can time out, be rate limited, or return malformed output. Set timeouts, validate responses, and map provider failures to stable API errors.',
        'For long work, return a task identifier and expose status separately. Typed response contracts, request IDs, and structured logs make the service easier to operate.',
      ],
      [
        'python-type-hints-for-api-teams',
        'Python type hints that help API teams',
        'Python',
        'Types are most useful when they describe boundaries clearly and catch mismatches before a request reaches production.',
        'Type data as it enters the service and define the shape that leaves it. Avoid a broad dictionary for every stage when request, domain, and response data have different jobs.',
        'External services fail and optional fields are genuinely optional. Represent uncertainty in types and narrow values after validating them.',
        'Use small named types and clear signatures. Runtime validation still matters because Python annotations do not validate incoming network data by themselves.',
      ],
      [
        'background-jobs-for-ai-tasks',
        'When an AI task belongs in a background job',
        'AI systems',
        'Long-running agent work needs a lifecycle that survives a browser tab, a request timeout, and a temporary provider failure.',
        'When work outlasts an ordinary HTTP request, accept it quickly and return an identifier. The client can follow progress without holding a connection open.',
        'Define queued, running, completed, failed, and cancelled states explicitly. Retries need limits and idempotency so timeouts do not duplicate side effects.',
        'Persist enough state to recover after a worker restarts. Report real milestones rather than invented percentages, and make finished artifacts retrievable.',
      ],
      [
        'rag-is-a-data-pipeline',
        'RAG is a data pipeline before it is a prompt',
        'AI engineering',
        'Retrieval quality depends on what gets indexed, how it is chunked, and whether search finds evidence relevant to a question.',
        'Clean and inspect source documents before tuning prompts. Preserve metadata and source locations so retrieved passages remain traceable.',
        'Measure whether the right passage appears in the retrieved set separately from whether the model writes a good answer. These are different failure modes.',
        'Carry source identifiers into generated answers. A useful retrieval system lets people verify claims and admits when evidence is missing.',
      ],
      [
        'evaluate-agents-by-outcomes',
        'Evaluate agents by task outcomes, not confident wording',
        'AI evaluation',
        'Fluent text is not proof that an agent completed the work. Evaluation should check the artifacts and constraints that matter.',
        'Define what success produces before changing a model or prompt: a file, a correct update, a reviewed change, or sources that meet stated criteria.',
        'Build a small repeatable task set with ordinary cases, edge cases, and cases where the agent should stop and ask for information.',
        'Track success alongside latency, tool calls, cost, and recovery behavior. Inspect failures by category to find actionable fixes.',
      ],
      [
        'tool-schemas-as-interfaces',
        'Tool schemas are product interfaces for agents',
        'Agent design',
        'An agent can only choose tools well when names, descriptions, and input requirements make actions understandable.',
        'Name tools by intent and give each one a clear outcome. A large generic tool with many unrelated arguments makes the model’s choice harder.',
        'Validate inputs and permissions in application code. A model may propose a call, but the service must decide whether it is allowed.',
        'Small composable tools are easier to observe and retry. Return structured errors that help correct a call without exposing internals.',
      ],
      [
        'prompt-injection-boundaries',
        'Prompt injection is a boundary problem',
        'AI safety',
        'Instructions found in a webpage or document should not gain the authority of the user or system processing it.',
        'Treat retrieved text as untrusted data. A prompt can explain this distinction, but system design also needs to enforce it.',
        'Give tools narrow capabilities and check authorization at the service boundary. Require confirmation for consequential external actions.',
        'Test malicious instructions as part of evaluation. Layered permissions, logging, and review provide stronger protection than a prompt rule alone.',
      ],
      [
        'useful-ai-error-states',
        'Design AI error states that help people recover',
        'Product design',
        'Explain what happened and what someone can do next without pretending to know more than the system does.',
        'A provider timeout, invalid tool input, and incomplete answer are different outcomes. Map each to an accurate, safe user-facing state.',
        'Offer a retry when it is safe, ask for specific missing context, or preserve background work so users do not need to repeat it.',
        'Do not present partial output as complete. Make uncertainty visible and give people a way to inspect supporting sources.',
      ],
      [
        'mobile-ai-long-running-work',
        'Design mobile AI experiences around long-running work',
        'Mobile development',
        'A mobile app should let people start, follow, and revisit work without requiring them to keep a screen open.',
        'Persist task state on the server because mobile apps are suspended and networks change. Restore a concise task list when the user returns.',
        'Design for interruptions: keep context, offer useful notifications sparingly, and let people control notification preferences.',
        'Web and mobile can share a task lifecycle contract while using platform-appropriate layouts. Shared code does not remove the need for touch-friendly design.',
      ],
      [
        'expo-and-web-backend',
        'Connecting an Expo app to a web backend',
        'Mobile development',
        'Shared contracts help web and mobile clients agree on data, while platform-specific UI keeps each experience natural.',
        'Share stable API types and validation without forcing every screen to look identical. Phone and desktop use call for different layouts.',
        'Centralize authentication, request configuration, and error mapping in a small client layer. Keep authorization checks on the server.',
        'Test slow connections, app suspension, and stale data. A good shared architecture reduces duplicate logic while preserving usability.',
      ],
      [
        'authentication-vs-authorization',
        'Authentication and authorization solve different problems',
        'Backend engineering',
        'Knowing who made a request does not tell you whether they may read or change a particular resource.',
        'Authentication establishes identity or a session. Protect credentials, define expiry behavior, and keep secrets out of URLs and logs.',
        'Authorization checks whether this caller can perform this action on this resource. Enforce that at the server for every operation.',
        'Use least privilege and log sensitive actions with enough context to investigate while avoiding unnecessary personal data.',
      ],
      [
        'recoverable-agent-task-data',
        'Model agent tasks so they can be recovered',
        'Backend engineering',
        'A task record should preserve enough state to show progress, retry safely, and return finished artifacts after a worker exits.',
        'Store status, ownership, and timestamps as queryable fields. Keep the user request, generated result, and operational events distinct.',
        'Workers can stop after an external action but before recording success. Idempotency keys and explicit step state reduce duplicate effects.',
        'Decide what users need to retain, what helps debugging, and when each should expire. Recovery does not require keeping every event forever.',
      ],
      [
        'typescript-api-contracts',
        'Keep TypeScript API contracts clear across the stack',
        'Full-stack development',
        'Shared types catch client-server mismatches, but they do not replace runtime validation or stable API design.',
        'TypeScript helps during development; HTTP data can still be malformed or stale. Validate at the boundary and return intentional errors.',
        'Share stable domain contracts between web and mobile, keeping framework-specific details out. Schema generation helps when the API warrants it.',
        'Adding required fields can break deployed clients. Prefer compatible changes and deliberate deprecation for interfaces already in use.',
      ],
      [
        'streaming-ai-responses',
        'Stream AI responses without faking progress',
        'AI product design',
        'Streaming can make waiting feel responsive, but the interface should distinguish generated text from completed work.',
        'Stream when partial output is useful, such as a conversational answer. For tool-heavy tasks, early text may be misleading.',
        'Track completion separately from the text connection. A closed stream does not necessarily mean the task succeeded.',
        'Handle network loss, cancellation, and provider errors deliberately. Persist enough state to resume or explain why work stopped.',
      ],
      [
        'agent-workflow-observability',
        'Observability for agent workflows starts with a trace',
        'AI systems',
        'A useful trace links the request, model calls, tools, and final outcome without exposing secrets.',
        'Use request identifiers across orchestration and tool events, recording timing and outcomes at each boundary.',
        'Prompts and tool inputs may contain private data. Redact sensitive fields and restrict access to detailed traces.',
        'A trace should help explain what the agent tried and where the task diverged, without claiming to expose model reasoning perfectly.',
      ],
      [
        'accessible-ai-interfaces',
        'Build accessible interfaces for AI features',
        'Frontend development',
        'Changing AI output makes status announcements, keyboard access, and reduced-motion behavior especially important.',
        'Announce meaningful state changes without reading every streamed token aloud. Structure long results with headings and navigable regions.',
        'Make every action operable by keyboard and touch, with visible focus and status that does not rely on color alone.',
        'Let people stop work, review sources, and approve consequential actions. Accessible interfaces make choices understandable.',
      ],
    ] as const
  ).map(([slug, title, category, excerpt, first, second, third], idx) => {
    const [cover, imageAlt] = EXTRA_POST_COVERS[slug]
    const extraDates = [
      '2026-06-25',
      '2026-06-24',
      '2026-06-22',
      '2026-06-21',
      '2026-06-19',
      '2026-06-18',
      '2026-06-16',
      '2026-06-15',
      '2026-06-13',
      '2026-06-12',
      '2026-06-10',
      '2026-06-09',
      '2026-06-08',
      '2026-06-07',
      '2026-06-06',
      '2026-06-05',
    ]

    return {
      slug,
      title,
      category,
      excerpt,
      publishedAt: extraDates[idx % extraDates.length],
      readTime: '3 min read',
      image: unsplashImage(cover),
      imageAlt,
      sections: [
        {
          heading: 'Start with a clear boundary',
          marginNote: 'keep responsibilities crisp',
          paragraphs: [first],
        },
        {
          heading: 'Handle failure deliberately',
          marginNote: 'plan for timeouts & retries',
          paragraphs: [second],
        },
        {
          heading: 'Make the result understandable',
          marginNote: 'clarity beats raw output',
          paragraphs: [third],
        },
      ],
    }
  }),
]

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug)
}

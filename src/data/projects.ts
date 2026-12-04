/**
 * Project catalogue. Every project – including future ones – follows the
 * same shape so the UI can render it without code changes.
 *
 * Rules: do not invent URLs or achievements. Leave a field null/empty and
 * the UI will hide it or show an honest placeholder. Content mirrors the
 * resume (docs/Nithish's Resume.pdf); architectures describe what the
 * resume bullets say was built.
 */
export type ProjectStatus = "active" | "prototype" | "archived" | "planned";

export interface ArchitectureNode {
  id: string;
  label: string;
  kind: "service" | "agent" | "store" | "external" | "human" | "queue";
  note?: string;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ProjectMedia {
  screenshots: { src: string; alt: string }[];
  /** YouTube / mp4 URL. null = not yet recorded. */
  video: string | null;
}

export interface Project {
  id: string;
  index: string; // "01", "02"...
  name: string;
  codename?: string;
  year: string;
  tagline: string;
  description: string;
  status: ProjectStatus;
  accent: string; // hex – gives each project its own identity
  features: string[];
  technologies: string[];
  architecture: {
    summary: string;
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
  };
  links: {
    github: string | null;
    live: string | null;
  };
  media: ProjectMedia;
}

export const projects: Project[] = [
  {
    id: "tradedesk",
    index: "01",
    name: "TradeDesk",
    year: "2026",
    tagline: "A full-stack AI trading research platform for the ASX.",
    description:
      "TradeDesk combines multi-agent orchestration, RAG pipelines and live market data in one production-grade tool. Four LangGraph agents run in parallel – Bull, Bear, Fundamentals and Risk Assessor – and turn unstructured filings and market data into structured investment research.",
    status: "active",
    accent: "#ff2a3a",
    features: [
      "Four parallel LangGraph agents",
      "Bull / Bear debate",
      "Fundamentals analysis",
      "Risk assessment",
      "RAG over company filings",
      "Live ASX market data",
      "Structured research output",
      "FastAPI backend",
    ],
    technologies: ["Python", "LangGraph", "RAG", "FastAPI"],
    architecture: {
      summary:
        "A FastAPI service fans a research request out to four LangGraph agents that run concurrently. Each agent retrieves relevant filings through a RAG index and reads live market data, then a synthesis step merges their positions into a single structured research report.",
      nodes: [
        { id: "user", label: "Analyst", kind: "human" },
        { id: "api", label: "FastAPI", kind: "service", note: "orchestrator" },
        { id: "bull", label: "Bull agent", kind: "agent" },
        { id: "bear", label: "Bear agent", kind: "agent" },
        { id: "fund", label: "Fundamentals agent", kind: "agent" },
        { id: "risk", label: "Risk assessor", kind: "agent" },
        { id: "rag", label: "Filings index", kind: "store", note: "RAG" },
        { id: "market", label: "Live market data", kind: "external", note: "ASX" },
        { id: "report", label: "Research report", kind: "store", note: "structured" },
      ],
      edges: [
        { from: "user", to: "api" },
        { from: "api", to: "bull" },
        { from: "api", to: "bear" },
        { from: "api", to: "fund" },
        { from: "api", to: "risk" },
        { from: "bull", to: "rag" },
        { from: "bear", to: "rag" },
        { from: "fund", to: "rag" },
        { from: "fund", to: "market" },
        { from: "risk", to: "market" },
        { from: "bull", to: "report" },
        { from: "bear", to: "report" },
        { from: "fund", to: "report" },
        { from: "risk", to: "report" },
      ],
    },
    links: { github: "https://github.com/nithish2312ds/TradeDesk-AI", live: null },
    media: { screenshots: [], video: null },
  },
  {
    id: "aether-os",
    index: "02",
    name: "AetherOS",
    year: "2026",
    tagline: "An operating-system-inspired runtime for LLM agents.",
    description:
      "AetherOS treats agents as processes managed by a kernel. It provides the infrastructure layer for coordinating multiple autonomous agents: priority and round-robin scheduling, inter-process communication, token budgeting, agent lifecycle management, async LLM execution and Redis-backed state persistence.",
    status: "active",
    accent: "#ff6b76",
    features: [
      "Kernel-managed agent processes",
      "Priority scheduling",
      "Round-robin scheduling",
      "Inter-process communication",
      "Token budgeting",
      "Agent lifecycle management",
      "Async LLM execution",
      "Redis-backed state persistence",
    ],
    technologies: ["Python", "asyncio", "Redis", "LLM APIs"],
    architecture: {
      summary:
        "A kernel loop owns a process table of agents. Each tick it picks the next runnable agent by priority or round-robin, grants it a time slice and a token budget, and dispatches its LLM call asynchronously. Agents talk through IPC channels and all state is persisted in Redis so processes survive restarts.",
      nodes: [
        { id: "kernel", label: "Kernel scheduler", kind: "service", note: "priority / RR" },
        { id: "ptable", label: "Process table", kind: "store" },
        { id: "budget", label: "Token budgeter", kind: "service" },
        { id: "ipc", label: "IPC channels", kind: "queue" },
        { id: "agentA", label: "Agent process", kind: "agent" },
        { id: "agentB", label: "Agent process", kind: "agent" },
        { id: "llm", label: "LLM API", kind: "external", note: "async" },
        { id: "redis", label: "Redis", kind: "store", note: "state" },
      ],
      edges: [
        { from: "kernel", to: "ptable", label: "lifecycle" },
        { from: "kernel", to: "budget", label: "grant" },
        { from: "kernel", to: "agentA", label: "dispatch" },
        { from: "kernel", to: "agentB", label: "dispatch" },
        { from: "agentA", to: "ipc", label: "send" },
        { from: "ipc", to: "agentB", label: "deliver" },
        { from: "agentA", to: "llm", label: "await" },
        { from: "agentB", to: "llm", label: "await" },
        { from: "ptable", to: "redis", label: "persist" },
      ],
    },
    links: { github: "https://github.com/nithish2312ds/AetherOS", live: null },
    media: { screenshots: [], video: null },
  },
  {
    id: "multi-agent-support",
    index: "03",
    name: "Multi-Agent Customer Support",
    year: "2026",
    tagline: "A supervisor that routes support requests to specialist agents.",
    description:
      "A multi-agent customer support system with a supervisor architecture that dynamically routes requests to specialised Billing, Technical Support and Escalation agents. RAG-based retrieval, persistent SQLite conversation memory and human-in-the-loop approval for sensitive operations keep answers grounded and reduce hallucinations.",
    status: "active",
    accent: "#ff9a3c",
    features: [
      "Supervisor routing",
      "Billing agent",
      "Technical support agent",
      "Escalation agent",
      "RAG-based retrieval",
      "Persistent SQLite memory",
      "Human-in-the-loop approval",
      "Qwen 2.5 reasoning",
    ],
    technologies: ["Python", "LangGraph", "RAG", "Qwen 2.5", "SQLite"],
    architecture: {
      summary:
        "A supervisor node classifies each request and hands it to a specialist agent. Agents retrieve context from the knowledge index, read and write conversation memory in SQLite, and pause the graph for a human decision before any sensitive operation.",
      nodes: [
        { id: "user", label: "Customer", kind: "human" },
        { id: "supervisor", label: "Supervisor", kind: "service", note: "dynamic routing" },
        { id: "billing", label: "Billing agent", kind: "agent" },
        { id: "tech", label: "Technical agent", kind: "agent" },
        { id: "escalation", label: "Escalation agent", kind: "agent" },
        { id: "rag", label: "Knowledge index", kind: "store", note: "RAG" },
        { id: "memory", label: "Conversation memory", kind: "store", note: "SQLite" },
        { id: "human", label: "Human approver", kind: "human", note: "HITL" },
        { id: "llm", label: "Qwen 2.5", kind: "external" },
      ],
      edges: [
        { from: "user", to: "supervisor" },
        { from: "supervisor", to: "billing" },
        { from: "supervisor", to: "tech" },
        { from: "supervisor", to: "escalation" },
        { from: "billing", to: "rag" },
        { from: "tech", to: "rag" },
        { from: "billing", to: "memory" },
        { from: "tech", to: "memory" },
        { from: "escalation", to: "human", label: "approve" },
        { from: "billing", to: "llm" },
        { from: "tech", to: "llm" },
        { from: "escalation", to: "llm" },
      ],
    },
    links: { github: "https://github.com/nithish2312ds/Multi-Agentic-Customer-Support-Automation", live: null },
    media: { screenshots: [], video: null },
  },
  {
    id: "political-ads-pipeline",
    index: "04",
    name: "Political Ad Targeting Pipeline",
    year: "2026",
    tagline: "A distributed big-data pipeline over 39.5 million political ads.",
    description:
      "Processed 39.5M raw JSON ad records into 11.85M deduplicated ads from 429K advertisers with Apache Spark on an HDFS cluster, engineering features from deeply nested demographic, regional and spend structures. A distributed Spark ML Random Forest trained on 3.7M rows predicts demographic ad-targeting share, and custom attention-ratio metrics that join ad spend with voter-enrolment data isolate targeting breadth as the dominant driver at 80% importance.",
    status: "archived",
    accent: "#c81e2e",
    features: [
      "39.5M → 11.85M deduplicated ads",
      "429K advertisers",
      "Nested JSON feature engineering",
      "HDFS cluster storage",
      "Distributed Random Forest on 3.7M rows",
      "Attention-ratio metrics",
      "Voter-enrolment joins",
      "Feature importance analysis",
    ],
    technologies: ["PySpark", "Spark ML", "HDFS", "Random Forest"],
    architecture: {
      summary:
        "Raw ad JSON lands on HDFS. A PySpark job flattens the nested demographic, regional and spend structures, deduplicates ads and writes feature tables. Spark ML trains a distributed Random Forest, and a metrics stage joins ad spend with voter-enrolment data to compute attention ratios and feature importances.",
      nodes: [
        { id: "raw", label: "Raw ad JSON", kind: "external", note: "39.5M records" },
        { id: "hdfs", label: "HDFS", kind: "store", note: "cluster" },
        { id: "etl", label: "PySpark ETL", kind: "service", note: "dedupe + features" },
        { id: "features", label: "Feature tables", kind: "store", note: "11.85M ads" },
        { id: "rf", label: "Spark ML Random Forest", kind: "service", note: "3.7M rows" },
        { id: "voters", label: "Voter enrolment", kind: "external" },
        { id: "metrics", label: "Attention-ratio metrics", kind: "service" },
        { id: "insight", label: "Findings", kind: "store", note: "80% importance" },
      ],
      edges: [
        { from: "raw", to: "hdfs", label: "ingest" },
        { from: "hdfs", to: "etl" },
        { from: "etl", to: "features" },
        { from: "features", to: "rf", label: "train" },
        { from: "features", to: "metrics" },
        { from: "voters", to: "metrics", label: "join" },
        { from: "rf", to: "insight" },
        { from: "metrics", to: "insight" },
      ],
    },
    links: { github: "https://github.com/nithish2312ds/Political-Ad-Targeting-Analysis", live: null },
    media: { screenshots: [], video: null },
  },
  {
    id: "odi-milestone-bias",
    index: "05",
    name: "Milestone-Bias Detection in ODI Cricket",
    year: "2026",
    tagline: "Do batters change how they play near a fifty or a hundred?",
    description:
      "An end-to-end pipeline that scrapes ball-by-ball ODI data for India and Australia from ESPNcricinfo, cleans and feature-engineers it in pandas, then quantifies milestone-driven batting behaviour with Regression Discontinuity Design, Hidden Markov Models, PELT changepoint detection and Kaplan-Meier / Cox survival analysis. Results surface in an R Shiny dashboard.",
    status: "archived",
    accent: "#f2f4f7",
    features: [
      "Ball-by-ball scraping",
      "pandas cleaning + features",
      "Regression Discontinuity Design",
      "Hidden Markov Models",
      "PELT changepoint detection",
      "Kaplan-Meier survival curves",
      "Cox proportional hazards",
      "R Shiny dashboard",
    ],
    technologies: ["Python", "R", "RDD", "HMM", "R Shiny", "BeautifulSoup", "Selenium"],
    architecture: {
      summary:
        "Selenium and BeautifulSoup scrape ball-by-ball commentary into raw tables. pandas cleans and engineers per-innings features, which feed four statistical models in R. Their outputs are published through an R Shiny dashboard.",
      nodes: [
        { id: "espn", label: "ESPNcricinfo", kind: "external", note: "ball-by-ball" },
        { id: "scraper", label: "Scraper", kind: "service", note: "Selenium + BS4" },
        { id: "raw", label: "Raw innings data", kind: "store" },
        { id: "pandas", label: "pandas pipeline", kind: "service", note: "clean + features" },
        { id: "rdd", label: "RDD", kind: "service" },
        { id: "hmm", label: "HMM", kind: "service" },
        { id: "pelt", label: "PELT changepoints", kind: "service" },
        { id: "surv", label: "KM / Cox survival", kind: "service" },
        { id: "shiny", label: "R Shiny dashboard", kind: "human" },
      ],
      edges: [
        { from: "espn", to: "scraper" },
        { from: "scraper", to: "raw" },
        { from: "raw", to: "pandas" },
        { from: "pandas", to: "rdd" },
        { from: "pandas", to: "hmm" },
        { from: "pandas", to: "pelt" },
        { from: "pandas", to: "surv" },
        { from: "rdd", to: "shiny" },
        { from: "hmm", to: "shiny" },
        { from: "pelt", to: "shiny" },
        { from: "surv", to: "shiny" },
      ],
    },
    links: { github: null, live: null },
    media: { screenshots: [], video: null },
  },
  // ---------------------------------------------------------------------
  // To add a project, duplicate one of the entries above and fill it in.
  // ---------------------------------------------------------------------
];

export const getProject = (id: string) => projects.find((p) => p.id === id);

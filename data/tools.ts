export type ToolRuntime = "browser" | "cloud";

export type ToolStatus = "live" | "building" | "planned";

export interface ToolEntry {
  slug: string;
  name: string;
  tagline: string;
  runtime: ToolRuntime;
  category: string;
  techStack: string[];
  cloud?: string;
  status: ToolStatus;
  href: string;
  featured?: boolean;
}

/**
 * Extensible tool registry for cltdatabro.
 * Add a new object here to surface a tool on the Home Page and /tools catalog.
 */
export const TOOLS: ToolEntry[] = [
  {
    slug: "schema-sniffer",
    name: "Schema Sniffer",
    tagline:
      "Drop a messy JSON or CSV file and get clean SQL DDL + type stats in milliseconds.",
    runtime: "browser",
    category: "Data Inspection",
    techStack: ["TypeScript", "Web Workers", "Tailwind v4"],
    status: "building",
    href: "/tools#schema-sniffer",
    featured: true,
  },
  {
    slug: "parquet-peek",
    name: "Parquet Peek",
    tagline:
      "Inspect row groups, column encodings, and sample rows right inside your browser tab.",
    runtime: "browser",
    category: "File Formats",
    techStack: ["DuckDB-Wasm", "React 19", "Browser File API"],
    status: "planned",
    href: "/tools#parquet-peek",
    featured: true,
  },
  {
    slug: "cron-humanizer",
    name: "Cron & UTC Buddy",
    tagline:
      "Translate cryptic Airflow/EventBridge cron schedules into human timezones without Googling.",
    runtime: "browser",
    category: "Scheduling",
    techStack: ["TypeScript", "Intl API", "Motion"],
    status: "planned",
    href: "/tools#cron-humanizer",
  },
  {
    slug: "query-cost-estimator",
    name: "Query Cost Estimator",
    tagline:
      "Benchmark partition pruning and scan costs before a rogue SELECT * torches your bill.",
    runtime: "cloud",
    category: "FinOps & Tuning",
    techStack: ["Python", "FastAPI", "Next.js"],
    cloud: "AWS Lambda + API Gateway",
    status: "planned",
    href: "/tools#query-cost-estimator",
    featured: true,
  },
  {
    slug: "synthetic-event-stream",
    name: "Mock Event Streamer",
    tagline:
      "Generate realistic e-commerce clickstream payloads into S3 or webhook endpoints on demand.",
    runtime: "cloud",
    category: "Testing & Sandboxes",
    techStack: ["Rust", "DuckDB", "Serverless"],
    cloud: "AWS ECS / S3",
    status: "planned",
    href: "/tools#synthetic-event-stream",
    featured: true,
  },
];

export const BROWSER_TOOLS = TOOLS.filter((tool) => tool.runtime === "browser");
export const CLOUD_TOOLS = TOOLS.filter((tool) => tool.runtime === "cloud");

export type LearningPlatform = "DataCamp" | "O'Reilly" | "Book" | "Docs & Labs";

export type LearningStatus = "in-progress" | "completed";

export interface LearningEntry {
  id: string;
  title: string;
  platform: LearningPlatform;
  status: LearningStatus;
  date: string;
  topics: string[];
  note: string;
}

/**
 * Continuous learning registry for DataCamp, O'Reilly, books, and hands-on labs.
 * Append new entries as you complete tracks or read chapters.
 */
export const LEARNING_ITEMS: LearningEntry[] = [
  {
    id: "oreilly-ddia-revisit",
    title: "Designing Data-Intensive Applications (2nd Ed. Early Release)",
    platform: "O'Reilly",
    status: "in-progress",
    date: "Ongoing",
    topics: ["Distributed Systems", "Storage Engines", "Streaming"],
    note: "Re-reading replication & stream-processing internals with fresh lakehouse context.",
  },
  {
    id: "datacamp-dbt-track",
    title: "Data Modeling & Testing with dbt",
    platform: "DataCamp",
    status: "completed",
    date: "Sample · 2025",
    topics: ["dbt", "SQL", "Data Quality"],
    note: "Hands-on incremental models, snapshots, and schema contracts.",
  },
  {
    id: "datacamp-pyspark-opt",
    title: "Writing Efficient PySpark & Polars Pipelines",
    platform: "DataCamp",
    status: "completed",
    date: "Sample · 2025",
    topics: ["PySpark", "Polars", "Performance"],
    note: "Comparing lazy execution plans, predicate pushdown, and memory footprint.",
  },
  {
    id: "labs-duckdb-wasm",
    title: "Zero-Backend Analytics with DuckDB-Wasm",
    platform: "Docs & Labs",
    status: "in-progress",
    date: "Ongoing",
    topics: ["DuckDB-Wasm", "Parquet", "Browser-Only"],
    note: "Powering browser-only data tools without spinning up a single server.",
  },
];

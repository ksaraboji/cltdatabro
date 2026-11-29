export type CertStatus = "active" | "renewing" | "in-progress";

export interface CertificationEntry {
  id: string;
  title: string;
  issuer: string;
  earnedDate: string;
  year: string;
  status: CertStatus;
  focus: string;
  credentialUrl?: string;
}

/**
 * Chronological certification registry (newest first).
 * Replace or append entries as you earn or renew credentials.
 */
export const CERTIFICATIONS: CertificationEntry[] = [
  {
    id: "aws-dea-sample",
    title: "AWS Certified Data Engineer – Associate",
    issuer: "AWS",
    earnedDate: "Sample · 2025",
    year: "2025",
    status: "active",
    focus: "Ingestion, Glue/EMR, Lake Formation, Redshift, Data Quality",
    credentialUrl: "https://www.credly.com/",
  },
  {
    id: "databricks-de-sample",
    title: "Databricks Certified Data Engineer Associate",
    issuer: "Databricks",
    earnedDate: "Sample · 2024",
    year: "2024",
    status: "active",
    focus: "Delta Lake, Spark Structured Streaming, Unity Catalog",
    credentialUrl: "https://credentials.databricks.com/",
  },
  {
    id: "aws-saa-sample",
    title: "AWS Certified Solutions Architect – Associate",
    issuer: "AWS",
    earnedDate: "Sample · 2023",
    year: "2023",
    status: "active",
    focus: "VPC networking, IAM least privilege, S3 & CloudFront",
    credentialUrl: "https://www.credly.com/",
  },
];

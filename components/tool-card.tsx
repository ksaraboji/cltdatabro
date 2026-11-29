"use client";

import { ArrowUpRight, Cloud, Laptop, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ToolEntry, ToolRuntime } from "@/data/tools";
import { cn } from "@/lib/utils";

const RUNTIME_META: Record<
  ToolRuntime,
  {
    badgeLabel: string;
    bannerTitle: string;
    bannerCopy: string;
    borderClass: string;
    bannerClass: string;
  }
> = {
  browser: {
    badgeLabel: "100% Browser-Only",
    bannerTitle: "100% Browser-Only · Nothing Leaves Your Machine",
    bannerCopy:
      "Runs locally in your tab via Web APIs & Wasm. Drop sensitive files without sweating.",
    borderClass: "border-browser/35",
    bannerClass: "border-browser/35 bg-browser/10 text-foreground",
  },
  cloud: {
    badgeLabel: "Cloud-Backed",
    bannerTitle: "Cloud-Backed · Real Compute Under the Hood",
    bannerCopy:
      "Powered by cloud APIs and containers for benchmarks, streams, and jobs too big for a tab.",
    borderClass: "border-cloud/35",
    bannerClass: "border-cloud/35 bg-cloud/10 text-foreground",
  },
};

const STATUS_LABEL: Record<ToolEntry["status"], string> = {
  live: "Live",
  building: "In Progress",
  planned: "Queued",
};

export function RuntimeBanner({ runtime }: { runtime: ToolRuntime }) {
  const meta = RUNTIME_META[runtime];
  const Icon = runtime === "browser" ? ShieldCheck : Cloud;

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between",
        meta.bannerClass,
      )}
    >
      <div className="flex items-start gap-3 sm:items-center">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl border",
            runtime === "browser"
              ? "border-browser/40 bg-browser/15 text-browser"
              : "border-cloud/40 bg-cloud/15 text-cloud",
          )}
        >
          <Icon className="size-4.5" />
        </span>
        <div>
          <p className="text-sm font-semibold tracking-tight">
            {meta.bannerTitle}
          </p>
          <p className="text-muted-foreground text-xs sm:text-sm">
            {meta.bannerCopy}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ToolCard({ tool }: { tool: ToolEntry }) {
  const isBrowser = tool.runtime === "browser";
  const RuntimeIcon = isBrowser ? Laptop : Cloud;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      whileHover={{ y: -3 }}
      className="h-full"
    >
      <Card
        className={cn(
          "hover:border-primary/50 flex h-full flex-col justify-between border",
          RUNTIME_META[tool.runtime].borderClass,
        )}
      >
        <div>
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant={isBrowser ? "browser" : "cloud"}
                title={
                  isBrowser
                    ? "Runs 100% locally in your browser"
                    : "Powered by cloud/serverless compute"
                }
              >
                <RuntimeIcon className="size-3" />
                {RUNTIME_META[tool.runtime].badgeLabel}
              </Badge>
              <span
                title={`Tool status: ${STATUS_LABEL[tool.status]}`}
                className="text-muted-foreground font-mono text-[11px]"
              >
                {STATUS_LABEL[tool.status]}
              </span>
            </div>

            <div className="flex items-start justify-between gap-2">
              <CardTitle>{tool.name}</CardTitle>
              <Link
                href={tool.href}
                aria-label={`Open ${tool.name}`}
                title={`Open ${tool.name}`}
                className="text-muted-foreground hover:bg-accent hover:text-foreground rounded-lg p-1 transition-colors"
              >
                <ArrowUpRight className="size-4" />
              </Link>
            </div>

            <CardDescription>{tool.tagline}</CardDescription>
          </CardHeader>
        </div>

        <CardContent className="pt-0 pb-3">
          <p className="text-muted-foreground/80 font-mono text-[11px] tracking-wider uppercase">
            {tool.category}
          </p>
        </CardContent>

        <CardFooter>
          {tool.techStack.map((tech) => (
            <Badge
              key={tech}
              variant="secondary"
              className="font-mono text-[11px]"
            >
              {tech}
            </Badge>
          ))}
          {tool.cloud && (
            <Badge variant="outline" className="font-mono text-[11px]">
              <Cloud className="text-cloud size-3" />
              {tool.cloud}
            </Badge>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}

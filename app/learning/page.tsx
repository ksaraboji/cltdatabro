"use client";

import { BookOpen, CheckCircle2, Flame } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LEARNING_ITEMS, type LearningPlatform } from "@/data/learning";

const PLATFORM_FILTERS: ("All" | LearningPlatform)[] = [
  "All",
  "DataCamp",
  "O'Reilly",
  "Book",
  "Docs & Labs",
];

export default function LearningPage() {
  const [platform, setPlatform] = useState<"All" | LearningPlatform>("All");

  const filtered =
    platform === "All"
      ? LEARNING_ITEMS
      : LEARNING_ITEMS.filter((item) => item.platform === platform);

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8 space-y-2">
        <p className="text-primary font-mono text-xs tracking-widest uppercase">
          Rabbit Holes
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Late-Night Reading &amp; Labs
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          DataCamp tracks, O&apos;Reilly chapters, and weekend deep dives
          I&apos;m working through—logged in{" "}
          <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
            data/learning.ts
          </code>
          .
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {PLATFORM_FILTERS.map((item) => (
          <Button
            key={item}
            type="button"
            size="sm"
            variant={platform === item ? "default" : "outline"}
            onClick={() => setPlatform(item)}
          >
            {item}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((entry) => (
          <Card key={entry.id} className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="secondary" className="font-mono">
                  <BookOpen className="size-3" />
                  {entry.platform}
                </Badge>
                <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-xs">
                  {entry.status === "in-progress" ? (
                    <Flame className="size-3.5 text-amber-400" />
                  ) : (
                    <CheckCircle2 className="text-browser size-3.5" />
                  )}
                  {entry.date}
                </span>
              </div>
              <CardTitle className="pt-1">{entry.title}</CardTitle>
              <CardDescription>{entry.note}</CardDescription>
            </CardHeader>

            <CardContent className="pt-0" />

            <CardFooter>
              {entry.topics.map((topic) => (
                <Badge
                  key={topic}
                  variant="outline"
                  className="font-mono text-[11px]"
                >
                  {topic}
                </Badge>
              ))}
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}

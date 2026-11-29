"use client";

import { ArrowRight, Award, BookOpen, Flame } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CERTIFICATIONS } from "@/data/certifications";
import { LEARNING_ITEMS } from "@/data/learning";

export function CredsLearningTeaser() {
  const uniqueIssuers = Array.from(
    new Set(CERTIFICATIONS.map((cert) => cert.issuer)),
  );
  const activeLearning = LEARNING_ITEMS.filter(
    (item) => item.status === "in-progress",
  );
  const platforms = Array.from(
    new Set(LEARNING_ITEMS.map((item) => item.platform)),
  );

  return (
    <section
      id="certs-learning"
      className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24"
    >
      <div className="mb-6 space-y-2">
        <p className="text-primary font-mono text-xs tracking-widest uppercase">
          Receipts &amp; Rabbit Holes
        </p>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Paperwork &amp; Late-Night Reading
        </h2>
        <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
          I keep the home page focused on things you can actually use. If you
          want the formal receipts or what&apos;s open in my browser tabs right
          now, they live here.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ y: -3 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className="h-full"
        >
          <Card className="border-border/80 hover:border-primary/40 flex h-full flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="default" className="font-mono">
                  <Award className="size-3.5" />
                  {CERTIFICATIONS.length} Sample Certs
                </Badge>
                <span className="text-muted-foreground font-mono text-xs">
                  Timeline View
                </span>
              </div>
              <CardTitle className="pt-2">
                Cloud &amp; Data Certifications
              </CardTitle>
              <CardDescription>
                Verified AWS, Databricks, and architecture certs—tracked
                chronologically with focus areas and direct credential links.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {uniqueIssuers.map((issuer) => (
                  <Badge key={issuer} variant="secondary" className="font-mono">
                    {issuer}
                  </Badge>
                ))}
              </div>
              <Button variant="outline" asChild className="w-fit">
                <Link
                  href="/certifications"
                  title="Open full certifications timeline"
                >
                  Open Cert Timeline
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ y: -3 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className="h-full"
        >
          <Card className="border-border/80 hover:border-primary/40 flex h-full flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="default" className="font-mono">
                  <Flame className="size-3.5 text-amber-400" />
                  {activeLearning.length} Active Now
                </Badge>
                <span className="text-muted-foreground font-mono text-xs">
                  {LEARNING_ITEMS.length} Logged
                </span>
              </div>
              <CardTitle className="pt-2">
                What I&apos;m Learning Lately
              </CardTitle>
              <CardDescription>
                DataCamp tracks, O&apos;Reilly chapters, and weekend Wasm
                experiments—logged as I go and filterable by platform.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {platforms.map((platform) => (
                  <Badge
                    key={platform}
                    variant="secondary"
                    className="font-mono"
                  >
                    <BookOpen className="size-3" />
                    {platform}
                  </Badge>
                ))}
              </div>
              <Button variant="outline" asChild className="w-fit">
                <Link
                  href="/learning"
                  title="Browse DataCamp, O'Reilly & reading log"
                >
                  Browse Learning Log
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

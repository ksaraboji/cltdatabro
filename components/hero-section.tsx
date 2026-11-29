"use client";

import {
  ArrowRight,
  Award,
  Bot,
  Cloud,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { SocialLinks } from "@/components/social-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="border-border/60 bg-dot-grid relative overflow-hidden border-b">
      <div className="from-primary/10 to-background pointer-events-none absolute inset-0 bg-gradient-to-b via-transparent" />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="max-w-3xl space-y-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="px-3 py-1 font-mono text-xs">
              <Terminal className="size-3.5" />
              Data Engineer by Day · AI Tinkerer by Night
            </Badge>
          </div>

          <h1 className="text-3xl leading-[1.12] font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Hi, I&apos;m the guy who{" "}
            <span className="from-primary via-browser to-cloud bg-gradient-to-r bg-clip-text text-transparent">
              breaks pipelines
            </span>
            ... then fixes them.
          </h1>

          <p className="text-muted-foreground max-w-2xl text-base leading-relaxed sm:text-lg">
            Professionally, I engineer robust data infrastructure that powers
            decisions. Unofficially? I&apos;m obsessed with teaching AI to do
            cool stuff (and occasionally arguing with LLMs). This corner of the
            web is where I ship fast, privacy-first utilities, wire up
            serverless cloud experiments, and document every rabbit hole I fall
            into along the way.
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
            <Button size="lg" asChild>
              <a href="#tools" title="Jump to The Toolbox">
                <Zap className="size-4" />
                Play with Tools
                <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href="#certs-learning" title="Jump to Receipts & Rabbit Holes">
                <Award className="text-primary size-4" />
                Receipts &amp; Rabbit Holes
              </a>
            </Button>

            <div className="pt-1 sm:ml-2 sm:pt-0">
              <SocialLinks />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 350, damping: 24 }}
              className="border-border/70 bg-card/75 flex items-center gap-3 rounded-2xl border px-4 py-3 backdrop-blur-sm"
            >
              <Bot className="text-primary size-4.5 shrink-0" />
              <div className="text-xs sm:text-sm">
                <p className="font-semibold">AI Skills, Zero Vibe Coding</p>
                <p className="text-muted-foreground">
                  Spec-driven agents, strict checks, no guesswork
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 350, damping: 24 }}
              className="border-border/70 bg-card/75 flex items-center gap-3 rounded-2xl border px-4 py-3 backdrop-blur-sm"
            >
              <ShieldCheck className="text-browser size-4.5 shrink-0" />
              <div className="text-xs sm:text-sm">
                <p className="font-semibold">Privacy-First by Default</p>
                <p className="text-muted-foreground">
                  Local in your tab—loudly flagged when a server runs
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 350, damping: 24 }}
              className="border-border/70 bg-card/75 flex items-center gap-3 rounded-2xl border px-4 py-3 backdrop-blur-sm"
            >
              <Cloud className="text-cloud size-4.5 shrink-0" />
              <div className="text-xs sm:text-sm">
                <p className="font-semibold">Serverless Multi-Cloud</p>
                <p className="text-muted-foreground">
                  AWS, GCP &amp; Azure backends when muscle is needed
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

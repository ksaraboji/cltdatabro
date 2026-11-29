"use client";

import { ArrowRight, Cloud, Laptop, Layers } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { RuntimeBanner, ToolCard } from "@/components/tool-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BROWSER_TOOLS, CLOUD_TOOLS, TOOLS } from "@/data/tools";

type ToolsFilter = "all" | "browser" | "cloud";

const TAB_ITEMS: {
  value: ToolsFilter;
  label: string;
  count: number;
  icon: typeof Layers;
}[] = [
  { value: "all", label: "All Tools", count: TOOLS.length, icon: Layers },
  {
    value: "browser",
    label: "Browser-Only",
    count: BROWSER_TOOLS.length,
    icon: Laptop,
  },
  {
    value: "cloud",
    label: "Cloud-Backed",
    count: CLOUD_TOOLS.length,
    icon: Cloud,
  },
];

export function ToolsShowcase() {
  const [activeTab, setActiveTab] = useState<ToolsFilter>("all");

  return (
    <section
      id="tools"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18"
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            The Toolbox
          </p>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Stuff I Built Instead of Doing It Manually
          </h2>
          <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
            Quick utilities that run straight in your browser when they can, and
            lean on cloud APIs when the job actually needs it. No mystery
            meat—every card shows its stack.
          </p>
        </div>

        <Button variant="outline" asChild className="w-fit">
          <Link href="/tools">
            Full Catalog
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as ToolsFilter)}
      >
        <TabsList className="w-fit">
          {TAB_ITEMS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.value;

            return (
              <TabsTrigger key={tab.value} value={tab.value}>
                {isActive && (
                  <motion.span
                    layoutId="tools-tab-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="bg-card absolute inset-0 rounded-xl shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon className="size-3.5" />
                  <span>{tab.label}</span>
                  <span className="bg-muted text-muted-foreground rounded-full px-1.5 py-0.5 font-mono text-[10px]">
                    {tab.count}
                  </span>
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="all" className="space-y-8">
          <div className="space-y-4">
            <RuntimeBanner runtime="browser" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {BROWSER_TOOLS.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <RuntimeBanner runtime="cloud" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {CLOUD_TOOLS.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="browser" className="space-y-4">
          <RuntimeBanner runtime="browser" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {BROWSER_TOOLS.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="cloud" className="space-y-4">
          <RuntimeBanner runtime="cloud" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CLOUD_TOOLS.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}

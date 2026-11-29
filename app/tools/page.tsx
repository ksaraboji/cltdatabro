import type { Metadata } from "next";
import { ToolsShowcase } from "@/components/tools-showcase";

export const metadata: Metadata = {
  title: "Tools | cltdatabro",
  description:
    "Segregated catalog of 100% browser-only and cloud-backed data engineering tools.",
};

export default function ToolsPage() {
  return (
    <div className="pt-4">
      <ToolsShowcase />
    </div>
  );
}

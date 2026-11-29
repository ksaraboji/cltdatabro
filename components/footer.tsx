import { Coffee } from "lucide-react";
import Link from "next/link";
import { SocialLinks } from "@/components/social-icons";

export function Footer() {
  return (
    <footer className="border-border/70 bg-background/60 border-t">
      <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <Coffee className="size-4 shrink-0 text-amber-400" />
          <span>&copy; 2026 cltdatabro. Powered by coffee &amp; commits.</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/tools"
            className="hover:text-foreground transition-colors"
          >
            Tools
          </Link>
          <Link
            href="/certifications"
            className="hover:text-foreground transition-colors"
          >
            Certifications
          </Link>
          <Link
            href="/learning"
            className="hover:text-foreground transition-colors"
          >
            Learning
          </Link>

          <span className="text-border hidden sm:inline">|</span>

          <SocialLinks compact />
        </div>
      </div>
    </footer>
  );
}

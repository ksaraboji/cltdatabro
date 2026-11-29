import { Award, Calendar, CheckCircle2, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Certifications | cltdatabro",
  description:
    "Chronological timeline of technical data engineering and cloud certifications.",
};

export default function CertificationsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-10 space-y-2">
        <p className="text-primary font-mono text-xs tracking-widest uppercase">
          The Receipts
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Cloud &amp; Data Certifications
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Proof I occasionally sit through proctored exams. Sample entries live
          in{" "}
          <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
            data/certifications.ts
          </code>
          —swap in your verified links anytime.
        </p>
      </div>

      <div className="border-border/80 relative space-y-6 border-l pl-6 sm:pl-8">
        {CERTIFICATIONS.map((cert) => (
          <div key={cert.id} className="relative">
            <span className="border-primary bg-background absolute top-6 -left-[31px] flex size-3.5 items-center justify-center rounded-full border-2 sm:-left-[39px]" />

            <Card>
              <CardHeader className="gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="default" className="font-mono">
                    <Award className="size-3" />
                    {cert.issuer}
                  </Badge>
                  <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-xs">
                    <Calendar className="size-3.5" />
                    {cert.earnedDate}
                  </span>
                </div>
                <CardTitle>{cert.title}</CardTitle>
                <CardDescription>{cert.focus}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-0">
                <span className="text-browser-foreground inline-flex items-center gap-1.5 font-mono text-xs">
                  <CheckCircle2 className="text-browser size-3.5" />
                  Status: {cert.status}
                </span>

                {cert.credentialUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Credential
                      <ExternalLink className="size-3.5" />
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </section>
  );
}

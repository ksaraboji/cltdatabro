import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ref, ...props }: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      data-slot="card"
      className={cn(
        "border-border/80 bg-card/85 text-card-foreground rounded-2xl border shadow-sm backdrop-blur-sm transition-colors",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ref,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5 p-5", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ref, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      ref={ref}
      data-slot="card-title"
      className={cn(
        "text-lg leading-snug font-semibold tracking-tight",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ref,
  ...props
}: ComponentProps<"p">) {
  return (
    <p
      ref={ref}
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm leading-relaxed", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ref,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      data-slot="card-content"
      className={cn("px-5 pb-5", className)}
      {...props}
    />
  );
}

export function CardFooter({
  className,
  ref,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn(
        "border-border/60 flex flex-wrap items-center gap-2 border-t px-5 py-3.5",
        className,
      )}
      {...props}
    />
  );
}

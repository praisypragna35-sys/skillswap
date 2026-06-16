import * as React from "react"
import { cn } from "@/lib/utils"

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "primary" | "success" | "warning" | "destructive" | "outline"
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
        variant === "default" && "bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]",
        variant === "primary" && "bg-[hsl(var(--primary))]/20 text-[hsl(var(--primary))] dark:bg-[hsl(var(--primary))]/30 dark:text-[hsl(var(--primary))]",
        variant === "success" && "bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]",
        variant === "warning" && "bg-[hsl(39,70%,75%)] text-[hsl(30,50%,20%)] dark:bg-[hsl(39,40%,30%)] dark:text-[hsl(39,70%,80%)]",
        variant === "destructive" && "bg-[hsl(var(--destructive))]/20 text-[hsl(var(--destructive))] dark:bg-[hsl(var(--destructive))]/30",
        variant === "outline" && "border border-[hsl(var(--border))]",
        className
      )}
      {...props}
    />
  )
}

"use client";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "surface" | "raised" | "inset";
}

const variantStyles: Record<string, string> = {
  surface: "bg-surface border-border-default",
  raised: "bg-raised border-border-hover",
  inset: "bg-inset border-border-default shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)]",
};

export default function Card({
  children,
  className = "",
  variant = "surface",
}: CardProps) {
  return (
    <div className={`rounded-lg border p-4 ${variantStyles[variant]} ${className}`}>
      {children}
    </div>
  );
}

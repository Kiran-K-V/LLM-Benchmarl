"use client";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "run" | "destructive" | "ghost";
  size?: "sm" | "md" | "lg";
}

const variantStyles: Record<string, string> = {
  primary:
    "text-white bg-[#1e1e1e] border border-border-hover hover:bg-raised active:scale-[0.98]",
  run:
    "text-white bg-[#1e1e1e] border border-border-hover border-l-2 border-l-accent-green hover:bg-raised active:scale-[0.98]",
  destructive:
    "text-white bg-[#1e1e1e] border border-border-hover border-l-2 border-l-accent-red hover:bg-raised active:scale-[0.98]",
  ghost:
    "text-text-secondary hover:text-text-primary hover:bg-surface",
};

const sizeStyles: Record<string, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded font-medium transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

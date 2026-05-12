"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  GitCompare,
  History,
  ChevronLeft,
  ChevronRight,
  Gauge,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Evaluate", icon: Gauge },
  { href: "/compare", label: "Compare", icon: GitCompare },
  { href: "/history", label: "History", icon: History },
];

export default function Sidebar() {
  const [expanded, setExpanded] = useState(true);
  const pathname = usePathname();

  return (
    <aside
      className={`flex flex-col h-screen bg-surface border-r border-border-default transition-all duration-300 ease-out ${
        expanded ? "w-[200px]" : "w-[56px]"
      }`}
    >
      <div className="flex items-center gap-2.5 px-3.5 py-4 border-b border-border-default">
        <div className="w-7 h-7 rounded-md bg-accent-green/10 flex items-center justify-center">
          <BarChart3 className="w-4 h-4 text-accent-green" />
        </div>
        {expanded && (
          <span className="text-sm font-semibold text-text-primary truncate">
            LLM Benchmark
          </span>
        )}
      </div>

      <nav className="flex-1 py-3 px-1.5 space-y-0.5">
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 relative group ${
                active
                  ? "text-text-primary bg-raised shadow-sm"
                  : "text-text-secondary hover:text-text-primary hover:bg-raised/50"
              }`}
            >
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-accent-green rounded-r" />
              )}
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  active ? "" : "group-hover:scale-110"
                }`}
              />
              {expanded && (
                <span className="text-sm truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-center py-3 border-t border-border-default text-text-muted hover:text-text-secondary transition-all duration-200 hover:bg-raised/30"
      >
        {expanded ? (
          <ChevronLeft className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
      </button>
    </aside>
  );
}

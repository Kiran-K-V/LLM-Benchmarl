"use client";

import { useState, useEffect } from "react";

interface ElapsedTimerProps {
  startTime: number;
  running?: boolean;
}

export default function ElapsedTimer({ startTime, running = true }: ElapsedTimerProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setElapsed(Date.now() - startTime);
    }, 100);
    return () => clearInterval(interval);
  }, [startTime, running]);

  const seconds = Math.floor(elapsed / 1000);
  const ms = elapsed % 1000;

  return (
    <span className="font-mono text-sm text-text-secondary tabular-nums">
      {seconds}.{String(ms).padStart(3, "0").slice(0, 1)}s
    </span>
  );
}

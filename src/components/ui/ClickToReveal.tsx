"use client";

import React, { useState } from "react";

export function ClickToReveal({ children }: { children: React.ReactNode }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <span
      onMouseDown={() => setRevealed(true)}
      onMouseUp={() => setRevealed(false)}
      onMouseLeave={() => setRevealed(false)}
      onTouchStart={() => setRevealed(true)}
      onTouchEnd={() => setRevealed(false)}
      style={{
        filter: revealed ? "none" : "blur(5px)",
        transition: "filter 0.2s ease-in-out",
        cursor: "pointer",
        userSelect: revealed ? "auto" : "none",
      }}
      title="Click and hold to reveal"
    >
      {children}
    </span>
  );
}

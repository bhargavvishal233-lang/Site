"use client";

import { useSession } from "next-auth/react";
import React from "react";

export function Watermark() {
  const { data: session } = useSession();
  
  if (!session?.user) return null;

  const identifier = session.user.email || session.user.id || "Secure Session";

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 9999,
        display: "flex",
        flexWrap: "wrap",
        overflow: "hidden",
        opacity: 0.03, // Faint watermark
      }}
    >
      {Array.from({ length: 150 }).map((_, i) => (
        <div
          key={i}
          style={{
            transform: "rotate(-30deg)",
            fontSize: "20px",
            color: "black",
            whiteSpace: "nowrap",
            margin: "40px",
            userSelect: "none",
          }}
        >
          {identifier}
        </div>
      ))}
    </div>
  );
}

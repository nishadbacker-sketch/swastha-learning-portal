"use client";
import { useState } from "react";

export default function BrandLogo({ footer = false }: { footer?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <span style={{ fontWeight: 800, color: "#12345a", fontSize: footer ? 18 : 14 }}>SWASTHA LEARNING CLINIC</span>;
  }
  return (
    <img
      src="/swastha-official-logo-transparent-20261216.png"
      alt="Swastha Learning Clinic — Solutions For All Learning Difficulties"
      width={footer ? 310 : 240}
      height={footer ? 81 : 63}
      loading="eager"
      onError={() => setFailed(true)}
      style={{ width: footer ? "min(310px, 100%)" : "min(240px, 100%)", height: "auto", display: "block", objectFit: "contain", background: "transparent", borderRadius: 0, padding: "3px 5px", boxSizing: "border-box" }}
    />
  );
}

"use client";
import Link from "next/link";

export default function Home() {
  return (
    <div className="container" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "2rem" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "4rem", marginBottom: "1rem", background: "linear-gradient(to right, #8b5cf6, #10b981)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          AI Quiz Genie
        </h1>
        <p style={{ fontSize: "1.5rem", color: "var(--secondary)" }}>
          Classroom Edition 🎓
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", width: "100%", maxWidth: "800px" }}>

        {/* Teacher Card */}
        <Link href="/teacher" className="glass-panel" style={{ padding: "3rem", textDecoration: "none", color: "inherit", transition: "transform 0.2s", cursor: "pointer", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <div style={{ fontSize: "3rem" }}>👩‍🏫</div>
          <h2 style={{ fontSize: "2rem" }}>Teacher Mode</h2>
          <p style={{ color: "var(--secondary)" }}>Create a quiz and host a live session.</p>
        </Link>

        {/* Student Card */}
        <Link href="/student" className="glass-panel" style={{ padding: "3rem", textDecoration: "none", color: "inherit", transition: "transform 0.2s", cursor: "pointer", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <div style={{ fontSize: "3rem" }}>🎒</div>
          <h2 style={{ fontSize: "2rem" }}>Student Mode</h2>
          <p style={{ color: "var(--secondary)" }}>Join a quiz with a code.</p>
        </Link>

      </div>
    </div>
  );
}

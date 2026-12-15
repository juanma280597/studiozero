import React from "react";
import { Navbar } from "@/components/Navbar";

interface InfoShellProps {
  title: string;
  lede: string;
  children: React.ReactNode;
}

export function InfoShell({ title, lede, children }: InfoShellProps) {
  return (
    <>
      <Navbar />
      <main className="page-shell">
        <header className="hero-header">
          <h1 className="hero-title">{title}</h1>
          <p className="hero-subtitle">{lede}</p>
        </header>
        <div className="legal-stack">{children}</div>
      </main>
    </>
  );
}

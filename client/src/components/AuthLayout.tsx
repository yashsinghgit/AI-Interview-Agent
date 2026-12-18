import React, { useState } from "react";
import { Link } from "react-router-dom";
import PenMark, { PenNotes, type PenNoteItem } from "./ui/PenMark";

interface AuthLayoutProps {
  children: React.ReactNode;
}

const SAMPLE_AUTH_NOTES: PenNoteItem[] = [
  {
    number: 1,
    id: "auth-sample-note-1",
    category: "Your role",
    text: "what did you personally build?",
    visible: true,
  },
  {
    number: 2,
    id: "auth-sample-note-2",
    category: "Add a number",
    text: "cut latency by how much?",
    visible: true,
  },
];

export default function AuthLayout({ children }: AuthLayoutProps) {
  const [activeNote, setActiveNote] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Header: logo only, linking to landing page */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 h-14 flex items-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 min-h-[44px] px-1 -ml-1 rounded-md focus:outline-none focus:ring-2 focus:ring-support"
          >
            <div className="w-7 h-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-mono font-bold text-xs tracking-tighter">
              AI
            </div>
            <span className="font-display text-xl text-foreground tracking-tight font-normal">
              InterviewAI
            </span>
          </Link>
        </div>
      </header>

      {/* Main: two columns on desktop, form only on mobile */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        {/* Left: Form on paper background */}
        <div className="w-full max-w-md mx-auto lg:mx-0">{children}</div>

        {/* Right: Quiet --support-tint panel with static PenMark + PenNotes sample (hidden on mobile) */}
        <aside
          aria-label="Feedback preview"
          className="hidden lg:flex flex-col justify-center bg-support-tint border border-border rounded-2xl p-8 xl:p-10 space-y-6"
        >
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-support font-medium">
              Answer breakdown
            </p>
            <h2 className="font-display text-2xl xl:text-3xl text-foreground font-normal tracking-tight">
              See exactly where you lose points.
            </h2>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="font-mono uppercase tracking-wider text-[11px]">
                Technical · Sample answer
              </span>
              <span className="font-mono text-xs font-medium text-warning">
                68 / 100
              </span>
            </div>

            <p className="font-reading text-base text-foreground leading-relaxed">
              &ldquo;How did you improve checkout reliability?&rdquo;
            </p>

            <div className="p-4 bg-background border border-border rounded-lg font-sans text-sm text-foreground leading-relaxed">
              When checkout timeouts spiked,{" "}
              <PenMark
                number={1}
                noteId="auth-sample-note-1"
                isActive={activeNote === 1}
                onHover={setActiveNote}
              >
                we rewrote
              </PenMark>{" "}
              the worker queue with idempotent retries, which{" "}
              <PenMark
                number={2}
                noteId="auth-sample-note-2"
                isActive={activeNote === 2}
                onHover={setActiveNote}
              >
                reduced latency
              </PenMark>{" "}
              under peak load.
            </div>

            <PenNotes
              notes={SAMPLE_AUTH_NOTES}
              activeNumber={activeNote}
              onHover={setActiveNote}
            />
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            Questions adapt to your resume and job description, with concrete rewrites after every answer.
          </p>
        </aside>
      </main>
    </div>
  );
}

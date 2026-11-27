import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  TrendingUp,
  FileText,
  Target,
} from "lucide-react";
import Navbar from "../components/Navbar";
import PenMark, { PenNotes, type PenNoteItem } from "../components/ui/PenMark";

const FULL_ANSWER =
  "In our payment service migration, we implemented the system with idempotency keys and outbox events, which significantly reduced latency during flash sales.";

export default function LandingPage() {
  const navigate = useNavigate();

  // Animation states for hero mockup
  const [typedLength, setTypedLength] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const [phrase1Drawn, setPhrase1Drawn] = useState(false);
  const [phrase1ChipVisible, setPhrase1ChipVisible] = useState(false);
  const [phrase2Drawn, setPhrase2Drawn] = useState(false);
  const [phrase2ChipVisible, setPhrase2ChipVisible] = useState(false);
  const [showScoreCard, setShowScoreCard] = useState(false);
  const [activeHeroNote, setActiveHeroNote] = useState<number | null>(null);

  // Sample report interactive note state
  const [activeSampleNote, setActiveSampleNote] = useState<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setTypedLength(FULL_ANSWER.length);
      setIsTyping(false);
      setPhrase1Drawn(true);
      setPhrase1ChipVisible(true);
      setPhrase2Drawn(true);
      setPhrase2ChipVisible(true);
      setShowScoreCard(true);
      return;
    }

    // Type out answer over ~800ms
    let current = 0;
    const interval = setInterval(() => {
      current += 4;
      if (current >= FULL_ANSWER.length) {
        current = FULL_ANSWER.length;
        setTypedLength(FULL_ANSWER.length);
        setIsTyping(false);
        clearInterval(interval);

        // Animation sequence:
        // 1. Draw underline 1 over 300ms
        setTimeout(() => {
          setPhrase1Drawn(true);
          // 2. Chip 1 fades in
          setTimeout(() => {
            setPhrase1ChipVisible(true);
            // 3. Draw underline 2 over 300ms
            setTimeout(() => {
              setPhrase2Drawn(true);
              // 4. Chip 2 fades in
              setTimeout(() => {
                setPhrase2ChipVisible(true);
                // 5. Score card slides in
                setTimeout(() => {
                  setShowScoreCard(true);
                }, 250);
              }, 300);
            }, 200);
          }, 300);
        }, 150);
      } else {
        setTypedLength(current);
      }
    }, 20);

    return () => clearInterval(interval);
  }, []);

  const handleStartInterview = () => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/interview/setup");
    } else {
      navigate("/register");
    }
  };

  const handleScrollToSample = () => {
    document.getElementById("sample-report")?.scrollIntoView({ behavior: "smooth" });
  };

  // Hero notes data
  const heroNotes: PenNoteItem[] = [
    {
      number: 1,
      id: "hero-note-1",
      category: "Your role",
      text: "what did you personally build?",
      visible: phrase1ChipVisible,
    },
    {
      number: 2,
      id: "hero-note-2",
      category: "Add a number",
      text: "reduced latency by how much?",
      visible: phrase2ChipVisible,
    },
  ];

  // Sample report notes data
  const sampleNotes: PenNoteItem[] = [
    {
      number: 1,
      id: "sample-note-1",
      category: "Quantify metric",
      text: "specify p95/p99 baseline and target",
      visible: true,
    },
    {
      number: 2,
      id: "sample-note-2",
      category: "Engine specificity",
      text: "name composite B-tree vs hash index structure",
      visible: true,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-muted">
      <Navbar />

      <main className="flex-1">
        {/* =========================================================
            1. HERO SECTION (Two columns on desktop, stacked on mobile)
           ========================================================= */}
        <section className="px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-16 sm:pb-24 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-6">
              {/* Announcement Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-card text-xs font-sans text-muted-foreground shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-support" />
                <span>Now with adaptive follow-up questions</span>
              </div>

              {/* Headline with matching PenMark underline */}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-foreground font-normal tracking-tight leading-[1.08]">
                Practice the interview before it{" "}
                <PenMark tint={false} className="italic font-display">
                  counts.
                </PenMark>
              </h1>

              {/* Subline */}
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl font-sans">
                Upload your resume and a job description. Get questions built from them,
                follow-ups when your answers are vague, and a report on exactly where you
                lose points.
              </p>

              {/* Primary & Secondary Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartInterview}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground font-sans font-medium text-sm px-6 py-3 hover:opacity-95 transition shadow-xs focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  <span>Start your first interview</span>
                  <ArrowRight size={15} />
                </button>

                <button
                  type="button"
                  onClick={handleScrollToSample}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-border bg-card/80 text-foreground font-sans font-medium text-sm px-5 py-3 hover:bg-muted/60 transition focus:outline-none focus:ring-2 focus:ring-border"
                >
                  See a sample report
                </button>
              </div>

              {/* Honest Trust Line */}
              <p className="text-xs text-muted-foreground font-sans pt-1 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60" />
                <span>Questions built from your resume and the job description.</span>
              </p>
            </div>

            {/* Right Column: Static in-situ Interview Screen Mock-up (No Overlap) */}
            <div className="lg:col-span-6">
              {/* Soft --support-tint panel */}
              <div className="bg-support-tint border border-border rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
                
                {/* Header Row: Phase Header & Countdown + Trend Card Beside It (No Overlap) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 pb-3">
                  {/* Left: Phase & Countdown */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-sans">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        Phase
                      </span>
                      <span>•</span>
                      <span className="text-foreground font-semibold">Technical</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                        <Clock size={11} className="text-support" />
                        14:22 left
                      </span>
                    </div>

                    {/* Thin Draining Timer Line */}
                    <div className="h-1 w-36 sm:w-44 bg-border/60 rounded-full overflow-hidden">
                      <div className="h-full w-[72%] bg-support rounded-full transition-all" />
                    </div>
                  </div>

                  {/* Right: Trend card sitting beside phase header with no overlap */}
                  <div className="shrink-0 bg-card border border-border rounded-lg px-3 py-1.5 inline-flex items-center gap-2 shadow-2xs">
                    <TrendingUp size={13} className="text-support shrink-0" />
                    <span className="text-xs font-sans text-muted-foreground">
                      Technical:{" "}
                      <strong className="font-mono text-foreground font-semibold">54 to 71</strong>
                    </span>
                    <span className="text-[10px] font-sans font-medium text-support bg-support-tint border border-support/30 px-1.5 py-0.5 rounded">
                      +17 pts
                    </span>
                  </div>
                </div>

                {/* Interviewer Question Section (No quotation marks) */}
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground block">
                    Interviewer
                  </span>

                  <p className="font-reading text-lg sm:text-xl text-foreground font-normal leading-snug">
                    In your distributed payment pipeline, how did you handle outbox event
                    deduplication when database transactions committed but downstream consumers
                    re-polled the same partition?
                  </p>

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-card/90 border border-border text-[11px] font-sans text-muted-foreground">
                    <FileText size={11} className="text-support" />
                    <span>From your resume • Payment service migration</span>
                  </div>
                </div>

                {/* Candidate Answer Box (Shows full text with exact phrase pen marks) */}
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground block">
                    You
                  </span>

                  <div className="bg-card border border-border rounded-lg p-3.5 sm:p-4 text-xs sm:text-sm font-sans leading-relaxed text-foreground shadow-2xs">
                    {isTyping ? (
                      <p className="text-foreground/90 font-sans leading-relaxed">
                        {FULL_ANSWER.slice(0, typedLength)}
                        <span className="inline-block w-1.5 h-3.5 bg-foreground ml-0.5 translate-y-0.5 animate-pulse" />
                      </p>
                    ) : (
                      <p className="text-foreground/90 font-sans leading-relaxed">
                        <span>In our payment service migration, </span>
                        <PenMark
                          number={1}
                          noteId="hero-note-1"
                          isActive={activeHeroNote === 1}
                          onHover={setActiveHeroNote}
                          isDrawn={phrase1Drawn}
                        >
                          we
                        </PenMark>
                        <span> implemented the system with idempotency keys and outbox events, which </span>
                        <PenMark
                          number={2}
                          noteId="hero-note-2"
                          isActive={activeHeroNote === 2}
                          onHover={setActiveHeroNote}
                          isDrawn={phrase2Drawn}
                        >
                          significantly
                        </PenMark>
                        <span> reduced latency during flash sales.</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Tidy Row of Numbered Notes Directly Below the Answer Box */}
                <PenNotes
                  notes={heroNotes}
                  activeNumber={activeHeroNote}
                  onHover={setActiveHeroNote}
                />

                {/* Score Card: Slides in BELOW the answer box and notes (No Overlap) */}
                <div
                  className={`pt-1 transition-all duration-300 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
                    showScoreCard
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-3 pointer-events-none"
                  }`}
                >
                  <div className="bg-card border border-border rounded-xl p-4 sm:p-5 shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-1.5 font-mono">
                        <span className="text-base font-bold text-foreground">Score 78</span>
                        <span className="text-xs text-muted-foreground">/100</span>
                      </div>
                      <span className="bg-support-tint text-support border border-support/30 text-[10px] font-sans uppercase font-semibold px-2 py-0.5 rounded-full">
                        Strong
                      </span>
                    </div>

                    <p className="text-xs font-sans text-foreground font-medium leading-snug">
                      Solid architecture rationale, but state your specific rollback recovery plan.
                    </p>

                    <div className="space-y-1.5 text-[11px] font-sans pt-2 border-t border-border">
                      <p className="text-support flex items-center gap-1.5">
                        <span className="font-bold">+</span> Clear justification for rejecting 2PC locking.
                      </p>
                      <p className="text-warning flex items-center gap-1.5">
                        <span className="font-bold">−</span> Quantify Redis failover latency overhead.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* =========================================================
            2. HOW IT WORKS (Connected steps)
           ========================================================= */}
        <section id="how-it-works" className="border-t border-border bg-card/40 px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-5xl mx-auto space-y-12">
            
            <div className="max-w-xl space-y-2">
              <span className="text-xs font-sans uppercase tracking-wider font-semibold text-muted-foreground">
                Process
              </span>
              <h2 className="font-display text-3xl sm:text-4xl text-foreground font-normal tracking-tight">
                How it works
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                A calibrated 20-minute simulation that adapts dynamically to your depth of knowledge.
              </p>
            </div>

            {/* Connected Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Step 1 */}
              <div className="relative space-y-3 bg-card border border-border rounded-xl p-5 shadow-2xs">
                <div className="w-8 h-8 rounded-full border border-border bg-muted flex items-center justify-center font-mono text-xs font-semibold text-foreground">
                  01
                </div>
                <h3 className="font-sans text-base font-semibold text-foreground">
                  Upload your context
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed font-sans">
                  Upload your resume (PDF/DOCX) and paste the target job description. Parsing runs
                  locally in your browser to maintain strict privacy.
                </p>
              </div>

              {/* Step 2 */}
              <div className="relative space-y-3 bg-card border border-border rounded-xl p-5 shadow-2xs">
                <div className="w-8 h-8 rounded-full border border-border bg-muted flex items-center justify-center font-mono text-xs font-semibold text-foreground">
                  02
                </div>
                <h3 className="font-sans text-base font-semibold text-foreground">
                  Take the adaptive round
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed font-sans">
                  The interviewer advances across Warm-up, Resume, Technical, Problem-solving, and
                  Behavioral phases, issuing follow-ups whenever answers stay vague.
                </p>
              </div>

              {/* Step 3 */}
              <div className="relative space-y-3 bg-card border border-border rounded-xl p-5 shadow-2xs">
                <div className="w-8 h-8 rounded-full border border-border bg-muted flex items-center justify-center font-mono text-xs font-semibold text-foreground">
                  03
                </div>
                <h3 className="font-sans text-base font-semibold text-foreground">
                  Read your diagnostic
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed font-sans">
                  Receive an overall score, granular subscores on Structure, Depth, Impact, and
                  Relevance, plus a rewritten stronger answer using your own project.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* =========================================================
            3. "IT DIGS DEEPER" (Follow-up example)
           ========================================================= */}
        <section id="features" className="border-t border-border px-4 sm:px-6 lg:px-8 py-16 sm:py-24 max-w-5xl mx-auto space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-sans uppercase tracking-wider font-semibold text-muted-foreground">
              Adaptive Probing
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-foreground font-normal tracking-tight">
              It digs deeper when answers are vague
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed font-sans">
              Generic interview bots accept superficial buzzwords. Our interviewer detects missing
              architectural decisions and presses you with senior-level follow-ups.
            </p>
          </div>

          {/* Comparison Card */}
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
            {/* Initial Question */}
            <div className="space-y-1.5 border-b border-border pb-5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Initial Question
              </span>
              <p className="font-reading text-lg text-foreground font-normal">
                Tell me about a time you optimized a slow database query in production.
              </p>
            </div>

            {/* Candidate's Vague Answer */}
            <div className="space-y-1.5 bg-muted/40 border border-border/80 rounded-xl p-4">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                <span className="text-xs font-sans font-medium text-muted-foreground">
                  Your Answer (Surface Level)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed font-sans">
                I analyzed our PostgreSQL database, added indexes to the slow queries, and enabled
                query caching. This significantly reduced latency for our active users.
              </p>
            </div>

            {/* AI Follow-up Probe */}
            <div className="space-y-2 bg-support-tint/70 border border-support/20 rounded-xl p-4">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold uppercase tracking-wider bg-support text-white">
                  Follow-up
                </span>
                <span className="text-xs font-sans font-medium text-support">
                  Probing Depth & Execution
                </span>
              </div>
              <p className="font-reading text-base sm:text-lg text-foreground font-normal leading-snug">
                Which specific query plan bottlenecks did EXPLAIN ANALYZE uncover before you added
                indexes, and what trade-offs did you evaluate regarding write amplification?
              </p>
            </div>

            {/* Why This Matters */}
            <div className="flex items-start gap-2.5 pt-2 text-xs font-sans text-muted-foreground">
              <Target size={14} className="text-support shrink-0 mt-0.5" />
              <span>
                Simulates real technical screening panels where reciting definitions isn't enough to pass.
              </span>
            </div>
          </div>
        </section>

        {/* =========================================================
            4. SAMPLE REPORT SECTION (Uses PenMark and PenNotes)
           ========================================================= */}
        <section id="sample-report" className="border-t border-border bg-card/40 px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-5xl mx-auto space-y-10">
            
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-sans uppercase tracking-wider font-semibold text-muted-foreground">
                Actionable Evaluation
              </span>
              <h2 className="font-display text-3xl sm:text-4xl text-foreground font-normal tracking-tight">
                A report on exactly where you lose points
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed font-sans">
                Every session ends with concrete subscores and an exact rewritten answer anchored to
                your own project.
              </p>
            </div>

            {/* Sample Report Card */}
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-8 shadow-xs">
              
              {/* Header Score Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-3xl sm:text-4xl font-bold text-foreground">
                      82
                    </span>
                    <span className="text-xs font-mono text-muted-foreground">
                      / 100 overall
                    </span>
                    <span className="ml-2 bg-support-tint text-support border border-support/30 text-xs font-sans uppercase font-semibold px-2.5 py-0.5 rounded-full">
                      Strong
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-foreground font-medium font-sans">
                    Structured STAR responses with solid engineering trade-offs.
                  </p>
                </div>

                <div className="text-xs font-mono text-muted-foreground">
                  Senior Backend Engineer • 8 Questions
                </div>
              </div>

              {/* Subscores Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: "Structure", score: 85 },
                  { label: "Depth", score: 80 },
                  { label: "Impact", score: 78 },
                  { label: "Relevance", score: 85 },
                ].map((item) => (
                  <div key={item.label} className="p-3.5 bg-muted/30 border border-border rounded-xl space-y-1">
                    <span className="text-xs font-sans text-muted-foreground block">
                      {item.label}
                    </span>
                    <span className="font-mono text-xl font-bold text-foreground">
                      {item.score}
                    </span>
                  </div>
                ))}
              </div>

              {/* User Answer with Exact Phrase Pen Marks and PenNotes row */}
              <div className="space-y-3 bg-muted/20 border border-border rounded-xl p-4 sm:p-5">
                <span className="text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider block">
                  Your Answer (Coach Annotations)
                </span>
                <p className="text-xs sm:text-sm text-foreground/90 font-sans leading-relaxed">
                  During database load testing, we noticed{" "}
                  <PenMark
                    number={1}
                    noteId="sample-note-1"
                    isActive={activeSampleNote === 1}
                    onHover={setActiveSampleNote}
                    isDrawn={true}
                  >
                    latency spikes
                  </PenMark>{" "}
                  on the order history endpoint. I analyzed the issue and{" "}
                  <PenMark
                    number={2}
                    noteId="sample-note-2"
                    isActive={activeSampleNote === 2}
                    onHover={setActiveSampleNote}
                    isDrawn={true}
                  >
                    added indexes
                  </PenMark>{" "}
                  to make it faster, which resolved customer complaints.
                </p>

                {/* Tidy row of notes below answer box */}
                <PenNotes
                  notes={sampleNotes}
                  activeNumber={activeSampleNote}
                  onHover={setActiveSampleNote}
                />
              </div>

              {/* Stronger Answer Rewrite Comparison */}
              <div className="space-y-3 bg-muted/20 border border-border rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-sans font-semibold text-foreground uppercase tracking-wider">
                    Stronger Answer Rewrite
                  </span>
                  <span className="text-[11px] font-sans text-support font-medium">
                    Rewritten with your own project
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-foreground/90 font-sans leading-relaxed italic bg-card border border-border rounded-lg p-3.5">
                  "On our payment service migration, an unindexed foreign key caused sequential scans
                  locking the ledger table for 1.8 seconds during order surges. Using EXPLAIN ANALYZE,
                  we identified high buffer read times and added a compound B-tree index on
                  (account_id, created_at). This reduced query runtime to 24ms while absorbing a
                  negligible 3% write latency trade-off."
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* =========================================================
            5. FINAL CTA
           ========================================================= */}
        <section className="px-4 sm:px-6 lg:px-8 py-20 sm:py-28 max-w-4xl mx-auto text-center space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-4xl sm:text-5xl text-foreground font-normal tracking-tight">
              Walk into your next round fully prepared.
            </h2>
            <p className="text-base text-muted-foreground max-w-md mx-auto leading-relaxed font-sans">
              20 minutes. Zero fluff. Immediate signal on where your interview gaps are.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleStartInterview}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground font-sans font-medium text-sm px-8 py-3.5 hover:opacity-95 transition shadow-xs focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              <span>Start your first interview</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      </main>

      {/* =========================================================
          6. FOOTER
         ========================================================= */}
      <footer className="border-t border-border bg-card py-8 px-4 sm:px-6 lg:px-8 font-sans">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-primary text-primary-foreground flex items-center justify-center font-mono font-bold text-[10px]">
              AI
            </div>
            <span className="font-sans font-medium text-foreground">InterviewAI</span>
            <span>•</span>
            <span>Calibrated adaptive interview practice</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="hover:text-foreground transition cursor-pointer"
            >
              Top
            </button>
            <button
              type="button"
              onClick={handleScrollToSample}
              className="hover:text-foreground transition cursor-pointer"
            >
              Sample report
            </button>
            <span>© 2026 InterviewAI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

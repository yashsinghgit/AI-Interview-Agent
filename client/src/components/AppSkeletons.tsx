import { Skeleton } from "./ui/skeleton";

export function InterviewQuestionSkeleton({ statusText }: { statusText?: string }) {
  return (
    <div
      className="space-y-10 animate-in fade-in duration-200"
      aria-busy="true"
      role="region"
      aria-label="Loading next interview question"
    >
      {/* 1. INTERVIEWER TURN SKELETON */}
      <div className="bg-muted/50 border border-border/80 rounded-xl p-5 sm:p-7">
        <div className="grid grid-cols-1 md:grid-cols-[100px_1fr] gap-2 md:gap-6 items-start">
          <div className="pt-1">
            <Skeleton className="h-4 w-20" />
          </div>

          <div className="space-y-3">
            {/* Status text */}
            <p
              className="font-sans text-xs text-muted-foreground leading-normal"
              aria-live="polite"
            >
              {statusText || "Preparing your next question..."}
            </p>

            {/* Question lines mirroring ~28px Newsreader */}
            <div className="space-y-2.5 pt-1">
              <Skeleton className="h-7 w-full max-w-2xl" />
              <Skeleton className="h-7 w-4/5" />
            </div>

            {/* Resume chip skeleton */}
            <div className="pt-1">
              <Skeleton className="h-5 w-28" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. CANDIDATE TURN SKELETON (mirroring exact layout) */}
      <div className="grid grid-cols-1 md:grid-cols-[100px_1fr] gap-2 md:gap-6 items-start pt-2">
        <div className="pt-3">
          <Skeleton className="h-4 w-10" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_210px] gap-6 items-start">
          {/* Answer Box */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-[210px] w-full rounded-lg" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-40" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-9 rounded-md" />
                <Skeleton className="h-9 w-32 rounded-md" />
              </div>
            </div>
          </div>

          {/* STAR Framework Card */}
          <div className="p-4 bg-support-tint border border-border rounded-lg space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-full" />
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-3 w-28" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-3 w-24" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-3 w-32" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeedbackReportSkeleton({ statusText }: { statusText?: string }) {
  return (
    <div
      className="space-y-10 animate-in fade-in duration-200 max-w-3xl w-full mx-auto"
      aria-busy="true"
      role="region"
      aria-label="Loading evaluation report"
    >
      {/* Title section */}
      <div className="space-y-3 border-b border-border pb-6">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-3/4 max-w-md" />
        <p
          className="font-sans text-xs text-muted-foreground leading-normal"
          aria-live="polite"
        >
          {statusText || "Putting your report together..."}
        </p>
      </div>

      {/* Main Score Card Skeleton */}
      <div className="p-6 sm:p-8 rounded-lg border border-border bg-card space-y-4">
        <div className="flex items-baseline gap-3">
          <Skeleton className="h-14 w-20" />
          <Skeleton className="h-6 w-32 rounded" />
        </div>
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>

      {/* 4 Sub-competencies tiles */}
      <div className="space-y-3">
        <Skeleton className="h-4 w-40" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 bg-card border border-border rounded-lg space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-7 w-12" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Strengths & Improvements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 bg-card border border-border rounded-lg space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
        <div className="p-5 bg-card border border-border rounded-lg space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div
      className="space-y-8 animate-in fade-in duration-200"
      aria-busy="true"
      role="region"
      aria-label="Loading dashboard data"
    >
      {/* Greeting Skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-4 w-48" />
      </div>

      {/* Next Best Action Card Skeleton */}
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-2 w-2 rounded-full" />
          <Skeleton className="h-3 w-28" />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-6 w-72 max-w-full" />
            <Skeleton className="h-4 w-52" />
          </div>
          <Skeleton className="h-10 w-36 rounded-md shrink-0" />
        </div>
      </div>

      {/* Progress & Domain Competencies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Progress Trend */}
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-3 w-48" />
        </div>

        {/* Phase Competencies */}
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-3.5">
          <Skeleton className="h-3 w-36" />
          <div className="space-y-3 pt-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interview List Skeleton */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-16" />
        </div>

        <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-3 w-24" />
              </div>
              <div className="flex items-center gap-3 self-end sm:self-center">
                <Skeleton className="h-6 w-20 rounded-md" />
                <Skeleton className="h-9 w-24 rounded-md" />
                <Skeleton className="h-8 w-8 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SetupFullscreenLoading() {
  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--background)] flex flex-col items-center justify-center p-6 animate-in fade-in duration-200"
      aria-busy="true"
      role="region"
      aria-label="Preparing interview session"
    >
      <div className="w-full max-w-md text-center space-y-5">
        <div className="w-10 h-10 mx-auto border-2 border-border border-t-foreground rounded-full animate-spin" />
        <div className="space-y-2">
          <h2 className="font-display text-2xl text-foreground font-normal">
            Preparing your interview room
          </h2>
          <p
            className="font-sans text-xs text-muted-foreground leading-relaxed"
            aria-live="polite"
          >
            Reading your resume and the job description...
          </p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { toast } from "sonner";
import {
  MoreVertical,
  Trash2,
  ArrowRight,
  TrendingUp,
  Clock,
  Target,
  AlertCircle,
} from "lucide-react";

import Navbar from "../components/Navbar";
import api from "../services/api";
import { useDelayedLoading } from "../hooks/useDelayedLoading";
import { DashboardSkeleton } from "../components/AppSkeletons";

interface ConversationSnippet {
  phase?: string;
  score?: number;
  reason?: string;
  status?: string;
  answer?: string;
  subscores?: {
    structure?: number;
    depth?: number;
    impact?: number;
    relevance?: number;
  };
}

interface InterviewItem {
  _id: string;
  title?: string;
  role?: string;
  difficulty?: string;
  status: "in-progress" | "completed";
  isExpired?: boolean;
  currentQuestion?: number;
  createdAt: string;
  durationMinutes?: number;
  expiresAt?: string;
  conversation?: ConversationSnippet[];
  finalReport?: {
    overallScore: number;
  };
}

function isInterviewExpired(item: InterviewItem): boolean {
  if (item.isExpired) return true;
  if (item.status !== "in-progress") return false;
  const expiresAtMs = item.expiresAt
    ? new Date(item.expiresAt).getTime()
    : new Date(item.createdAt).getTime() +
      (item.durationMinutes || 20) * 60 * 1000;
  return Date.now() >= expiresAtMs;
}

interface UserProfile {
  name?: string;
}

function getTimeBasedGreeting(name: string) {
  const hour = new Date().getHours();
  let timeStr = "Good morning";
  if (hour >= 12 && hour < 17) {
    timeStr = "Good afternoon";
  } else if (hour >= 17) {
    timeStr = "Good evening";
  }
  const firstName = (name || "").trim().split(/\s+/)[0] || "there";
  return `${timeStr}, ${firstName}`;
}

function formatDossierDate(isoDateString?: string) {
  if (!isoDateString) return "Recent";
  const date = new Date(isoDateString);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getEndedEarlyReason(item: InterviewItem): string {
  const conv = item.conversation || [];
  for (let i = conv.length - 1; i >= 0; i--) {
    const itemReason = conv[i].reason;
    if (itemReason) {
      return itemReason;
    }
  }
  if (item.currentQuestion !== undefined && item.currentQuestion < 5) {
    return "Ended early · Insufficient answers recorded";
  }
  return "Ended early · Session closed before evaluation";
}

function getScoreBand(score: number) {
  if (score === 0) {
    return {
      label: "Incomplete",
      colorClass: "text-muted-foreground",
      badgeClass: "bg-muted text-muted-foreground border-border",
    };
  }
  if (score < 50) {
    return {
      label: "Needs Prep",
      colorClass: "text-destructive",
      badgeClass: "bg-destructive/10 text-destructive border-destructive/20",
    };
  }
  if (score < 75) {
    return {
      label: "Developing",
      colorClass: "text-warning",
      badgeClass: "bg-warning/10 text-warning border-warning/20",
    };
  }
  return {
    label: "Strong",
    colorClass: "text-support",
    badgeClass: "bg-support-tint text-support border-support/30",
  };
}

const PHASES_LIST = [
  { key: "warmup", label: "Warm-up" },
  { key: "resume", label: "Resume" },
  { key: "technical", label: "Technical" },
  { key: "problem_solving", label: "Problem-solving" },
  { key: "behavioral", label: "Behavioral" },
] as const;

export default function DashboardPage() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAllInProgress, setShowAllInProgress] = useState(false);
  const [showAllCompleted, setShowAllCompleted] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [completingExpiredId, setCompletingExpiredId] = useState<string | null>(null);

  const pendingDeletionsRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const { showSkeleton: showDashboardSkeleton } = useDelayedLoading(loading, {
    delay: 300,
    timeout: 15000,
    timeoutMessage: "This is taking longer than expected",
    retryAction: () => fetchData(),
  });

  // Fetch interviews and profile
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [interviewsRes, profileRes] = await Promise.allSettled([
        api.get("/interviews?limit=50"),
        api.get("/profile"),
      ]);

      if (interviewsRes.status === "fulfilled") {
        setInterviews(interviewsRes.value.data.interviews || []);
      } else {
        const err = interviewsRes.reason as AxiosError<{ message?: string }>;
        setError(err.response?.data?.message || "Failed to load interviews.");
      }

      if (profileRes.status === "fulfilled") {
        setUserProfile(profileRes.value.data.user || null);
      }
    } catch (err) {
      console.error("Dashboard data load failed:", err);
      setError("Failed to load interview history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Close overflow menu on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-overflow-menu]")) {
        setOpenMenuId(null);
      }
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  // Cleanup pending deletion timers
  useEffect(() => {
    const pending = pendingDeletionsRef.current;
    return () => {
      pending.forEach((timer) => clearTimeout(timer));
      pending.clear();
    };
  }, []);

  // Group interviews (never count expired interviews as in-progress)
  const inProgressList = useMemo(
    () =>
      interviews.filter(
        (i) => i.status === "in-progress" && !isInterviewExpired(i)
      ),
    [interviews]
  );
  const expiredList = useMemo(
    () =>
      interviews.filter(
        (i) => i.status === "in-progress" && isInterviewExpired(i)
      ),
    [interviews]
  );
  const completedList = useMemo(
    () =>
      interviews
        .filter((i) => i.status === "completed")
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [interviews]
  );

  // 1. Live in-progress interview priority (ignores expired interviews)
  const activeInterview = inProgressList[0] || null;

  // Compute remaining time for active interview
  const activeRemainingMinutes = useMemo(() => {
    if (!activeInterview) return null;
    const expiresAt = activeInterview.expiresAt
      ? new Date(activeInterview.expiresAt).getTime()
      : new Date(activeInterview.createdAt).getTime() +
        (activeInterview.durationMinutes || 20) * 60 * 1000;
    const diffMin = Math.max(0, Math.round((expiresAt - Date.now()) / 60000));
    return diffMin;
  }, [activeInterview]);

  // 2. Score trend line over last 10 completed interviews (chronological order)
  const last10Completed = useMemo(() => {
    const list = [...completedList].slice(0, 10);
    return list.reverse(); // oldest to newest for trend line
  }, [completedList]);

  const scoreDeltaText = useMemo(() => {
    if (completedList.length < 2) return null;
    const oldest = completedList[completedList.length - 1];
    const newest = completedList[0];
    const oldScore = oldest.finalReport?.overallScore ?? 0;
    const newScore = newest.finalReport?.overallScore ?? 0;
    const delta = newScore - oldScore;
    if (delta > 0) return `Up ${delta} points since your first interview`;
    if (delta < 0) return `Down ${Math.abs(delta)} points from your first interview`;
    return `Score consistent with your first interview (${newScore}/100)`;
  }, [completedList]);

  // 3. Phase competency bars calculation
  const phaseCompetencies = useMemo(() => {
    const counts: Record<string, { total: number; sum: number }> = {
      warmup: { total: 0, sum: 0 },
      resume: { total: 0, sum: 0 },
      technical: { total: 0, sum: 0 },
      problem_solving: { total: 0, sum: 0 },
      behavioral: { total: 0, sum: 0 },
    };

    completedList.forEach((interview) => {
      const conv = interview.conversation || [];
      conv.forEach((item) => {
        const ph = item.phase || "";
        if (counts[ph] && typeof item.score === "number") {
          counts[ph].total += 1;
          counts[ph].sum += item.score;
        }
      });
    });

    return PHASES_LIST.map(({ key, label }) => {
      const data = counts[key];
      const avg =
        data.total > 0 ? Math.round(data.sum / data.total) : null;
      return { key, label, avg, total: data.total };
    });
  }, [completedList]);

  // Identify weakest phase
  const weakestPhase = useMemo(() => {
    const scoredPhases = phaseCompetencies.filter((p) => p.avg !== null);
    if (scoredPhases.length === 0) return "Problem-solving";
    scoredPhases.sort((a, b) => (a.avg || 0) - (b.avg || 0));
    return scoredPhases[0].label;
  }, [phaseCompetencies]);

  const handleSeeExpiredReport = async (item: InterviewItem) => {
    if (completingExpiredId) return;
    try {
      setCompletingExpiredId(item._id);
      const response = await api.patch(`/interviews/${item._id}/complete`, {
        timedOut: true,
      });
      navigate(`/feedback/${item._id}`, {
        state: {
          interviewId: item._id,
          finalReport: response.data?.interview?.finalReport,
          endingReason: "Time limit reached (20 minutes).",
        },
      });
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      const reason =
        axiosError.response?.data?.message ||
        "Failed to generate report for expired interview.";
      toast.error(reason, {
        duration: 6000,
        action: {
          label: "Retry",
          onClick: () => handleSeeExpiredReport(item),
        },
      });
    } finally {
      setCompletingExpiredId(null);
    }
  };

  // Handle immediate removal with 6s Undo toast
  const handleDeleteInterview = (interviewId: string) => {
    setOpenMenuId(null);
    const itemToDelete = interviews.find((item) => item._id === interviewId);
    if (!itemToDelete) return;

    // Immediately remove from UI list
    setInterviews((prev) => prev.filter((item) => item._id !== interviewId));

    // Schedule API call in 6 seconds
    const timer = setTimeout(async () => {
      pendingDeletionsRef.current.delete(interviewId);
      try {
        await api.delete(`/interviews/${interviewId}`);
      } catch (err) {
        console.error("Failed to delete interview:", err);
        const axiosError = err as AxiosError<{ message?: string }>;
        const reason =
          axiosError.response?.data?.message || "Failed to delete interview.";
        toast.error(reason, {
          duration: 6000,
          action: {
            label: "Retry",
            onClick: () => handleDeleteInterview(interviewId),
          },
        });
        // Restore item on failure
        setInterviews((prev) => [itemToDelete, ...prev]);
      }
    }, 6000);

    pendingDeletionsRef.current.set(interviewId, timer);

    // Show toast with Undo action
    toast("Interview deleted", {
      duration: 6000,
      action: {
        label: "Undo",
        onClick: () => {
          const activeTimer = pendingDeletionsRef.current.get(interviewId);
          if (activeTimer) {
            clearTimeout(activeTimer);
            pendingDeletionsRef.current.delete(interviewId);
          }
          // Restore immediately to list
          setInterviews((prev) => [itemToDelete, ...prev]);
        },
      },
    });
  };

  // Render SVG Sparkline
  const renderTrendLine = () => {
    if (last10Completed.length <= 1) return null;
    const scores = last10Completed.map((i) => i.finalReport?.overallScore ?? 0);
    const width = 160;
    const height = 40;
    const padding = 4;
    const min = Math.min(...scores, 0);
    const max = Math.max(...scores, 100);
    const range = max - min || 1;

    const points = scores.map((score, index) => {
      const x = padding + (index / (scores.length - 1)) * (width - padding * 2);
      const y = height - padding - ((score - min) / range) * (height - padding * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const pathData = `M ${points.join(" L ")}`;

    return (
      <svg
        width={width}
        height={height}
        className="overflow-visible"
        aria-label="Score trend chart"
      >
        <path
          d={pathData}
          fill="none"
          stroke="var(--support)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((pt, i) => {
          const [cx, cy] = pt.split(",");
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={i === points.length - 1 ? 3 : 2}
              fill="var(--card)"
              stroke="var(--support)"
              strokeWidth="2"
            />
          );
        })}
      </svg>
    );
  };

  // Visible rows
  const visibleInProgress = showAllInProgress
    ? inProgressList
    : inProgressList.slice(0, 5);
  const visibleCompleted = showAllCompleted
    ? completedList
    : completedList.slice(0, 5);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Error banner */}
        {error && (
          <div className="p-3.5 bg-destructive/5 border border-destructive/20 rounded-md text-destructive text-sm flex items-center gap-2">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {/* SKELETON STATE */}
        {loading && showDashboardSkeleton ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* 1. GREETING (Time-based, user's first name only, no emoji, no "Welcome Back") */}
            <div className="space-y-1">
              <h1 className="font-display text-3xl sm:text-4xl text-foreground font-normal tracking-tight">
                {getTimeBasedGreeting(userProfile?.name || "")}
              </h1>
              <p className="text-xs text-muted-foreground font-sans">
                {completedList.length} completed session{completedList.length === 1 ? "" : "s"}
                {inProgressList.length > 0 && ` • ${inProgressList.length} in progress`}
              </p>
            </div>

            {/* 2. NEXT BEST ACTION CARD (Only "Resume session" uses the accent color) */}
            <section className="bg-card border border-border rounded-xl p-5 sm:p-6 shadow-xs relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeInterview ? "bg-accent animate-pulse" : "bg-muted-foreground"
                      }`}
                    />
                    <span
                      className={`text-xs font-sans uppercase tracking-wider font-semibold ${
                        activeInterview ? "text-accent" : "text-muted-foreground"
                      }`}
                    >
                      Next Best Action
                    </span>
                  </div>

                  <h2 className="font-sans text-lg sm:text-xl font-semibold text-foreground tracking-tight">
                    {activeInterview ? (
                      `Resume your ${activeInterview.title || activeInterview.role || "interview"}`
                    ) : completedList.length > 0 ? (
                      `Practice your weakest area: ${weakestPhase}`
                    ) : (
                      "Start your first mock interview"
                    )}
                  </h2>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {activeInterview ? (
                      activeRemainingMinutes !== null && activeRemainingMinutes > 0 ? (
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <Clock size={12} className="text-muted-foreground" />
                          {activeRemainingMinutes} minutes remaining in this session
                        </span>
                      ) : (
                        "Ready to continue where you left off"
                      )
                    ) : completedList.length > 0 ? (
                      `Focusing on ${weakestPhase.toLowerCase()} will give you the highest score improvement on your next round.`
                    ) : (
                      "Set your target role and job description to begin a 20-minute adaptive practice session."
                    )}
                  </p>
                </div>

                {/* Primary Action Button: Accent ONLY for Resume session */}
                {activeInterview ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/interview/${activeInterview._id}`)}
                    className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 bg-accent hover:opacity-95 text-white font-sans text-sm font-medium px-5 py-2.5 rounded-md transition shadow-xs focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                  >
                    <span>Resume session</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate("/interview/setup")}
                    className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 bg-primary hover:opacity-95 text-primary-foreground font-sans text-sm font-medium px-5 py-2.5 rounded-md transition shadow-xs focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  >
                    <span>
                      {completedList.length > 0
                        ? "Practice weakest area"
                        : "Start interview"}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </section>

            {/* 3. PROGRESS TREND & 4. PHASE COMPETENCY BARS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Progress Card */}
              <div className="bg-card border border-border rounded-xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-support" />
                    <h3 className="text-xs font-sans uppercase tracking-wider font-semibold text-foreground">
                      Score Progress
                    </h3>
                  </div>
                  <span className="text-[11px] font-sans text-muted-foreground">
                    Last 10 sessions
                  </span>
                </div>

                {completedList.length >= 2 ? (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono text-3xl font-bold text-foreground">
                          {completedList[0].finalReport?.overallScore ?? 0}
                        </span>
                        <span className="text-xs font-mono text-muted-foreground ml-1.5">
                          / 100 latest
                        </span>
                      </div>
                      <div>{renderTrendLine()}</div>
                    </div>
                    <p className="text-xs text-support font-medium leading-normal font-sans">
                      {scoreDeltaText}
                    </p>
                  </div>
                ) : (
                  <div className="py-6 text-center space-y-1.5 border border-dashed border-border rounded-lg bg-background/50">
                    <p className="text-xs font-medium text-foreground font-sans">
                      No score trend yet
                    </p>
                    <p className="text-[11px] text-muted-foreground max-w-xs mx-auto font-sans">
                      Complete at least 2 interviews to chart your score progression.
                    </p>
                  </div>
                )}
              </div>

              {/* Strengths & Weak Spots by Phase */}
              <div className="bg-card border border-border rounded-xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target size={16} className="text-support" />
                    <h3 className="text-xs font-sans uppercase tracking-wider font-semibold text-foreground">
                      Domain Competencies
                    </h3>
                  </div>
                  <span className="text-[11px] font-sans text-muted-foreground">
                    By Phase
                  </span>
                </div>

                {completedList.length >= 2 ? (
                  <div className="space-y-2.5 pt-1">
                    {phaseCompetencies.map((phase) => {
                      const score = phase.avg ?? 0;
                      const hasData = phase.avg !== null;
                      const band = getScoreBand(score);
                      const barWidth = hasData ? Math.max(8, score) : 0;

                      return (
                        <div key={phase.key} className="space-y-1 text-xs font-sans">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-foreground text-xs">
                              {phase.label}
                            </span>
                            <span
                              className={`font-mono text-[11px] ${
                                hasData ? band.colorClass : "text-muted-foreground"
                              }`}
                            >
                              {hasData ? `${score}/100` : "No data"}
                            </span>
                          </div>

                          {/* Thin bar using low/mid/high bands */}
                          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                            {hasData && (
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  score < 50
                                    ? "bg-destructive"
                                    : score < 75
                                    ? "bg-warning"
                                    : "bg-support"
                                }`}
                                style={{ width: `${barWidth}%` }}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground pt-1 leading-relaxed font-sans">
                    Complete 2 interviews to see your strengths by phase.
                  </p>
                )}
              </div>
            </div>

            {/* 5. INTERVIEW LIST (Grouped into "In progress" and "Completed") */}
            <div className="space-y-8">
              {/* IN PROGRESS GROUP */}
              {inProgressList.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-sans uppercase tracking-wider font-semibold text-foreground">
                      In progress ({inProgressList.length})
                    </h3>
                    {inProgressList.length > 5 && (
                      <button
                        type="button"
                        onClick={() => setShowAllInProgress((prev) => !prev)}
                        className="text-xs font-sans text-muted-foreground hover:text-foreground underline underline-offset-2"
                      >
                        {showAllInProgress ? "Show less" : "Show all"}
                      </button>
                    )}
                  </div>

                  <div className="bg-card border border-border rounded-xl divide-y divide-border overflow-hidden shadow-xs">
                    {visibleInProgress.map((item) => (
                      <div
                        key={item._id}
                        className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition"
                      >
                        {/* Title and metadata */}
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-semibold text-foreground truncate font-sans">
                            {item.title || item.role || "Technical Interview"}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-mono">{formatDossierDate(item.createdAt)}</span>
                            {item.difficulty && (
                              <>
                                <span>•</span>
                                <span className="capitalize font-sans">{item.difficulty}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Status + Actions */}
                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-sans bg-warning/10 text-warning border border-warning/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse" />
                            In Progress
                          </span>

                          <button
                            type="button"
                            onClick={() => navigate(`/interview/${item._id}`)}
                            className="px-3.5 py-1.5 rounded-md border border-border bg-background text-foreground text-xs font-sans uppercase tracking-wider font-medium hover:bg-muted transition"
                          >
                            Continue
                          </button>

                          {/* Overflow Menu with Delete */}
                          <div className="relative" data-overflow-menu>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuId((prev) =>
                                  prev === item._id ? null : item._id
                                );
                              }}
                              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition"
                              title="More options"
                              aria-label="More options"
                              aria-expanded={openMenuId === item._id}
                            >
                              <MoreVertical size={15} />
                            </button>

                            {openMenuId === item._id && (
                              <div className="absolute right-0 top-full mt-1 w-44 bg-card border border-border rounded-md shadow-md py-1 z-20 font-sans">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteInterview(item._id);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-sans uppercase tracking-wider text-destructive hover:bg-muted transition text-left"
                                >
                                  <Trash2 size={13} />
                                  Delete interview
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* EXPIRED GROUP (Time ran out) */}
              {expiredList.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-sans uppercase tracking-wider font-semibold text-foreground">
                      Time ran out ({expiredList.length})
                    </h3>
                  </div>

                  <div className="bg-card border border-border rounded-xl divide-y divide-border overflow-hidden shadow-xs">
                    {expiredList.map((item) => (
                      <div
                        key={item._id}
                        className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition"
                      >
                        {/* Title and metadata */}
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-semibold text-foreground truncate font-sans">
                            {item.title || item.role || "Technical Interview"}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-mono">{formatDossierDate(item.createdAt)}</span>
                            {item.difficulty && (
                              <>
                                <span>•</span>
                                <span className="capitalize font-sans">{item.difficulty}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Status + Actions */}
                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-sans bg-muted text-muted-foreground border border-border">
                            Time ran out
                          </span>

                          <button
                            type="button"
                            disabled={completingExpiredId === item._id}
                            onClick={() => handleSeeExpiredReport(item)}
                            className="px-3.5 py-1.5 rounded-md border border-border bg-background text-foreground text-xs font-sans uppercase tracking-wider font-medium hover:bg-muted transition disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {completingExpiredId === item._id ? "Loading..." : "See report"}
                          </button>

                          {/* Overflow Menu with Delete */}
                          <div className="relative" data-overflow-menu>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuId((prev) =>
                                  prev === item._id ? null : item._id
                                );
                              }}
                              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition"
                              title="More options"
                              aria-label="More options"
                              aria-expanded={openMenuId === item._id}
                            >
                              <MoreVertical size={15} />
                            </button>

                            {openMenuId === item._id && (
                              <div className="absolute right-0 top-full mt-1 w-44 bg-card border border-border rounded-md shadow-md py-1 z-20 font-sans">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteInterview(item._id);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-sans uppercase tracking-wider text-destructive hover:bg-muted transition text-left"
                                >
                                  <Trash2 size={13} />
                                  Delete interview
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* COMPLETED GROUP */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-sans uppercase tracking-wider font-semibold text-foreground">
                    Completed ({completedList.length})
                  </h3>
                  {completedList.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setShowAllCompleted((prev) => !prev)}
                      className="text-xs font-sans text-muted-foreground hover:text-foreground underline underline-offset-2"
                    >
                      {showAllCompleted ? "Show less" : "Show all"}
                    </button>
                  )}
                </div>

                {completedList.length === 0 ? (
                  <div className="bg-card border border-border rounded-xl p-8 text-center space-y-3 shadow-xs">
                    <p className="text-sm font-medium text-foreground font-sans">
                      No completed interviews yet
                    </p>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto font-sans">
                      Complete your first session to unlock performance analytics, STAR ratings, and question feedback.
                    </p>
                  </div>
                ) : (
                  <div className="bg-card border border-border rounded-xl divide-y divide-border overflow-hidden shadow-xs">
                    {visibleCompleted.map((item) => {
                      const score = item.finalReport?.overallScore ?? 0;
                      const band = getScoreBand(score);
                      const isZeroScore = score === 0;

                      return (
                        <div
                          key={item._id}
                          className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition"
                        >
                          {/* Title and metadata */}
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-semibold text-foreground truncate font-sans">
                              {item.title || item.role || "Technical Interview"}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="font-mono">{formatDossierDate(item.createdAt)}</span>
                              {item.difficulty && (
                                <>
                                  <span>•</span>
                                  <span className="capitalize font-sans">{item.difficulty}</span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Completed with score & color band or ended early with reason */}
                          <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
                            {isZeroScore ? (
                              <div className="text-right sm:text-left space-y-0.5">
                                <span className="text-xs font-sans text-muted-foreground font-medium block">
                                  Completed
                                </span>
                                <p className="text-xs font-sans text-muted-foreground leading-normal">
                                  {getEndedEarlyReason(item)}
                                </p>
                              </div>
                            ) : (
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-sans text-muted-foreground font-medium">
                                  Completed
                                </span>
                                <div className="text-right">
                                  <div className="flex items-baseline gap-1 font-mono">
                                    <span className={`text-base font-bold ${band.colorClass}`}>
                                      {score}
                                    </span>
                                    <span className="text-[11px] text-muted-foreground">
                                      /100
                                    </span>
                                  </div>
                                  <span className={`text-[10px] uppercase font-sans tracking-wider ${band.colorClass} block`}>
                                    {band.label}
                                  </span>
                                </div>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => navigate(`/feedback/${item._id}`)}
                              className="px-3.5 py-1.5 rounded-md border border-border bg-background text-foreground text-xs font-sans uppercase tracking-wider font-medium hover:bg-muted transition"
                            >
                              Report
                            </button>

                            {/* Overflow Menu with Delete */}
                            <div className="relative" data-overflow-menu>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenuId((prev) =>
                                    prev === item._id ? null : item._id
                                  );
                                }}
                                className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition"
                                title="More options"
                                aria-label="More options"
                                aria-expanded={openMenuId === item._id}
                              >
                                <MoreVertical size={15} />
                              </button>

                              {openMenuId === item._id && (
                                <div className="absolute right-0 top-full mt-1 w-44 bg-card border border-border rounded-md shadow-md py-1 z-20 font-sans">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteInterview(item._id);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-sans uppercase tracking-wider text-destructive hover:bg-muted transition text-left"
                                  >
                                    <Trash2 size={13} />
                                    Delete interview
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

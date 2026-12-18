import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Loader2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { AxiosError } from "axios";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import ResumeUploadBox from "../components/ResumeUploadBox";
import api from "../services/api";
import { MAX_TEXT_LENGTH } from "../utils/resumeParser";
import { useDelayedLoading } from "../hooks/useDelayedLoading";
import { SetupFullscreenLoading } from "../components/AppSkeletons";

type Difficulty = "easy" | "medium" | "hard";
type InterviewMode = "practice" | "mock";

const DIFFICULTY_OPTIONS: Array<{ value: Difficulty; label: string }> = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const MODE_OPTIONS: Array<{
  value: InterviewMode;
  label: string;
  description: string;
}> = [
  {
    value: "practice",
    label: "Practice",
    description: "Feedback after every answer",
  },
  {
    value: "mock",
    label: "Mock",
    description: "Feedback only at the end",
  },
];

function InterviewSetupPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState("");
  const [roleTouched, setRoleTouched] = useState(false);

  const [jobDescription, setJobDescription] = useState("");
  const [jobDescTouched, setJobDescTouched] = useState(false);

  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [mode, setMode] = useState<InterviewMode>("practice");

  // Retrieve resumeText purely from in-memory navigation state (never localStorage)
  const [resumeText, setResumeText] = useState<string>(() => {
    const navState = location.state as { resumeText?: string } | null;
    return navState?.resumeText || "";
  });

  const [hasSavedResume, setHasSavedResume] = useState<boolean>(() => {
    const navState = location.state as { resumeText?: string } | null;
    return Boolean(navState?.resumeText);
  });

  const [fileName, setFileName] = useState<string>(() => {
    const navState = location.state as { resumeText?: string; fileName?: string } | null;
    if (navState?.fileName) return navState.fileName;
    if (navState?.resumeText) return "Saved Resume";
    return "";
  });

  const [showPasteArea, setShowPasteArea] = useState<boolean>(false);

  // Purge any legacy plaintext resume stored in localStorage on mount
  useEffect(() => {
    localStorage.removeItem("resumeText");
  }, []);

  const isRoleValid = role.trim().length >= 2;
  const showRoleError = roleTouched && !isRoleValid;

  const trimmedJobDescLength = jobDescription.trim().length;
  const isJobDescValid =
    trimmedJobDescLength >= 10 && jobDescription.length <= 10000;
  const showJobDescError = jobDescTouched && trimmedJobDescLength < 10;
  const showJobDescCounter = jobDescription.length > 9000;

  const canSubmit = isRoleValid && isJobDescValid;

  const handleRemoveResume = () => {
    setResumeText("");
    setFileName("");
    setHasSavedResume(false);
  };

  const [loading, setLoading] = useState(false);

  const { showSkeleton: showFullscreenLoading } = useDelayedLoading(loading, {
    delay: 300,
    timeout: 15000,
    timeoutMessage: "This is taking longer than expected",
    retryAction: () => handleCreateInterview(),
  });

  const handleCreateInterview = async () => {
    setRoleTouched(true);
    setJobDescTouched(true);

    if (!role || !jobDescription) {
      toast.error("Please enter the role and job description.", {
        duration: 4000,
      });
      return;
    }

    if (!canSubmit) {
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/interviews", {
        role,
        difficulty,
        jobDescription,
        resumeText,
      });

      const interviewId = response.data.interview._id;

      navigate(`/interview/${interviewId}`);
    } catch (error: unknown) {
      console.error("CREATE INTERVIEW ERROR:", error);
      const axiosError = error as AxiosError<{ message?: string }>;
      const reason =
        axiosError.response?.data?.message ||
        axiosError.message ||
        "Failed to create interview.";

      toast.error(reason, {
        duration: 6000,
        action: {
          label: "Retry",
          onClick: () => handleCreateInterview(),
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Heading */}
        <header className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
            Set up your interview
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Your questions are built from your resume and the job description.
          </p>
        </header>

        {/* Form Card */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateInterview();
          }}
          noValidate
          className="bg-card border border-border rounded-xl p-5 sm:p-8 space-y-6"
        >
          {/* 1. Job Role */}
          <div className="space-y-2">
            <label
              htmlFor="role"
              className="block text-sm font-medium text-foreground"
            >
              Job role
            </label>
            <input
              id="role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              onBlur={() => setRoleTouched(true)}
              placeholder="e.g. Full Stack Developer"
              aria-invalid={showRoleError}
              aria-describedby={showRoleError ? "role-error" : undefined}
              className={`w-full min-h-[44px] bg-card border rounded-md px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-support focus:border-support ${
                showRoleError ? "border-destructive" : "border-border"
              }`}
            />
            {showRoleError && (
              <p
                id="role-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs text-destructive"
              >
                <AlertCircle size={13} className="shrink-0" />
                <span>Please enter a job role (at least 2 characters).</span>
              </p>
            )}
          </div>

          {/* 2. Job Description */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="jobDescription"
                className="block text-sm font-medium text-foreground"
              >
                Job description
              </label>
              {showJobDescCounter && (
                <span
                  className={`font-mono text-xs ${
                    jobDescription.length >= 10000
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }`}
                >
                  {jobDescription.length.toLocaleString()} / 10,000
                </span>
              )}
            </div>

            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              onBlur={() => setJobDescTouched(true)}
              maxLength={10000}
              rows={8}
              placeholder="Paste the job responsibilities, required stack, and seniority expectations..."
              aria-invalid={showJobDescError}
              aria-describedby={
                showJobDescError ? "jobDescription-error" : undefined
              }
              className={`w-full bg-card border rounded-md px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 leading-relaxed resize-y outline-none transition focus:ring-2 focus:ring-support focus:border-support ${
                showJobDescError ? "border-destructive" : "border-border"
              }`}
            />

            {showJobDescError && (
              <p
                id="jobDescription-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs text-destructive"
              >
                <AlertCircle size={13} className="shrink-0" />
                <span>Job description must be at least 10 characters.</span>
              </p>
            )}
          </div>

          {/* 3. Difficulty Segmented Control */}
          <div className="space-y-2">
            <span
              id="difficulty-label"
              className="block text-sm font-medium text-foreground"
            >
              Difficulty
            </span>

            <div
              role="radiogroup"
              aria-labelledby="difficulty-label"
              className="grid grid-cols-3 gap-1.5 p-1 bg-muted border border-border rounded-lg"
            >
              {DIFFICULTY_OPTIONS.map((option) => {
                const isSelected = difficulty === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setDifficulty(option.value)}
                    className={`min-h-[44px] px-3 py-2 rounded-md text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-support ${
                      isSelected
                        ? "bg-card text-foreground border border-border shadow-xs"
                        : "text-muted-foreground border border-transparent hover:text-foreground"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Mode Segmented Control */}
          <div className="space-y-2">
            <span
              id="mode-label"
              className="block text-sm font-medium text-foreground"
            >
              Mode
            </span>

            <div
              role="radiogroup"
              aria-labelledby="mode-label"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 bg-muted border border-border rounded-lg"
            >
              {MODE_OPTIONS.map((option) => {
                const isSelected = mode === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setMode(option.value)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-md text-left transition focus:outline-none focus:ring-2 focus:ring-support ${
                      isSelected
                        ? "bg-card text-foreground border border-border shadow-xs"
                        : "text-muted-foreground border border-transparent hover:text-foreground"
                    }`}
                  >
                    <span className="block text-sm font-medium text-foreground">
                      {option.label}
                    </span>
                    <span className="block text-xs text-muted-foreground mt-0.5 leading-snug">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Resume (Optional) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor={showPasteArea ? "resumeText" : "resume-file-input"}
                className="block text-sm font-medium text-foreground"
              >
                Resume <span className="text-muted-foreground font-normal">(optional)</span>
              </label>

              <button
                type="button"
                onClick={() => setShowPasteArea((prev) => !prev)}
                className="min-h-[44px] inline-flex items-center px-1 text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 transition focus:outline-none focus:ring-2 focus:ring-support rounded"
              >
                {showPasteArea ? "Upload file instead" : "Paste text instead"}
              </button>
            </div>

            {showPasteArea ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Paste plain text</span>
                  <span className="font-mono">
                    {resumeText.length.toLocaleString()} /{" "}
                    {MAX_TEXT_LENGTH.toLocaleString()}
                  </span>
                </div>
                <textarea
                  id="resumeText"
                  value={resumeText}
                  maxLength={MAX_TEXT_LENGTH}
                  onChange={(e) => {
                    const val = e.target.value.slice(0, MAX_TEXT_LENGTH);
                    setResumeText(val);
                    if (val && !fileName) {
                      setFileName("Pasted Resume");
                    }
                  }}
                  placeholder="Paste your resume text here..."
                  rows={6}
                  className="w-full bg-card border border-border rounded-md px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 leading-relaxed resize-y outline-none transition focus:ring-2 focus:ring-support focus:border-support"
                />
              </div>
            ) : (
              <ResumeUploadBox
                resumeText={resumeText}
                fileName={fileName}
                hasSavedResume={hasSavedResume}
                onParsed={(text, parsedName) => {
                  setResumeText(text);
                  setFileName(parsedName);
                  setHasSavedResume(false);
                }}
                onRequestRemove={handleRemoveResume}
                inputId="resume-file-input"
              />
            )}
          </div>

          {/* Calm Info Row */}
          <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-md bg-support-tint border border-border text-xs sm:text-sm text-foreground">
            <Clock size={15} className="text-support shrink-0" />
            <span>20 minutes. Questions adapt to your answers.</span>
          </div>

          {/* Primary Accent CTA */}
          <button
            type="submit"
            disabled={!canSubmit || loading}
            className={`w-full min-h-[44px] px-5 py-3 rounded-md font-sans text-sm font-medium transition flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 ${
              !canSubmit || loading
                ? "bg-accent/50 text-primary-foreground cursor-not-allowed"
                : "bg-accent text-primary-foreground hover:opacity-95 shadow-xs"
            }`}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Starting interview...</span>
              </>
            ) : (
              <>
                <span>Start interview</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </main>

      {/* Full-screen Loading State after 300ms */}
      {loading && showFullscreenLoading && <SetupFullscreenLoading />}
    </div>
  );
}

export default InterviewSetupPage;

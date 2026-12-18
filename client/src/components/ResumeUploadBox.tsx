import React, { useRef, useState } from "react";
import {
  FileText,
  Upload,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { parseResumeFile } from "../utils/resumeParser";

export type ResumeUploadStatus =
  | "idle"
  | "drag-over"
  | "parsing"
  | "parsed"
  | "error";

interface ResumeUploadBoxProps {
  resumeText: string;
  fileName: string;
  hasSavedResume?: boolean;
  onParsed: (text: string, fileName: string) => void;
  onRequestRemove: () => void;
  onStateChange?: (state: ResumeUploadStatus) => void;
  inputId?: string;
}

export default function ResumeUploadBox({
  resumeText,
  fileName,
  hasSavedResume = false,
  onParsed,
  onRequestRemove,
  onStateChange,
  inputId = "resume-file-input",
}: ResumeUploadBoxProps) {
  const [uploadState, setUploadState] = useState<ResumeUploadStatus>(() =>
    resumeText ? "parsed" : "idle"
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [showPreviewText, setShowPreviewText] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateState = (next: ResumeUploadStatus) => {
    setUploadState(next);
    onStateChange?.(next);
  };

  const handleProcessFile = async (file: File) => {
    updateState("parsing");
    setErrorMessage("");
    try {
      const result = await parseResumeFile(file);
      updateState("parsed");
      onParsed(result.text, result.fileName);
      toast.success("Resume parsed successfully in browser.", {
        duration: 4000,
      });
    } catch (err: unknown) {
      updateState("error");
      const message = (err as Error)?.message || "Failed to parse resume.";
      setErrorMessage(message);
      toast.error(message, {
        duration: 6000,
        action: {
          label: "Retry",
          onClick: () => fileInputRef.current?.click(),
        },
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (uploadState !== "parsing") {
      updateState("drag-over");
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (uploadState === "drag-over") {
      updateState(resumeText ? "parsed" : "idle");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) {
      updateState(resumeText ? "parsed" : "idle");
      return;
    }
    handleProcessFile(droppedFile);
  };

  const handleDropzoneKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (uploadState === "parsing") return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="space-y-2.5">
      <input
        id={inputId}
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) {
            handleProcessFile(selected);
          }
        }}
      />

      {resumeText && uploadState !== "parsing" ? (
        <div className="border border-border bg-background rounded-lg p-4 space-y-3">
          {hasSavedResume && (
            <div className="flex items-center justify-between pb-2 border-b border-border text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                Using your saved resume
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] inline-flex items-center px-2 text-xs font-medium text-foreground underline underline-offset-2 hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-support rounded"
              >
                Change
              </button>
            </div>
          )}

          {/* File chip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border border-border rounded-md p-3">
            <div className="flex items-center gap-3 min-w-0">
              <FileText size={18} className="text-foreground shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {fileName || "resume-document"}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                  <span className="text-success font-medium">Parsed</span>
                  <span>·</span>
                  <span>{resumeText.length.toLocaleString()} chars</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3 text-xs font-medium text-foreground hover:bg-muted border border-border rounded-md transition focus:outline-none focus:ring-2 focus:ring-support"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPreviewText(false);
                  onRequestRemove();
                }}
                className="min-h-[44px] px-3 text-xs font-medium text-destructive hover:bg-destructive/10 border border-transparent rounded-md transition focus:outline-none focus:ring-2 focus:ring-support"
              >
                Remove
              </button>
            </div>
          </div>

          {/* Collapsed Preview toggle */}
          <div>
            <button
              type="button"
              onClick={() => setShowPreviewText((prev) => !prev)}
              aria-expanded={showPreviewText}
              className="min-h-[44px] flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition px-1 focus:outline-none focus:ring-2 focus:ring-support rounded"
            >
              {showPreviewText ? (
                <ChevronUp size={14} />
              ) : (
                <ChevronDown size={14} />
              )}
              <span>{showPreviewText ? "Hide preview text" : "Preview text"}</span>
            </button>

            {showPreviewText && (
              <div
                tabIndex={0}
                aria-label="Parsed resume text preview"
                className="mt-2 max-h-48 overflow-y-auto border border-border bg-card rounded-md p-3 font-mono text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap select-text focus:outline-none focus:ring-2 focus:ring-support"
              >
                {resumeText}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop your resume here or choose a file. PDF or DOCX, up to 5 MB."
          onClick={() => {
            if (uploadState !== "parsing") {
              fileInputRef.current?.click();
            }
          }}
          onKeyDown={handleDropzoneKeyDown}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`min-h-[44px] border border-dashed rounded-lg p-6 sm:p-8 flex flex-col items-center justify-center text-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-support ${
            uploadState === "drag-over"
              ? "border-support bg-support-tint"
              : "border-border bg-background hover:bg-muted/40"
          }`}
        >
          {uploadState === "parsing" ? (
            <div className="flex flex-col items-center justify-center py-3 gap-2">
              <Loader2 size={22} className="animate-spin text-support" />
              <p className="text-sm font-medium text-foreground">
                Reading your resume...
              </p>
              <p className="text-xs text-muted-foreground">
                Extracting text directly in your browser
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-support-tint border border-border flex items-center justify-center text-support">
                <Upload size={18} />
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">
                  Drop your resume here or choose a file
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF or DOCX, up to 5 MB.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs text-destructive"
        >
          <AlertCircle size={13} className="shrink-0" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
}

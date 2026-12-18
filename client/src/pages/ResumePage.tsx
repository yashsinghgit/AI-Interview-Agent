import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar";
import ResumeUploadBox, {
  type ResumeUploadStatus,
} from "../components/ResumeUploadBox";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "../components/ui/alert-dialog";

function ResumePage() {
  const navigate = useNavigate();

  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploadStatus, setUploadStatus] = useState<ResumeUploadStatus>("idle");
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);

  // Purge any legacy plaintext resume stored in localStorage on load
  useEffect(() => {
    localStorage.removeItem("resumeText");
  }, []);

  const isParsing = uploadStatus === "parsing";
  const canContinue = Boolean(resumeText) && !isParsing;

  const handleContinue = () => {
    if (!canContinue) return;

    // Pass resume text safely in React Router memory state instead of localStorage
    navigate("/interview/setup", { state: { resumeText, fileName } });
  };

  const handleConfirmRemove = () => {
    setResumeText("");
    setFileName("");
    setUploadStatus("idle");
    setShowRemoveConfirm(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Heading */}
        <header className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
            Your resume
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Your questions are built from it. It is read in your browser and
            only the text is sent when you start an interview.
          </p>
        </header>

        {/* Upload Card */}
        <section className="bg-card border border-border rounded-xl p-5 sm:p-8 space-y-6">
          <ResumeUploadBox
            resumeText={resumeText}
            fileName={fileName}
            onParsed={(text, parsedFileName) => {
              setResumeText(text);
              setFileName(parsedFileName);
            }}
            onRequestRemove={() => setShowRemoveConfirm(true)}
            onStateChange={setUploadStatus}
            inputId="resume-upload"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <Link
              to="/interview/setup"
              className="min-h-[44px] inline-flex items-center text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition focus:outline-none focus:ring-2 focus:ring-support rounded px-1 -ml-1"
            >
              Skip, I&apos;ll paste it later
            </Link>

            <button
              type="button"
              onClick={handleContinue}
              disabled={!canContinue}
              className={`min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-md font-sans text-sm font-medium border transition flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 ${
                !canContinue
                  ? "border-border bg-muted text-foreground/75 cursor-not-allowed"
                  : "border-transparent bg-accent text-primary-foreground hover:opacity-95 shadow-xs"
              }`}
            >
              <span>Continue to interview setup</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      </main>

      {/* Existing AlertDialog for Remove */}
      <AlertDialog open={showRemoveConfirm} onOpenChange={setShowRemoveConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove uploaded resume?</AlertDialogTitle>
            <AlertDialogDescription>
              This clears the extracted text from this page. You can upload a
              file again or paste your resume during interview setup.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              autoFocus
              onClick={() => setShowRemoveConfirm(false)}
            >
              Keep resume
            </AlertDialogCancel>
            <AlertDialogAction isDestructive onClick={handleConfirmRemove}>
              Remove resume
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default ResumePage;

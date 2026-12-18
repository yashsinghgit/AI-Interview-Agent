import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { AxiosError } from "axios";
import { toast } from "sonner";
import AuthLayout from "../components/AuthLayout";
import api from "../services/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const trimmedEmail = email.trim();
  const emailValidationError = !trimmedEmail
    ? "Please enter your email address."
    : !EMAIL_REGEX.test(trimmedEmail)
      ? "Enter a valid email address."
      : "";

  const showEmailError = emailTouched && Boolean(emailValidationError);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading) return;

    setEmailTouched(true);
    setErrorMessage("");

    if (emailValidationError) {
      return;
    }

    try {
      setLoading(true);
      setSuccessMessage("");

      const response = await api.post("/forgot-password", {
        email: trimmedEmail,
      });

      setSuccessMessage(
        response.data.message ||
          "If an account with that email exists, a password reset link has been sent."
      );
    } catch (err) {
      console.error("Forgot password error:", err);
      const axiosError = err as AxiosError<{ message?: string }>;
      const msg =
        axiosError.response?.data?.message ||
        "Unable to process your request. Please try again later.";
      setErrorMessage(msg);
      if (!axiosError.response) {
        toast.error("Unable to connect. Please check your internet connection.", {
          duration: 6000,
          action: {
            label: "Retry",
            onClick: () => handleSubmit(),
          },
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {successMessage ? (
        <div className="space-y-6">
          <div className="w-11 h-11 rounded-full bg-support-tint border border-border flex items-center justify-center text-support">
            <CheckCircle2 size={20} />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
              Check your email
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {successMessage}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSuccessMessage("");
                setEmail("");
                setEmailTouched(false);
              }}
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 border border-border bg-card text-foreground rounded-md text-sm font-medium hover:bg-muted transition focus:outline-none focus:ring-2 focus:ring-support"
            >
              Try another email
            </button>

            <Link
              to="/login"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-accent text-primary-foreground rounded-md text-sm font-medium hover:opacity-95 transition focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
            >
              <ArrowLeft size={15} />
              <span>Back to log in</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
              Reset your password
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Enter your account email and we will send you a password reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 bg-destructive/5 border border-destructive/30 rounded-md text-sm text-destructive"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEmailTouched(true)}
                disabled={loading}
                aria-invalid={showEmailError}
                aria-describedby={showEmailError ? "forgot-email-error" : undefined}
                className={`w-full min-h-[44px] bg-card border rounded-md px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-support focus:border-support disabled:opacity-60 ${
                  showEmailError ? "border-destructive" : "border-border"
                }`}
              />

              {showEmailError && (
                <p
                  id="forgot-email-error"
                  role="alert"
                  className="text-xs text-destructive"
                >
                  {emailValidationError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] bg-accent text-primary-foreground font-medium text-sm py-2.5 px-5 rounded-md hover:opacity-95 transition shadow-xs focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Sending link...</span>
                </>
              ) : (
                "Send reset link"
              )}
            </button>

            <div className="pt-1">
              <Link
                to="/login"
                className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition focus:outline-none focus:ring-2 focus:ring-support rounded px-1 -ml-1"
              >
                <ArrowLeft size={15} />
                <span>Back to log in</span>
              </Link>
            </div>
          </form>
        </div>
      )}
    </AuthLayout>
  );
}

export default ForgotPasswordPage;

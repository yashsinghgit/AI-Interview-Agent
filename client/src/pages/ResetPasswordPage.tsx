import React, { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { AxiosError } from "axios";
import { toast } from "sonner";
import AuthLayout from "../components/AuthLayout";
import api from "../services/api";

function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const passwordError = !password
    ? "Please enter a new password."
    : password.length < 6
      ? "Password must be at least 6 characters long."
      : password.length > 128
        ? "Password must not exceed 128 characters."
        : "";

  const confirmError = !confirmPassword
    ? "Please confirm your new password."
    : confirmPassword !== password
      ? "Passwords do not match."
      : "";

  const showPasswordError = passwordTouched && Boolean(passwordError);
  const showConfirmError = confirmTouched && Boolean(confirmError);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading) return;

    setPasswordTouched(true);
    setConfirmTouched(true);
    setErrorMessage("");

    if (!token) {
      setErrorMessage("Reset token is missing or invalid.");
      return;
    }

    if (passwordError || confirmError) {
      return;
    }

    try {
      setLoading(true);

      await api.post(`/reset-password/${token}`, {
        password,
      });

      setSuccess(true);
    } catch (err) {
      console.error("Reset password error:", err);
      const axiosError = err as AxiosError<{ message?: string }>;
      const msg =
        axiosError.response?.data?.message ||
        "Failed to reset password. The link may have expired or is invalid.";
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
      {success ? (
        <div className="space-y-6">
          <div className="w-11 h-11 rounded-full bg-support-tint border border-border flex items-center justify-center text-support">
            <CheckCircle2 size={20} />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
              Password updated
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Your password has been updated and existing sessions have been signed out. You can log in with your new password.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-accent text-primary-foreground rounded-md text-sm font-medium hover:opacity-95 transition focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
          >
            Log in
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
              Set a new password
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Enter and confirm your new password below.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 bg-destructive/5 border border-destructive/30 rounded-md text-sm text-destructive space-y-2"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>

                {errorMessage.toLowerCase().includes("expired") && (
                  <div>
                    <Link
                      to="/forgot-password"
                      className="min-h-[44px] inline-flex items-center text-xs font-medium text-foreground underline underline-offset-2 hover:opacity-80"
                    >
                      Request a new password reset link
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* New Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground"
              >
                New password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setPasswordTouched(true)}
                  disabled={loading}
                  aria-invalid={showPasswordError}
                  aria-describedby={
                    showPasswordError ? "reset-password-error" : undefined
                  }
                  className={`w-full min-h-[44px] bg-card border rounded-md px-3.5 py-2.5 pr-12 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-support focus:border-support disabled:opacity-60 ${
                    showPasswordError ? "border-destructive" : "border-border"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground transition focus:outline-none focus:ring-2 focus:ring-support rounded-md"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {showPasswordError && (
                <p
                  id="reset-password-error"
                  role="alert"
                  className="text-xs text-destructive"
                >
                  {passwordError}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-foreground"
              >
                Confirm new password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onBlur={() => setConfirmTouched(true)}
                  disabled={loading}
                  aria-invalid={showConfirmError}
                  aria-describedby={
                    showConfirmError ? "reset-confirm-error" : undefined
                  }
                  className={`w-full min-h-[44px] bg-card border rounded-md px-3.5 py-2.5 pr-12 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-support focus:border-support disabled:opacity-60 ${
                    showConfirmError ? "border-destructive" : "border-border"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground transition focus:outline-none focus:ring-2 focus:ring-support rounded-md"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {showConfirmError && (
                <p
                  id="reset-confirm-error"
                  role="alert"
                  className="text-xs text-destructive"
                >
                  {confirmError}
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
                  <span>Updating password...</span>
                </>
              ) : (
                "Reset password"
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

export default ResetPasswordPage;

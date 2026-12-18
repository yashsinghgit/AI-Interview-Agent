import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { AxiosError } from "axios";
import { toast } from "sonner";
import AuthLayout from "../components/AuthLayout";
import api from "../services/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showResend, setShowResend] = useState(false);
  const [inlineError, setInlineError] = useState("");

  const trimmedEmail = username.trim();
  const emailValidationError = !trimmedEmail
    ? "Please enter your email address."
    : !EMAIL_REGEX.test(trimmedEmail)
      ? "Enter a valid email address."
      : "";
  const passwordValidationError = !password ? "Please enter your password." : "";

  const showEmailError = emailTouched && Boolean(emailValidationError);
  const showPasswordError = passwordTouched && Boolean(passwordValidationError);

  // Resend verification email
  async function handleResendVerification() {
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailTouched(true);
      toast.error("Please enter a valid email first.", { duration: 4000 });
      return;
    }

    if (resending) return;

    try {
      setResending(true);
      const response = await api.post("/resend-verification", {
        email: username,
      });

      const data = response.data;

      if (response.status >= 200 && response.status < 300) {
        toast.success(
          data.message || "Verification email sent. Please check your inbox.",
          { duration: 4000 }
        );
      } else {
        toast(data.message, { duration: 4000 });
      }
    } catch (error) {
      console.error("Resend verification error:", error);
      const axiosError = error as AxiosError<{ message?: string }>;
      const reason =
        axiosError.response?.data?.message ||
        "Failed to resend verification email. Please try again later.";
      toast.error(reason, {
        duration: 6000,
        action: {
          label: "Retry",
          onClick: () => handleResendVerification(),
        },
      });
    } finally {
      setResending(false);
    }
  }

  async function handleLogin(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (loading) return;

    setEmailTouched(true);
    setPasswordTouched(true);
    setInlineError("");

    if (emailValidationError || passwordValidationError) {
      return;
    }

    try {
      setLoading(true);
      setShowResend(false);

      const response = await api.post("/login", {
        email: username,
        password,
      });

      const data = response.data;

      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (error) {
      console.error(error);

      const axiosError = error as AxiosError<{
        message?: string;
      }>;

      localStorage.removeItem("token");

      const status = axiosError.response?.status;

      if (!axiosError.response) {
        const networkMsg = "Unable to connect. Please check your internet connection.";
        setInlineError(networkMsg);
        toast.error(networkMsg, {
          duration: 6000,
          action: {
            label: "Retry",
            onClick: () => handleLogin(),
          },
        });
        return;
      }

      if (status === 401) {
        const msg = "Wrong email or password.";
        setInlineError(msg);
        toast.error(msg, { duration: 5000 });
        return;
      }

      if (status === 403) {
        const msg = "Verify your email first";
        setInlineError(msg);
        setShowResend(true);
        toast.error(msg, { duration: 5000 });
        return;
      }

      if (status === 429) {
        const msg = "Too many attempts. Try again in a few minutes.";
        setInlineError(msg);
        toast.error(msg, { duration: 6000 });
        return;
      }

      const reason =
        axiosError.response?.data?.message ||
        axiosError.message ||
        "Login failed. Please check your credentials.";

      setInlineError(reason);
      toast.error(reason, {
        duration: 6000,
        action: {
          label: "Retry",
          onClick: () => handleLogin(),
        },
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-8">
        {/* Heading */}
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
            Log in
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Pick up where you left off.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} noValidate className="space-y-5">
          {inlineError && (
            <div
              role="alert"
              className="p-3.5 rounded-md border border-destructive/30 bg-destructive/5 text-sm text-destructive space-y-2"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{inlineError}</span>
              </div>

              {showResend && (
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={resending}
                  className="min-h-[44px] inline-flex items-center px-3 py-1.5 rounded-md border border-border bg-card text-foreground text-xs font-medium hover:bg-muted transition focus:outline-none focus:ring-2 focus:ring-support disabled:opacity-60"
                >
                  {resending ? "Sending..." : "Resend verification email"}
                </button>
              )}
            </div>
          )}

          {/* Email */}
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
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (inlineError) setInlineError("");
              }}
              onBlur={() => setEmailTouched(true)}
              disabled={loading}
              aria-invalid={showEmailError}
              aria-describedby={showEmailError ? "login-email-error" : undefined}
              className={`w-full min-h-[44px] bg-card border rounded-md px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-support focus:border-support disabled:opacity-60 ${
                showEmailError ? "border-destructive" : "border-border"
              }`}
            />

            {showEmailError && (
              <p
                id="login-email-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {emailValidationError}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground"
              >
                Password
              </label>

              <Link
                to="/forgot-password"
                className="min-h-[44px] inline-flex items-center text-xs font-medium text-muted-foreground hover:text-foreground underline underline-offset-2 transition focus:outline-none focus:ring-2 focus:ring-support rounded px-1 -mr-1"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (inlineError) setInlineError("");
                }}
                onBlur={() => setPasswordTouched(true)}
                disabled={loading}
                aria-invalid={showPasswordError}
                aria-describedby={
                  showPasswordError ? "login-password-error" : undefined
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
                id="login-password-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {passwordValidationError}
              </p>
            )}
          </div>

          {/* Primary Accent CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] bg-accent text-primary-foreground py-2.5 px-5 rounded-md text-sm font-medium hover:opacity-95 transition shadow-xs focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Logging in...</span>
              </>
            ) : (
              "Log in"
            )}
          </button>

          {/* Register link */}
          <p className="text-sm text-muted-foreground pt-1">
            New here?{" "}
            <Link
              to="/register"
              className="font-medium text-foreground underline underline-offset-4 hover:opacity-80 transition focus:outline-none focus:ring-2 focus:ring-support rounded"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;

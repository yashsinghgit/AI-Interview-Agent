import axios from "axios";
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Mail, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import AuthLayout from "../components/AuthLayout";
import api from "../services/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function maskEmail(rawEmail: string): string {
  const parts = rawEmail.trim().split("@");
  if (parts.length !== 2) return rawEmail;
  const [local, domain] = parts;
  const firstChar = local.slice(0, 1) || "*";
  return `${firstChar}***@${domain}`;
}

function getPasswordStrength(pw: string): {
  label: string;
  colorClass: string;
} {
  if (!pw) {
    return { label: "Minimum 6 characters", colorClass: "text-muted-foreground" };
  }
  if (pw.length < 6) {
    return {
      label: `Too short (${pw.length}/6 characters minimum)`,
      colorClass: "text-destructive",
    };
  }
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) {
    return {
      label: "Weak — add numbers or mix uppercase and lowercase",
      colorClass: "text-warning",
    };
  }
  if (score <= 3) {
    return { label: "Good password", colorClass: "text-foreground" };
  }
  return { label: "Strong password", colorClass: "text-support" };
}

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [nameTouched, setNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Post-registration verification view state
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [emailSent, setEmailSent] = useState<boolean>(true);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  const nameError = !trimmedName
    ? "Please enter your full name."
    : trimmedName.length < 2
      ? "Name must be at least 2 characters."
      : trimmedName.length > 100
        ? "Name must not exceed 100 characters."
        : "";

  const emailError = !trimmedEmail
    ? "Please enter your email address."
    : !EMAIL_REGEX.test(trimmedEmail)
      ? "Enter a valid email address."
      : trimmedEmail.length > 255
        ? "Email must not exceed 255 characters."
        : "";

  const passwordError = !password
    ? "Please create a password."
    : password.length < 6
      ? "Password must be at least 6 characters."
      : password.length > 128
        ? "Password must not exceed 128 characters."
        : "";

  const confirmError = !confirmPassword
    ? "Please confirm your password."
    : confirmPassword !== password
      ? "Passwords do not match."
      : "";

  const showNameError = nameTouched && Boolean(nameError);
  const showEmailError = emailTouched && Boolean(emailError);
  const showPasswordError = passwordTouched && Boolean(passwordError);
  const showConfirmError = confirmTouched && Boolean(confirmError);

  const strength = getPasswordStrength(password);

  async function handleRegister(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (loading) return;

    setNameTouched(true);
    setEmailTouched(true);
    setPasswordTouched(true);
    setConfirmTouched(true);

    if (nameError || emailError || passwordError || confirmError) {
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/register", {
        name,
        email,
        password,
      });

      const wasEmailSent = response.data?.emailSent !== false;
      setRegisteredEmail(trimmedEmail);
      setEmailSent(wasEmailSent);
      setResendCooldown(wasEmailSent ? 30 : 0);
    } catch (error) {
      console.error("Registration error:", error);

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const backendMessage = error.response?.data?.message;

        let reason = "Registration failed. Please try again.";

        switch (status) {
          case 400:
            reason =
              typeof backendMessage === "string"
                ? backendMessage
                : "Please check your input details.";
            break;

          case 401:
            reason = "Your session is invalid. Please try again.";
            break;

          case 409:
            reason =
              typeof backendMessage === "string"
                ? backendMessage
                : "An account with this email already exists. Please log in.";
            break;

          case 429:
            reason = "Too many requests. Please try again later.";
            break;

          case 500:
            reason = "Something went wrong on our server. Please try again later.";
            break;

          default:
            reason =
              typeof backendMessage === "string"
                ? backendMessage
                : "Registration failed. Please try again.";
        }

        toast.error(reason, {
          duration: 6000,
          action: {
            label: "Retry",
            onClick: () => handleRegister(),
          },
        });
      } else {
        toast.error("Unable to connect. Please check your internet connection.", {
          duration: 6000,
          action: {
            label: "Retry",
            onClick: () => handleRegister(),
          },
        });
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResendEmail() {
    if (!registeredEmail || resendCooldown > 0 || resending) return;

    try {
      setResending(true);
      await api.post("/resend-verification", { email: registeredEmail });
      setEmailSent(true);
      setResendCooldown(30);
      toast.success("Verification email sent.", { duration: 4000 });
    } catch (error) {
      console.error("Resend verification error:", error);
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Unable to resend verification email."
        : "Unable to connect. Please check your internet connection.";
      toast.error(message, {
        duration: 6000,
        action: {
          label: "Retry",
          onClick: () => handleResendEmail(),
        },
      });
    } finally {
      setResending(false);
    }
  }

  if (registeredEmail) {
    return (
      <AuthLayout>
        <div className="space-y-6">
          <div className="w-11 h-11 rounded-full bg-support-tint border border-border flex items-center justify-center text-support">
            <Mail size={20} />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
              Check your email
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {emailSent
                ? `We sent a verification link to ${maskEmail(registeredEmail)}.`
                : "We couldn't send the email. Resend it."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleResendEmail}
              disabled={resendCooldown > 0 || resending}
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-md border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition focus:outline-none focus:ring-2 focus:ring-support disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {resending
                ? "Sending..."
                : resendCooldown > 0
                  ? `Resend email (${resendCooldown}s)`
                  : "Resend email"}
            </button>

            <Link
              to="/login"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-accent text-primary-foreground text-sm font-medium hover:opacity-95 transition focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
            >
              <ArrowLeft size={15} />
              <span>Back to log in</span>
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="space-y-8">
        {/* Heading */}
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
            Create your account
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Practice interviews tailored to your resume and target role.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} noValidate className="space-y-5">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-foreground"
            >
              Full name
            </label>

            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setNameTouched(true)}
              disabled={loading}
              aria-invalid={showNameError}
              aria-describedby={showNameError ? "register-name-error" : undefined}
              className={`w-full min-h-[44px] bg-card border rounded-md px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-support focus:border-support disabled:opacity-60 ${
                showNameError ? "border-destructive" : "border-border"
              }`}
            />

            {showNameError && (
              <p
                id="register-name-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {nameError}
              </p>
            )}
          </div>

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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmailTouched(true)}
              disabled={loading}
              aria-invalid={showEmailError}
              aria-describedby={showEmailError ? "register-email-error" : undefined}
              className={`w-full min-h-[44px] bg-card border rounded-md px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition focus:ring-2 focus:ring-support focus:border-support disabled:opacity-60 ${
                showEmailError ? "border-destructive" : "border-border"
              }`}
            />

            {showEmailError && (
              <p
                id="register-email-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {emailError}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-foreground"
            >
              Password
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
                aria-describedby="register-password-strength"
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

            {showPasswordError ? (
              <p
                id="register-password-strength"
                role="alert"
                className="text-xs text-destructive"
              >
                {passwordError}
              </p>
            ) : (
              <p
                id="register-password-strength"
                className={`text-xs ${strength.colorClass}`}
                aria-live="polite"
              >
                {strength.label}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-foreground"
            >
              Confirm password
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
                  showConfirmError ? "register-confirm-error" : undefined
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
                id="register-confirm-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {confirmError}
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
                <span>Creating account...</span>
              </>
            ) : (
              "Create account"
            )}
          </button>

          {/* Login link */}
          <p className="text-sm text-muted-foreground pt-1">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-foreground underline underline-offset-4 hover:opacity-80 transition focus:outline-none focus:ring-2 focus:ring-support rounded"
            >
              Log in
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
}

export default RegisterPage;

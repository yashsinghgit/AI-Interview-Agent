import { useNavigate, Link, useLocation } from "react-router-dom";
import { Plus } from "lucide-react";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthenticated = Boolean(localStorage.getItem("token"));

  const handleHowItWorks = () => {
    if (window.location.pathname === "/") {
      document
        .getElementById("how-it-works")
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#how-it-works");
    }
  };

  const handleSampleReport = () => {
    if (window.location.pathname === "/") {
      document
        .getElementById("sample-report")
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#sample-report");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="bg-[var(--card)] border-b border-[var(--border)] sticky top-0 z-30 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex justify-between items-center">
        {/* Logo */}
        <Link
          to={isAuthenticated ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <div className="w-7 h-7 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-mono font-bold text-xs tracking-tighter">
            AI
          </div>

          <span className="font-display text-xl text-[var(--foreground)] tracking-tight font-normal">
            InterviewAI
          </span>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-4 sm:gap-6">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={`text-xs font-sans font-medium transition ${
                  location.pathname === "/dashboard"
                    ? "text-[var(--foreground)] font-semibold"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                Dashboard
              </Link>

              <Link
                to="/resume"
                className={`text-xs font-sans font-medium transition ${
                  location.pathname === "/resume"
                    ? "text-[var(--foreground)] font-semibold"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                Resume
              </Link>

              <Link
                to="/profile"
                className={`text-xs font-sans font-medium transition ${
                  location.pathname === "/profile"
                    ? "text-[var(--foreground)] font-semibold"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                Profile
              </Link>

              {/* Outline New Interview action in header (not needed on setup page) */}
              {location.pathname !== "/interview/setup" && (
                <Link
                  to="/interview/setup"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-transparent text-[var(--foreground)] text-xs font-sans font-medium hover:bg-[var(--muted)] transition focus:outline-none focus:ring-2 focus:ring-[var(--border)]"
                >
                  <Plus size={13} />
                  <span>New interview</span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="text-xs font-sans font-medium text-[var(--muted-foreground)] hover:text-[var(--destructive)] transition ml-1"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleHowItWorks}
                className="hidden sm:block text-xs font-sans font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition cursor-pointer"
              >
                How it works
              </button>

              <button
                type="button"
                onClick={handleSampleReport}
                className="hidden sm:block text-xs font-sans font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition cursor-pointer"
              >
                Sample report
              </button>

              <Link
                to="/login"
                className="text-xs font-sans font-medium text-[var(--foreground)] hover:text-[var(--accent)] transition"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2 text-xs font-sans font-medium hover:opacity-95 transition shadow-xs focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                Start free
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
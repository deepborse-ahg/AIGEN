import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import ParticleField from "../components/home/ParticleField";
import AppShell from "../components/layout/AppShell";
import {
  clearStoredAuth,
  getStoredAuth,
  loginWithGoogle,
  loginUser,
  redirectByRole
} from "../services/authService";

const roleCards = [
  {
    role: "User",
    description: "Book services, negotiate with technicians, and track jobs in one place."
  },
  {
    role: "Technician",
    description: "Review requests, manage active jobs, and respond to customers in real time."
  },
  {
    role: "Admin",
    description: "Monitor marketplace operations, approvals, users, and booking health."
  }
];

function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const googleButtonRef = useRef(null);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const redirectTo = useMemo(() => location.state?.redirectTo ?? null, [location.state]);

  useEffect(() => {
    const auth = getStoredAuth();
    if (!auth?.token) {
      return;
    }

    if (redirectTo) {
      if (auth.user.role === "user") {
        navigate(redirectTo, { replace: true });
      } else {
        redirectByRole(auth).catch((error) => {
          console.error("Redirection failed:", error);
          setErrorMessage("Redirection failed. Please try logging in again.");
          clearStoredAuth();
        });
      }
      return;
    }

    redirectByRole(auth).then((path) => {
      navigate(path, { replace: true });
    }).catch((error) => {
      console.error("Redirection failed:", error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        clearStoredAuth();
        setErrorMessage("Your session has expired. Please log in again.");
      } else {
        setErrorMessage("Unable to redirect to your dashboard. Please try again.");
      }
    });
  }, [navigate, redirectTo]);

  useEffect(() => {
    if (!googleClientId || !googleButtonRef.current) {
      return;
    }

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response?.credential) {
            return;
          }

          setIsGoogleSubmitting(true);
          setErrorMessage("");

          try {
            const session = await loginWithGoogle(response.credential);
            if (redirectTo && session.user.role === "user") {
              navigate(redirectTo, { replace: true });
              return;
            }
            const path = await redirectByRole(session);
            navigate(path, { replace: true });
          } catch (error) {
            setErrorMessage(error.response?.data?.message ?? error.message ?? "Google login failed.");
            setIsGoogleSubmitting(false);
          }
        }
      });

      googleButtonRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "continue_with",
        shape: "pill"
      });
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    document.body.appendChild(script);

    return () => {
      script.onload = null;
    };
  }, [googleClientId, navigate, redirectTo]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const session = await loginUser(formData);
      if (redirectTo && session.user.role === "user") {
        navigate(redirectTo, { replace: true });
        return;
      }

      const path = await redirectByRole(session);
      navigate(path, { replace: true });
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? error.message ?? "Unable to log in right now.");
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <section className="relative isolate flex min-h-[calc(100vh-96px)] items-center px-4 py-12 sm:px-6 lg:px-8">
        <ParticleField />

        <div className="mx-auto grid w-full max-w-6xl gap-6 xl:grid-cols-[0.9fr_1.1fr] relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel p-6 relative overflow-hidden group"
          >
            <div className="absolute top-0 left-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
               <div className="w-48 h-48 rounded-full bg-brand-cyan blur-3xl"></div>
            </div>
            <div className="relative glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 sm:p-8 h-full z-10">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Role Login</p>
              <h1 className="mt-4 font-display text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl tracking-tight">
                One secure entry point for the whole platform.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-text-muted">
                Sign in with your assigned account and GEN-SERV will route you into the
                correct product experience automatically.
              </p>

              <div className="mt-10 space-y-4">
                {roleCards.map((card) => (
                  <div
                    key={card.role}
                    className="rounded-2xl border border-black/5 dark:border-white/5 bg-white/[0.02] p-5 transition hover:bg-white/[0.04]"
                  >
                    <p className="text-sm font-semibold text-gray-900 dark:text-white tracking-tight">{card.role}</p>
                    <p className="mt-2 text-sm leading-relaxed text-text-subtle">{card.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel p-6 relative overflow-hidden group"
          >
            <div className="absolute bottom-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
               <div className="w-48 h-48 rounded-full bg-brand-indigo blur-3xl"></div>
            </div>
            <div className="relative glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 sm:p-8 h-full z-10">
              <div className="flex items-center justify-between gap-4 border-b border-black/5 dark:border-white/5 pb-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-indigo">
                    Authentication
                  </p>
                  <h2 className="mt-3 text-3xl font-display font-bold text-gray-900 dark:text-white tracking-tight">Login</h2>
                </div>
                <Link
                  to="/"
                  className="glass-button px-5 py-2 text-sm font-semibold text-text-main"
                >
                  Back home
                </Link>
              </div>

              <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] px-5 py-4 text-sm text-text-muted">
                  New user?{" "}
                  <Link to="/register" className="font-semibold text-brand-cyan hover:text-gray-900 dark:text-white transition-colors">
                    Sign up here
                  </Link>
                </div>
                <div className="rounded-xl border border-black/5 dark:border-white/5 bg-white/[0.02] px-5 py-4 text-sm text-text-muted">
                  New technician?{" "}
                  <Link to="/technician/register" className="font-semibold text-brand-indigo hover:text-gray-900 dark:text-white transition-colors">
                    Register here
                  </Link>
                </div>
                {redirectTo ? (
                  <div className="rounded-xl border border-brand-indigo/30 bg-brand-indigo/10 px-5 py-4 text-sm text-gray-900 dark:text-white shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                    Login with a user account to continue your booking flow.
                  </div>
                ) : null}

                <div>
                  <label htmlFor="email" className="mb-3 block text-sm font-semibold text-text-main">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your account email"
                    className="glass-input w-full"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="mb-3 block text-sm font-semibold text-text-main">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="glass-input w-full"
                  />
                </div>

                {errorMessage ? (
                  <div className="rounded-xl border border-status-error/20 bg-status-error/10 px-5 py-4 text-sm text-status-error shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                    {errorMessage}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="glass-button w-full px-8 py-4 text-sm font-semibold text-text-main shadow-glow disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Signing in..." : "Login"}
                </button>

                {googleClientId ? (
                  <div className="space-y-4 pt-4 border-t border-black/5 dark:border-white/5">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-text-subtle text-center">Or continue with</p>
                    <div className="flex min-h-[44px] items-center justify-center">
                      {isGoogleSubmitting ? (
                        <span className="text-sm text-text-muted">Signing in with Google...</span>
                      ) : (
                        <div ref={googleButtonRef} className="opacity-90 hover:opacity-100 transition-opacity" />
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-status-warning/30 bg-status-warning/10 px-5 py-4 text-sm text-status-warning mt-4">
                    Google login is not configured yet. Add <code>VITE_GOOGLE_CLIENT_ID</code>.
                  </div>
                )}
              </form>
            </div>
          </motion.div>
        </div>
      </section>
    </AppShell>
  );
}

export default LoginPage;

import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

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
        // If they are redirected to a user-specific page but are logged in as admin/tech,
        // we should still redirect them to their respective app.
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
      // We only clear auth if it's likely a session issue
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

        <div className="mx-auto grid w-full max-w-6xl gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
            <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.28em] text-brand-blue">Role Login</p>
              <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl">
                One secure entry point for the whole platform.
              </h1>
              <p className="mt-4 text-base leading-8 text-slate-300">
                Sign in with your assigned account and GEN-SERV will route you into the
                correct product experience automatically.
              </p>

              <div className="mt-8 space-y-4">
                {roleCards.map((card) => (
                  <div
                    key={card.role}
                    className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-4"
                  >
                    <p className="text-sm font-semibold text-white">{card.role}</p>
                    <p className="mt-2 text-sm leading-7 text-slate-400">{card.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
            <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-brand-blue">
                    Authentication
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold text-white">Login</h2>
                </div>
                <Link
                  to="/"
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition duration-300 hover:bg-white/10"
                >
                  Back home
                </Link>
              </div>

              <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                <div className="rounded-[22px] border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                  New user?{" "}
                  <Link to="/register" className="font-semibold text-brand-blue">
                    Sign up here
                  </Link>
                </div>
                <div className="rounded-[22px] border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                  New technician?{" "}
                  <Link to="/technician/register" className="font-semibold text-brand-blue">
                    Register here
                  </Link>
                </div>
                {redirectTo ? (
                  <div className="rounded-[22px] border border-brand-blue/20 bg-brand-blue/10 px-4 py-3 text-sm text-sky-100">
                    Login with a user account to continue your booking flow.
                  </div>
                ) : null}

                <div>
                  <label htmlFor="email" className="mb-3 block text-sm font-semibold text-white">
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
                    className="w-full rounded-[24px] border border-white/10 bg-white/5 px-5 py-4 text-white outline-none transition duration-300 placeholder:text-slate-500 focus:border-brand-blue/50"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="mb-3 block text-sm font-semibold text-white">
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
                    className="w-full rounded-[24px] border border-white/10 bg-white/5 px-5 py-4 text-white outline-none transition duration-300 placeholder:text-slate-500 focus:border-brand-blue/50"
                  />
                </div>

                {errorMessage ? (
                  <div className="rounded-[22px] border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                    {errorMessage}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue px-7 py-4 text-sm font-semibold text-white shadow-glow transition duration-300 hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {isSubmitting ? "Signing in..." : "Login"}
                </button>

                {googleClientId ? (
                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Or continue with</p>
                    <div className="flex min-h-[44px] items-center">
                      {isGoogleSubmitting ? (
                        <span className="text-sm text-slate-300">Signing in with Google...</span>
                      ) : (
                        <div ref={googleButtonRef} />
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[22px] border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
                    Google login is not configured yet. Add <code>VITE_GOOGLE_CLIENT_ID</code> in client `.env` and <code>GOOGLE_CLIENT_ID</code> in server `.env`.
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

export default LoginPage;

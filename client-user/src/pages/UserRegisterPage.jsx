import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import AppShell from "../components/layout/AppShell";
import ParticleField from "../components/home/ParticleField";
import { registerUserAccount, redirectByRole } from "../services/authService";

function UserRegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    address: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const session = await registerUserAccount(formData);
      setSuccessMessage("Account created successfully! Redirecting...");
      const path = await redirectByRole(session);
      
      setTimeout(() => {
        navigate(path, { replace: true });
      }, 1500);
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Unable to create account right now.");
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <section className="relative isolate min-h-[calc(100vh-96px)] flex items-center mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <ParticleField />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel w-full p-6 relative overflow-hidden group z-10"
        >
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
             <div className="w-48 h-48 rounded-full bg-brand-cyan blur-3xl"></div>
          </div>
          <div className="relative glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 sm:p-10 z-10">
            <div className="flex items-center justify-between gap-4 border-b border-black/5 dark:border-white/5 pb-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">User Signup</p>
                <h1 className="mt-3 font-display text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Create your account</h1>
              </div>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="glass-button px-5 py-2 text-sm font-semibold text-text-main hover:bg-black/10 dark:bg-white/10"
              >
                Back
              </button>
            </div>

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="mb-3 block text-sm font-semibold text-text-main">Name</label>
                <input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="glass-input w-full"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-3 block text-sm font-semibold text-text-main">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="glass-input w-full"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-3 block text-sm font-semibold text-text-main">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                  className="glass-input w-full"
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div>
                <label htmlFor="address" className="mb-3 block text-sm font-semibold text-text-main">Address (optional)</label>
                <input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="Enter your address"
                />
              </div>

              {errorMessage ? (
                <div className="rounded-xl border border-status-error/20 bg-status-error/10 px-5 py-4 text-sm text-status-error shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                  {errorMessage}
                </div>
              ) : null}

              {successMessage ? (
                <div className="rounded-xl border border-status-success/30 bg-status-success/10 px-5 py-4 text-sm text-status-success shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                  {successMessage}
                </div>
              ) : null}

              <div className="pt-4 border-t border-black/5 dark:border-white/5 space-y-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="glass-button w-full px-8 py-4 text-sm font-semibold text-text-main shadow-glow disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Creating account..." : "Create Account"}
                </button>

                <p className="text-sm text-text-muted text-center">
                  Already have an account?{" "}
                  <Link to="/login" className="font-semibold text-brand-cyan hover:text-gray-900 dark:text-white transition-colors">Login</Link>
                </p>
              </div>
            </form>
          </div>
        </motion.div>
      </section>
    </AppShell>
  );
}

export default UserRegisterPage;

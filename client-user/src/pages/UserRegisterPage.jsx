import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AppShell from "../components/layout/AppShell";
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
      <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
          <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-brand-blue">User Signup</p>
                <h1 className="mt-3 text-3xl font-semibold text-white">Create your account</h1>
              </div>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Back
              </button>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="mb-3 block text-sm font-semibold text-white">Name</label>
                <input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-[24px] border border-white/10 bg-white/5 px-5 py-4 text-white outline-none placeholder:text-slate-500 focus:border-brand-blue/50"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-3 block text-sm font-semibold text-white">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-[24px] border border-white/10 bg-white/5 px-5 py-4 text-white outline-none placeholder:text-slate-500 focus:border-brand-blue/50"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-3 block text-sm font-semibold text-white">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                  className="w-full rounded-[24px] border border-white/10 bg-white/5 px-5 py-4 text-white outline-none placeholder:text-slate-500 focus:border-brand-blue/50"
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div>
                <label htmlFor="address" className="mb-3 block text-sm font-semibold text-white">Address (optional)</label>
                <input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full rounded-[24px] border border-white/10 bg-white/5 px-5 py-4 text-white outline-none placeholder:text-slate-500 focus:border-brand-blue/50"
                  placeholder="Enter your address"
                />
              </div>

              {errorMessage ? (
                <div className="rounded-[22px] border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                  {errorMessage}
                </div>
              ) : null}

              {successMessage ? (
                <div className="rounded-[22px] border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
                  {successMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue px-7 py-4 text-sm font-semibold text-white shadow-glow transition hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-75"
              >
                {isSubmitting ? "Creating account..." : "Create Account"}
              </button>

              <p className="text-sm text-slate-300">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-brand-blue">Login</Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

export default UserRegisterPage;

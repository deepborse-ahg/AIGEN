import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AppShell from "../components/layout/AppShell";
import ParticleField from "../components/home/ParticleField";
import { registerTechnicianAccount } from "../services/authService";

function TechnicianRegisterPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    skills: "",
    serviceCategories: "",
    experience: "",
    city: "",
    pincode: "",
    aadhaarLast4: "",
    idProofUrl: "",
    profilePhotoUrl: ""
  });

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
      await registerTechnicianAccount({
        ...formData,
        skills: formData.skills.split(",").map((item) => item.trim()).filter(Boolean),
        serviceCategories: formData.serviceCategories.split(",").map((item) => item.trim()).filter(Boolean),
        experience: Number(formData.experience)
      });
      
      setSuccessMessage("Application submitted! An admin will review your profile shortly.");
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 3000);
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Unable to register. Please check all fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <section className="relative isolate px-4 py-12 sm:px-6 lg:px-8">
        <ParticleField />
        
        <div className="mx-auto max-w-4xl rounded-[32px] border border-white/10 bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
          <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-6 sm:p-10">
            <header className="mb-10 text-center">
              <p className="text-xs uppercase tracking-[0.28em] text-brand-blue">Join the Fleet</p>
              <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl">Technician Registration</h1>
              <p className="mt-4 text-base leading-8 text-slate-300 max-w-2xl mx-auto">
                Join our network of elite service professionals. Complete your profile to begin the verification process.
              </p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid gap-6 sm:grid-cols-2">
                {/* Personal Info */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Personal Details</h3>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">Full Name</label>
                    <input name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">Email Address</label>
                    <input name="email" type="email" placeholder="john@example.com" value={formData.email} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">Password</label>
                    <input name="password" type="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required minLength={8} className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">Phone Number</label>
                    <input name="phone" placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                </div>

                {/* Professional Info */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Professional Profile</h3>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">Skills (comma separated)</label>
                    <input name="skills" placeholder="Plumbing, Electrical, Repair" value={formData.skills} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">Service Categories (comma separated)</label>
                    <input name="serviceCategories" placeholder="Home Maintenance, Emergency" value={formData.serviceCategories} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">Years of Experience</label>
                    <input name="experience" type="number" placeholder="5" value={formData.experience} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-slate-400 ml-1">City</label>
                      <input name="city" placeholder="Mumbai" value={formData.city} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-slate-400 ml-1">Pincode</label>
                      <input name="pincode" placeholder="400001" value={formData.pincode} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Verification Info */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Identity & Verification</h3>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">Aadhaar (Last 4 digits)</label>
                    <input name="aadhaarLast4" placeholder="1234" maxLength={4} value={formData.aadhaarLast4} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 ml-1">ID Proof URL</label>
                    <input name="idProofUrl" placeholder="https://..." value={formData.idProofUrl} onChange={handleChange} required className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-brand-blue/50" />
                  </div>
                </div>
              </div>

              {errorMessage ? (
                <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                  {errorMessage}
                </div>
              ) : null}

              {successMessage ? (
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
                  {successMessage}
                </div>
              ) : null}

              <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue px-10 py-4 text-sm font-semibold text-white shadow-glow transition hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {isSubmitting ? "Submitting Application..." : "Submit Registration"}
                </button>
                <p className="text-sm text-slate-300 text-center sm:text-left">
                  Already a technician? <Link to="/login" className="font-semibold text-brand-blue underline">Login here</Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

export default TechnicianRegisterPage;

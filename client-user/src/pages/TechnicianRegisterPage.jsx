import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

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
      <section className="relative isolate min-h-[calc(100vh-96px)] py-12 px-4 sm:px-6 lg:px-8">
        <ParticleField />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel mx-auto max-w-4xl p-6 relative overflow-hidden group z-10"
        >
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] transition-opacity duration-500 group-hover:opacity-10 pointer-events-none">
             <div className="w-64 h-64 rounded-full bg-brand-indigo blur-3xl"></div>
          </div>
          <div className="relative glass-card border-black/5 dark:border-white/[0.05] bg-surface/40 p-6 sm:p-10 z-10">
            <header className="mb-10 text-center border-b border-black/5 dark:border-white/5 pb-8">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-indigo">Join the Fleet</p>
              <h1 className="mt-4 font-display text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl tracking-tight">Technician Registration</h1>
              <p className="mt-4 text-base leading-relaxed text-text-muted max-w-2xl mx-auto">
                Join our network of elite service professionals. Complete your profile to begin the verification process.
              </p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid gap-8 sm:grid-cols-2">
                {/* Personal Info */}
                <div className="space-y-5">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-subtle">Personal Details</h3>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">Full Name</label>
                    <input name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required className="glass-input w-full" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">Email Address</label>
                    <input name="email" type="email" placeholder="john@example.com" value={formData.email} onChange={handleChange} required className="glass-input w-full" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">Password</label>
                    <input name="password" type="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required minLength={8} className="glass-input w-full" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">Phone Number</label>
                    <input name="phone" placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} required className="glass-input w-full" />
                  </div>
                </div>

                {/* Professional Info */}
                <div className="space-y-5">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-subtle">Professional Profile</h3>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">Skills (comma separated)</label>
                    <input name="skills" placeholder="Plumbing, Electrical, Repair" value={formData.skills} onChange={handleChange} required className="glass-input w-full" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">Service Categories (comma separated)</label>
                    <input name="serviceCategories" placeholder="Home Maintenance, Emergency" value={formData.serviceCategories} onChange={handleChange} required className="glass-input w-full" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">Years of Experience</label>
                    <input name="experience" type="number" placeholder="5" value={formData.experience} onChange={handleChange} required className="glass-input w-full" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-text-main ml-1">City</label>
                      <input name="city" placeholder="Mumbai" value={formData.city} onChange={handleChange} required className="glass-input w-full" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-text-main ml-1">Pincode</label>
                      <input name="pincode" placeholder="400001" value={formData.pincode} onChange={handleChange} required className="glass-input w-full" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Verification Info */}
              <div className="space-y-5 pt-4 border-t border-black/5 dark:border-white/5">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-subtle">Identity & Verification</h3>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">Aadhaar (Last 4 digits)</label>
                    <input name="aadhaarLast4" placeholder="1234" maxLength={4} value={formData.aadhaarLast4} onChange={handleChange} required className="glass-input w-full" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-text-main ml-1">ID Proof URL</label>
                    <input name="idProofUrl" placeholder="https://..." value={formData.idProofUrl} onChange={handleChange} required className="glass-input w-full" />
                  </div>
                </div>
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

              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-black/5 dark:border-white/5">
                <p className="text-sm text-text-muted text-center sm:text-left order-2 sm:order-1">
                  Already a technician? <Link to="/login" className="font-semibold text-brand-indigo hover:text-gray-900 dark:text-white transition-colors">Login here</Link>
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="glass-button w-full sm:w-auto px-10 py-4 text-sm font-semibold text-text-main shadow-glow disabled:cursor-not-allowed disabled:opacity-50 order-1 sm:order-2"
                >
                  {isSubmitting ? "Submitting Application..." : "Submit Registration"}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </section>
    </AppShell>
  );
}

export default TechnicianRegisterPage;

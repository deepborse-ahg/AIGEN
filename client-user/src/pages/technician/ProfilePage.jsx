import { useEffect, useState } from "react";

import DashboardLayout from "../../components/technician/layout/DashboardLayout";
import { getProfile } from "../../services/technician/portalService";

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    getProfile().then(setProfile).catch((error) => {
      setErrorMessage(error.response?.data?.message ?? "Unable to load profile.");
    });
  }, []);

  return (
    <DashboardLayout
      title="Profile"
      subtitle="Manage your public-facing technician profile, service areas, and specialties that drive better AI matching."
    >
      {errorMessage ? (
        <div className="rounded-[28px] border border-rose-400/20 bg-rose-400/10 p-6 text-rose-100">
          {errorMessage}
        </div>
      ) : profile ? (
        <div className="rounded-[30px] border border-black/10 dark:border-white/10 bg-black/10 dark:bg-white/10 p-5 shadow-soft backdrop-blur-2xl">
          <div className="rounded-[26px] border border-black/10 dark:border-white/10 bg-slate-950/45 p-6">
            <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-brand-blue">Public profile</p>
                <h2 className="mt-4 font-display text-4xl font-bold text-gray-900 dark:text-white">{profile.fullName}</h2>
                <p className="mt-4 text-sm leading-7 text-slate-300">{profile.bio}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[24px] border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</p>
                  <p className="mt-3 text-gray-900 dark:text-white">{profile.email}</p>
                </div>
                <div className="rounded-[24px] border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Phone</p>
                  <p className="mt-3 text-gray-900 dark:text-white">{profile.phone}</p>
                </div>
                <div className="rounded-[24px] border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-5 md:col-span-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Service area</p>
                  <p className="mt-3 text-gray-900 dark:text-white">{profile.serviceArea}</p>
                </div>
                <div className="rounded-[24px] border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-5 md:col-span-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Specialties</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {profile.specialties.map((specialty) => (
                      <span key={specialty} className="rounded-full border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 px-4 py-2 text-sm text-gray-900 dark:text-white">
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardLayout>
  );
}

export default ProfilePage;

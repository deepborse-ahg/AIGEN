import { Link, useLocation, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import ParticleField from "../components/home/ParticleField";
import AppShell from "../components/layout/AppShell";
import TechnicianProfileCard from "../components/technician/TechnicianProfileCard";
import { getTechnicianById, getTechnicianReviews } from "../services/technicianService";

function TechnicianProfilePage() {
  const { id } = useParams();
  const location = useLocation();
  const [technician, setTechnician] = useState(location.state?.technician ?? null);
  const [errorMessage, setErrorMessage] = useState("");
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(!location.state?.technician);

  useEffect(() => {
    let mounted = true;

    async function loadTechnician() {
      if (location.state?.technician) {
        return;
      }

      try {
        const [data, reviewData] = await Promise.all([getTechnicianById(id), getTechnicianReviews(id)]);
        if (mounted) {
          setTechnician(data);
          setReviews(reviewData);
          setIsLoading(false);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(error.response?.data?.message ?? "Unable to load technician profile.");
          setIsLoading(false);
        }
      }
    }

    loadTechnician();

    return () => {
      mounted = false;
    };
  }, [id, location.state?.technician]);

  return (
    <AppShell>
      <section className="relative isolate px-4 py-12 sm:px-6 lg:px-8">
        <ParticleField />
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex justify-end">
            <Link
              to="/ai/results"
              className="inline-flex rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:scale-[1.03] hover:bg-white/10"
            >
              Back to suggestions
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-[32px] border border-white/10 bg-white/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <p className="text-sm uppercase tracking-[0.24em] text-brand-blue">Loading profile</p>
              <p className="mt-4 text-slate-300">Fetching technician details.</p>
            </div>
          ) : errorMessage ? (
            <div className="rounded-[32px] border border-rose-400/20 bg-rose-400/10 p-8 text-center shadow-soft backdrop-blur-2xl">
              <h1 className="font-display text-3xl font-bold text-white">Technician unavailable</h1>
              <p className="mt-4 text-rose-100">{errorMessage}</p>
            </div>
          ) : (
            <TechnicianProfileCard
              technician={technician}
              problemText={location.state?.problemText}
              reviews={reviews}
            />
          )}
        </div>
      </section>
    </AppShell>
  );
}

export default TechnicianProfilePage;

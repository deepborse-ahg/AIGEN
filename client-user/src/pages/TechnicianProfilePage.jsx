import { Link, useLocation, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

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
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="mb-6 flex justify-end">
            <Link
              to="/ai/results"
              className="glass-button px-5 py-3 text-sm font-semibold text-text-main"
            >
              Back to suggestions
            </Link>
          </div>

          {isLoading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-8 text-center">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-brand-cyan">Loading profile</p>
              <p className="mt-4 text-text-muted">Fetching technician details.</p>
            </motion.div>
          ) : errorMessage ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-status-error/20 bg-status-error/10 p-8 text-center">
              <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Technician unavailable</h1>
              <p className="mt-4 text-status-error">{errorMessage}</p>
            </motion.div>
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

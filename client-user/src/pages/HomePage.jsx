import AppShell from "../components/layout/AppShell";
import LandingExperience from "../components/landing/LandingExperience";

function HomePage() {
  return (
    <AppShell>
      <main className="relative z-10"><LandingExperience /></main>
    </AppShell>
  );
}

export default HomePage;

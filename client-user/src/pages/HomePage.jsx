import AppShell from "../components/layout/AppShell";
import HeroSection from "../components/home/HeroSection";
import LandingExperience from "../components/landing/LandingExperience";

function HomePage() {
  return (
    <AppShell>
      <main className="relative z-10">
        <HeroSection />
        <LandingExperience />
      </main>
    </AppShell>
  );
}

export default HomePage;

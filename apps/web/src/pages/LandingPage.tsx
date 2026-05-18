import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@wireops/core";
import { LandingHero } from "@/components/LandingHero";

interface LandingPageProps {
  onGetStarted: () => void;
  canRedirectAuthenticated: boolean;
}

export function LandingPage({ onGetStarted, canRedirectAuthenticated }: LandingPageProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Redirect ?scene= share links to canvas/shared route
    const params = new URLSearchParams(location.search);
    const scene = params.get("scene");
    if (scene) {
      void navigate(`/canvas/shared?scene=${encodeURIComponent(scene)}`, { replace: true });
      return;
    }
    // Redirect authenticated users to scenarios
    if (isAuthenticated && canRedirectAuthenticated) {
      void navigate("/scenarios", { replace: true });
    }
  }, [canRedirectAuthenticated, isAuthenticated, location.search, navigate]);

  return <LandingHero onGetStarted={onGetStarted} />;
}

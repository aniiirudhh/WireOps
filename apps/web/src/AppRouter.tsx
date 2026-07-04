import { lazy, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthGuard } from "@/components/AuthGuard";
import { AdminGuard } from "@/components/AdminGuard";
import { LandingPage } from "@/pages/LandingPage";
import { ScenarioPickerPage } from "@/pages/ScenarioPickerPage";
import { ChallengeView } from "@/pages/ChallengeView";
import { PrivacyPage } from "@/pages/legal/PrivacyPage";
import { TermsPage } from "@/pages/legal/TermsPage";
import { JourneyPage } from "@/pages/JourneyPage";

const AdminAnalyticsPage = lazy(() =>
  import("@/pages/AdminAnalyticsPage").then((m) => ({ default: m.AdminAnalyticsPage }))
);
// Public certificate verification — lazy so it stays out of the initial bundle.
const CertPage = lazy(() =>
  import("@/pages/CertPage").then((m) => ({ default: m.CertPage }))
);
// Lazy: pulls in @xyflow + d3 (~72 KB gz) — keep out of the initial bundle.
const CanvasView = lazy(() =>
  import("@/pages/CanvasView").then((m) => ({ default: m.CanvasView }))
);

const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.22 }
};

interface AppRouterProps {
  onGetStarted: () => void;
  onTryDemo: () => void;
  canRedirectAuthenticated: boolean;
}

export function AppRouter({ onGetStarted, onTryDemo, canRedirectAuthenticated }: AppRouterProps) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} {...pageTransition}>
        {/* Per-view boundary: keyed by path so a view crash resets on navigation
            instead of leaving the root boundary stuck on a dead screen. */}
        <ErrorBoundary key={location.pathname}>
        <Routes location={location}>
          <Route
            path="/"
            element={<LandingPage onGetStarted={onGetStarted} onTryDemo={onTryDemo} canRedirectAuthenticated={canRedirectAuthenticated} />}
          />
          <Route
            path="/scenarios"
            element={
              <AuthGuard>
                <ScenarioPickerPage onRequestSignIn={onGetStarted} />
              </AuthGuard>
            }
          />
          <Route
            path="/canvas/:id"
            element={
              <AuthGuard>
                <Suspense fallback={<div className="flex h-[60vh] items-center justify-center text-muted-foreground">Loading canvas...</div>}>
                  <CanvasView />
                </Suspense>
              </AuthGuard>
            }
          />
          <Route
            path="/challenge/quiz/:id"
            element={
              <AuthGuard>
                <ChallengeView modality="quiz" />
              </AuthGuard>
            }
          />
          <Route
            path="/challenge/dnd/:id"
            element={
              <AuthGuard>
                <ChallengeView modality="dnd" />
              </AuthGuard>
            }
          />
          <Route
            path="/challenge/slider/:id"
            element={
              <AuthGuard>
                <ChallengeView modality="slider" />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <AdminGuard>
                <Suspense fallback={<div className="flex h-[60vh] items-center justify-center text-muted-foreground">Loading...</div>}>
                  <AdminAnalyticsPage />
                </Suspense>
              </AdminGuard>
            }
          />
          {/* Unguarded: journey reads only local Dexie (xpEvents) — safe for
              guests and authenticated users alike. Guarding it caused deep
              links to redirect before the guest-session mount effect ran. */}
          <Route path="/journey" element={<JourneyPage />} />
          {/* Public — must NOT sit behind AuthGuard: certificates are shareable
              and verifiable by anyone with the link. */}
          <Route
            path="/cert/:id"
            element={
              <Suspense fallback={<div className="flex h-[60vh] items-center justify-center text-muted-foreground">Loading...</div>}>
                <CertPage />
              </Suspense>
            }
          />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </ErrorBoundary>
      </motion.div>
    </AnimatePresence>
  );
}

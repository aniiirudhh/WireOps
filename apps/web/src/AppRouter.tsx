import { lazy, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthGuard } from "@/components/AuthGuard";
import { AdminGuard } from "@/components/AdminGuard";
import { LandingPage } from "@/pages/LandingPage";
import { ScenarioPickerPage } from "@/pages/ScenarioPickerPage";
import { CanvasView } from "@/pages/CanvasView";
import { QuizView } from "@/pages/QuizView";
import { DnDView } from "@/pages/DnDView";
import { SliderView } from "@/pages/SliderView";

const AdminAnalyticsPage = lazy(() =>
  import("@/pages/AdminAnalyticsPage").then((m) => ({ default: m.AdminAnalyticsPage }))
);

const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.22 }
};

interface AppRouterProps {
  onGetStarted: () => void;
  canRedirectAuthenticated: boolean;
}

export function AppRouter({ onGetStarted, canRedirectAuthenticated }: AppRouterProps) {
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
            element={<LandingPage onGetStarted={onGetStarted} canRedirectAuthenticated={canRedirectAuthenticated} />}
          />
          <Route
            path="/scenarios"
            element={
              <AuthGuard>
                <ScenarioPickerPage />
              </AuthGuard>
            }
          />
          <Route
            path="/canvas/:id"
            element={
              <AuthGuard>
                <CanvasView />
              </AuthGuard>
            }
          />
          <Route
            path="/challenge/quiz/:id"
            element={
              <AuthGuard>
                <QuizView />
              </AuthGuard>
            }
          />
          <Route
            path="/challenge/dnd/:id"
            element={
              <AuthGuard>
                <DnDView />
              </AuthGuard>
            }
          />
          <Route
            path="/challenge/slider/:id"
            element={
              <AuthGuard>
                <SliderView />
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </ErrorBoundary>
      </motion.div>
    </AnimatePresence>
  );
}

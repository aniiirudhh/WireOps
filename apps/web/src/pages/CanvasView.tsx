import { useCallback, useEffect, useMemo, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useIsMobileViewport } from "@/hooks/useMediaQuery";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  InteractiveCanvas,
  XP_LEVELS,
  isScenarioId,
  pickTargetedHint,
  sanitizeScenePayload,
  useAuditStore,
  useProgressStore,
  useScenarioStore,
  useSessionStore,
  useAuthStore,
  type ScenePayload
} from "@wireops/core";
import { SCENARIOS, scenarioCategories } from "@wireops/scenarios";
import { SliderChallenge } from "@/components/SliderChallenge";
import { DnDChallenge } from "@/components/DnDChallenge";
import { QuizChallenge } from "@/components/QuizChallenge";
import { BriefingPanel } from "@/components/BriefingPanel";
import { DebriefPanel } from "@/components/DebriefPanel";
import type { ScenarioIntegration } from "@wireops/scenarios";
import { XPBadgePanel } from "@/components/XPBadgePanel";
import { ScenarioValidationPanel } from "@/components/ScenarioValidationPanel";
import { SaveCanvasPanel } from "@/components/SaveCanvasPanel";
import { StatusPanel } from "@/components/StatusPanel";
import { MonitorFeedbackModal } from "@/components/MonitorFeedbackModal";
import { DemoTooltipOverlay } from "@/components/DemoTooltipOverlay";
import { AppFooter } from "@/components/AppFooter";
import { NoticeToast } from "@/components/NoticeToast";
import { trackEvent } from "@/lib/telemetry";
import { Link2 } from "lucide-react";
import { ScenarioHub } from "@/components/ScenarioHub";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MOBILE_READONLY_NOTICE } from "@/lib/mobileCopy";
import { useChallengeState } from "@/hooks/useChallengeState";
import { useValidation } from "@/hooks/useValidation";
import { usePlayerSession } from "@/hooks/usePlayerSession";
import { useScenarioNavigation } from "@/hooks/useScenarioNavigation";
import { buildReviewLines } from "@/lib/reviewSnapshot";
import { encodeScene, decodeScene } from "@/lib/sceneShare";
import { getSceneSignals } from "@/lib/sceneSignals";
import { getScenarioRecommendation } from "@/lib/recommendation";

export function CanvasView() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { navigateToScenario } = useScenarioNavigation();
  const isMobileViewport = useIsMobileViewport();

  const username = useAuthStore((state) => state.username);
  const role = useAuthStore((state) => state.role);
  const xp = useProgressStore((state) => state.xp);
  const level = useProgressStore((state) => state.level);
  const savedCanvases = useProgressStore((state) => state.savedCanvases);
  const addXP = useProgressStore((state) => state.addXP);
  const awardScenarioXP = useProgressStore((state) => state.awardScenarioXP);
  const saveCanvas = useProgressStore((state) => state.saveCanvas);
  const deleteCanvas = useProgressStore((state) => state.deleteCanvas);
  const loadCanvas = useProgressStore((state) => state.loadCanvas);
  const isSyncing = useProgressStore((state) => state.isSyncing);
  const hydrated = useProgressStore((state) => state.hydrated);

  const auditRecord = useAuditStore((state) => state.record);

  const sessionId = useSessionStore((state) => state.sessionId);
  const isNewUser = useSessionStore((state) => state.isNewUser);

  const scenarioCatalog = useScenarioStore((state) => state.catalog);
  const getObjectiveFeedback = useScenarioStore((state) => state.getObjectiveFeedback);

  const [notice, setNotice] = useState("");
  const showNotice = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  }, []);

  const [saveName, setSaveName] = useState("my-simulation");
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [showDemoOverlay, setShowDemoOverlay] = useState(false);
  const [debriefState, setDebriefState] = useState<{
    open: boolean;
    scenarioTitle: string;
    category: string;
    xpEarned: number;
    shareUrl: string;
  }>({ open: false, scenarioTitle: "", category: "", xpEarned: 0, shareUrl: "" });

  const fallbackIntegration: ScenarioIntegration = {
    summary: "Scenario complete.",
    real_world: "",
    tradeoff: "",
    next_step: "Try the next scenario in the picker.",
  };

  const {
    canvasSeed,
    canvasInitialScene,
    currentScene,
    setCurrentScene,
    activeScenarioId,
    loadedScenarioCards,
    currentChallengeValues,
    setCurrentChallengeValues,
    currentDnDPlacements,
    setCurrentDnDPlacements,
    currentQuizAnswers,
    setCurrentQuizAnswers,
    applyScene,
    initForScenario
  } = useChallengeState();

  const activeScenarioCard = useMemo(
    () => SCENARIOS.find((s) => s.id === activeScenarioId),
    [activeScenarioId]
  );

  const completedScenarioIds = useScenarioStore((state) => state.completedScenarioIds);
  const recommendation = useMemo(
    () =>
      debriefState.open && activeScenarioId
        ? getScenarioRecommendation(completedScenarioIds, activeScenarioId)
        : null,
    [debriefState.open, activeScenarioId, completedScenarioIds]
  );

  const {
    showTargetedHint,
    gateNudgeVisible,
    acknowledgeDemo,
    recordOutcome,
    checkDemoGate
  } = usePlayerSession(activeScenarioId, Boolean(activeScenarioCard?.demonstration));

  const { validationNotice, lastValidation, handleValidateScenario } = useValidation({
    activeScenarioId,
    onValidationOutcome: recordOutcome,
    currentScene,
    currentChallengeValues,
    currentDnDPlacements,
    currentQuizAnswers,
    showNotice,
    onValidationSuccess: useCallback((payload) => {
      const shareUrl = new URL(window.location.origin + "/canvas/shared");
      shareUrl.searchParams.set("scene", encodeScene(currentScene));
      setDebriefState({
        open: true,
        scenarioTitle: payload.scenarioTitle,
        category: payload.category,
        xpEarned: payload.xpEarned,
        shareUrl: shareUrl.toString()
      });
    }, [currentScene])
  });

  // Initialize scenario from URL id on mount/id change
  useEffect(() => {
    if (id === "shared") {
      // Handle ?scene= share links
      const sceneParam = searchParams.get("scene");
      if (sceneParam) {
        const decoded = decodeScene(sceneParam);
        if (decoded) {
          applyScene(sanitizeScenePayload(decoded), null);
        }
      }
      return;
    }

    if (id && isScenarioId(id)) {
      const scenario = SCENARIOS.find((s) => s.id === id);
      if (scenario) {
        auditRecord({ username, action: "scenario_start", details: id });
        initForScenario(scenario);
        setDebriefState((prev) => ({ ...prev, open: false }));
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Auto-load demo for new users
  useEffect(() => {
    if (isNewUser && id === "canvas-demo") {
      const demoCard = SCENARIOS.find((s) => s.id === "canvas-demo");
      if (demoCard && "nodes" in demoCard.scene && "edges" in demoCard.scene) {
        setShowDemoOverlay(true);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNewUser, id]);

  const handleScenarioLoad = useCallback(
    (scenario: import("@wireops/scenarios").ScenarioCard) => {
      const modality = scenario.modality ?? "canvas";
      if (modality === "canvas") {
        navigate(`/canvas/${scenario.id}`);
      } else {
        navigateToScenario(scenario);
      }
    },
    [navigate, navigateToScenario]
  );

  const handleQuickScenarioSwitch = useCallback(
    (scenarioId: string) => {
      const target = SCENARIOS.find((s) => s.id === scenarioId);
      if (!target) { showNotice("Scenario not found"); return; }
      navigate(`/canvas/${target.id}`);
    },
    [navigate, showNotice]
  );

  const handleShare = useCallback(async () => {
    const encoded = encodeScene(currentScene);
    const url = new URL(window.location.origin + "/canvas/shared");
    url.searchParams.set("scene", encoded);
    try {
      await navigator.clipboard.writeText(url.toString());
      showNotice("Share URL copied to clipboard");
      void addXP(30, "Shared simulation by URL");
    } catch {
      showNotice("Failed to access clipboard");
    }
  }, [addXP, currentScene, showNotice]);

  const handleSaveCanvas = useCallback(async () => {
    const name = saveName.trim();
    if (!name) { showNotice("Please provide a canvas name"); return; }
    const saveId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    await saveCanvas({ id: saveId, name, payload: currentScene });
    void addXP(45, `Saved canvas: ${name}`);
    showNotice("Canvas saved locally");
  }, [addXP, currentScene, saveCanvas, saveName, showNotice]);

  const handleLoadSaved = useCallback(
    async (savedId: string) => {
      const loaded = await loadCanvas(savedId);
      if (!loaded) { showNotice("Saved canvas not found"); return; }
      applyScene(loaded, null);
      showNotice("Saved canvas loaded");
      void addXP(20, "Loaded saved canvas");
    },
    [addXP, applyScene, loadCanvas, showNotice]
  );

  const handleDeleteCanvas = useCallback(
    (savedId: string) => { void deleteCanvas(savedId); showNotice("Saved canvas deleted"); },
    [deleteCanvas, showNotice]
  );

  const handleResetCanvas = useCallback(() => {
    const defaultScenario = SCENARIOS.find((s) => s.id === "canvas-demo") ?? SCENARIOS[0];
    if (defaultScenario && "nodes" in defaultScenario.scene && "edges" in defaultScenario.scene) {
      applyScene(defaultScenario.scene as ScenePayload, defaultScenario.id);
    }
    showNotice("Canvas reset");
  }, [applyScene, showNotice]);

  const handleSubmitFeedback = useCallback(async () => {
    if (!feedbackText.trim()) { showNotice("Add monitor feedback before submitting"); return; }
    const monitorReady = currentScene.nodes.some(
      (n) => n.type === "monitor" && Number(n.data.driftScore ?? 0) > 20
    );
    await awardScenarioXP({ baseXp: 35, autoRetrainBonus: monitorReady, reason: "Submitted monitor feedback and retraining signal" });
    setFeedbackModalOpen(false);
    setFeedbackText("");
    showNotice(monitorReady ? "Feedback logged with auto-retrain bonus" : "Feedback logged");
  }, [awardScenarioXP, currentScene.nodes, feedbackText, showNotice]);

  const handleCanvasSceneChange = useCallback((next: ScenePayload) => {
    setCurrentScene(sanitizeScenePayload(next));
  }, [setCurrentScene]);

  const xpBarMetrics = useMemo(() => {
    const currentLevelIndex = XP_LEVELS.reduce((idx, entry, i) => (xp >= entry.minXp ? i : idx), 0);
    const nextThreshold = XP_LEVELS[currentLevelIndex + 1]?.minXp;
    const currentThreshold = XP_LEVELS[currentLevelIndex]?.minXp ?? 0;
    const fallbackGoal = XP_LEVELS[XP_LEVELS.length - 1]?.minXp ?? 1;
    const goal = nextThreshold !== undefined ? nextThreshold - currentThreshold : fallbackGoal;
    const current = Math.min(Math.max(0, xp - currentThreshold), goal);
    return { xpCurrentDisplay: current, xpGoal: goal, xpProgressPercent: goal > 0 ? (current / goal) * 100 : 100 };
  }, [xp]);

  const activeScenario = useMemo(
    () => (isScenarioId(activeScenarioId) ? scenarioCatalog[activeScenarioId] ?? null : null),
    [activeScenarioId, scenarioCatalog]
  );

  // Debounce the scene that feeds live metrics so rapid drags/edits don't
  // recompute signals on every frame (smoother, less jank on large canvases).
  const debouncedScene = useDebounce(currentScene, 150);
  const sceneSignals = useMemo(() => getSceneSignals(debouncedScene), [debouncedScene]);

  const successCards = useMemo(() => {
    const maxLatency = activeScenario?.successCriteria.maximumLatency ?? 999;
    const maxCost = activeScenario?.successCriteria.maximumTotalCost ?? Number.POSITIVE_INFINITY;
    const minUptime = activeScenario?.successCriteria.minimumUptime ?? 0;
    return [
      { label: "Accuracy", value: `${Math.round(sceneSignals.accuracy * 100)}%`, state: activeScenario?.successCriteria.minimumAccuracy === undefined || sceneSignals.accuracy >= activeScenario.successCriteria.minimumAccuracy },
      { label: "F1 Score", value: `${Math.round(sceneSignals.f1Score * 100)}%`, state: activeScenario?.successCriteria.minimumF1 === undefined || sceneSignals.f1Score >= activeScenario.successCriteria.minimumF1 },
      { label: "Drift", value: `${Math.round(sceneSignals.driftScore)}%`, state: activeScenario?.successCriteria.maximumDrift === undefined || sceneSignals.driftScore <= activeScenario.successCriteria.maximumDrift },
      { label: "Latency", value: `${sceneSignals.latency} ms`, state: sceneSignals.latency <= maxLatency },
      { label: "Cost", value: `$${Math.round(sceneSignals.totalCost)}`, state: sceneSignals.totalCost <= maxCost },
      { label: "Uptime", value: `${Math.round(sceneSignals.uptime)}%`, state: sceneSignals.uptime >= minUptime },
      { label: "Deployment", value: sceneSignals.deployed ? "Live" : "Pending", state: !activeScenario?.successCriteria.requiresDeployment || sceneSignals.deployed }
    ];
  }, [activeScenario, sceneSignals]);

  const modality = activeScenarioCard?.modality ?? "canvas";

  const guardedValidate = useCallback(() => {
    if (!checkDemoGate()) return;
    handleValidateScenario();
  }, [checkDemoGate, handleValidateScenario]);

  const skipDemoAndValidate = useCallback(() => {
    acknowledgeDemo();
    handleValidateScenario();
  }, [acknowledgeDemo, handleValidateScenario]);

  const targetedHint = useMemo(() => {
    if (!showTargetedHint || !activeScenario) return null;
    const picked = pickTargetedHint(activeScenario.objectives, activeScenario.hints);
    if (!picked) return null;
    return picked.hint ?? `Focus on this objective: ${picked.objectiveLabel}`;
  }, [showTargetedHint, activeScenario]);

  const reviewLines = useMemo(
    () =>
      debriefState.open
        ? buildReviewLines({
            scenario: activeScenarioCard,
            modality,
            scene: currentScene,
            sliderValues: currentChallengeValues,
            placements: currentDnDPlacements,
            quizAnswers: currentQuizAnswers
          })
        : [],
    [
      debriefState.open,
      activeScenarioCard,
      modality,
      currentScene,
      currentChallengeValues,
      currentDnDPlacements,
      currentQuizAnswers
    ]
  );

  // Suppress unused variable warning — xpBarMetrics is computed for potential header usage
  void xpBarMetrics;

  return (
    <>
      <NoticeToast message={notice} />
      <MonitorFeedbackModal
        open={feedbackModalOpen}
        onOpenChange={setFeedbackModalOpen}
        feedbackText={feedbackText}
        onFeedbackTextChange={setFeedbackText}
        onSubmit={() => void handleSubmitFeedback()}
      />

      <main className="prob-shell">
        <aside className="prob-side">
          <XPBadgePanel
            username={username}
            role={role ?? "Developer"}
            xp={xp}
            level={level}
            sessionId={sessionId}
            activeScenarioId={activeScenarioId}
            loadedScenarios={loadedScenarioCards.map((s) => ({ id: s.id, title: s.title }))}
            onSwitchScenario={handleQuickScenarioSwitch}
          />

          <ScenarioValidationPanel
            activeScenario={activeScenario}
            lastValidation={lastValidation}
            successCards={successCards}
            validationNotice={validationNotice}
            onValidate={guardedValidate}
            modality={modality}
            objectiveFeedback={isScenarioId(activeScenarioId) ? getObjectiveFeedback(activeScenarioId) : {}}
            gateNudge={gateNudgeVisible ? { onSkip: skipDemoAndValidate } : null}
            targetedHint={targetedHint}
          />

          <SaveCanvasPanel
            saveName={saveName}
            onSaveNameChange={setSaveName}
            savedCanvases={savedCanvases}
            onSave={() => void handleSaveCanvas()}
            onReset={handleResetCanvas}
            onLoad={(sid) => void handleLoadSaved(sid)}
            onDelete={handleDeleteCanvas}
          />

          <StatusPanel
            isSyncing={isSyncing}
            hydrated={hydrated}
            onOpenFeedback={() => setFeedbackModalOpen(true)}
          />

          <div className="prob-block">
            <button className="btn" style={{ width: "100%" }} onClick={() => void handleShare()}>
              <Link2 className="h-4 w-4" /> Copy Share Link
            </button>
            <p style={{ marginTop: 8, textAlign: "center", fontSize: 11, color: "var(--ink-3)" }}>
              Encodes your current canvas as a shareable URL
            </p>
          </div>
        </aside>

        <section className="prob-main space-y-4">
          <ScenarioHub
            scenarios={SCENARIOS}
            categories={scenarioCategories}
            activeScenarioId={activeScenarioId}
            onSelect={handleScenarioLoad}
            onBackToScenarios={() => void navigate("/scenarios")}
          />

          {activeScenarioCard?.briefing && !debriefState.open && (
            <BriefingPanel
              briefing={activeScenarioCard.briefing}
              activation={activeScenarioCard.activation}
              demonstration={activeScenarioCard.demonstration}
              defaultExpanded={true}
              onDemonstrationViewed={acknowledgeDemo}
            />
          )}

          {debriefState.open ? (
            <DebriefPanel
              integration={activeScenarioCard?.integration ?? fallbackIntegration}
              scenarioTitle={debriefState.scenarioTitle}
              xpEarned={debriefState.xpEarned}
              totalXp={xp}
              level={level}
              username={username}
              shareUrl={debriefState.shareUrl}
              reviewLines={reviewLines}
              recommendation={
                recommendation
                  ? {
                      title: recommendation.scenario.title,
                      reason: recommendation.reasonText,
                      onGo: () => navigateToScenario(recommendation.scenario),
                    }
                  : undefined
              }
              onNextScenario={
                activeScenarioCard?.integration?.connects_to?.length
                  ? () => {
                      const nextId = activeScenarioCard.integration!.connects_to![0];
                      navigate(`/canvas/${nextId}`);
                    }
                  : undefined
              }
              onBackToPicker={() => navigate("/scenarios")}
            />
          ) : (() => {
            if (modality === "slider" && activeScenarioCard && "sliders" in activeScenarioCard.scene) {
              return (
                <SliderChallenge
                  title={activeScenarioCard.scene.title}
                  description={activeScenarioCard.scene.description}
                  sliders={activeScenarioCard.scene.sliders}
                  onValuesChange={setCurrentChallengeValues}
                  validationResult={lastValidation}
                />
              );
            }

            if (modality === "dnd" && activeScenarioCard && "dndItems" in activeScenarioCard.scene) {
              return (
                <DnDChallenge
                  key={activeScenarioId}
                  title={activeScenarioCard.scene.title}
                  description={activeScenarioCard.scene.description}
                  items={activeScenarioCard.scene.dndItems}
                  zones={activeScenarioCard.scene.dndZones}
                  onPlacementChange={setCurrentDnDPlacements}
                  validationResult={lastValidation}
                />
              );
            }

            if (modality === "quiz" && activeScenarioCard && "questions" in activeScenarioCard.scene) {
              return (
                <QuizChallenge
                  key={activeScenarioId}
                  title={activeScenarioCard.scene.title}
                  description={activeScenarioCard.scene.description}
                  questions={activeScenarioCard.scene.questions}
                  onAnswersChange={setCurrentQuizAnswers}
                  validationResult={lastValidation}
                />
              );
            }

            return (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Interactive Canvas</CardTitle>
                  <CardDescription>
                    {isMobileViewport
                      ? MOBILE_READONLY_NOTICE
                      : "Drag nodes, connect services, and double-click any node to tune infra or AI/ML lifecycle settings."}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <InteractiveCanvas
                    key={canvasSeed}
                    initialScene={canvasInitialScene}
                    readOnly={isMobileViewport}
                    onSceneChange={handleCanvasSceneChange}
                    className="h-[70vh] w-full rounded-xl border border-slate-700/70"
                  />
                </CardContent>
              </Card>
            );
          })()}
        </section>
      </main>

      <DemoTooltipOverlay
        visible={showDemoOverlay}
        onDismiss={() => {
          setShowDemoOverlay(false);
          trackEvent("tutorial_complete");
        }}
      />

      <AppFooter />
    </>
  );
}

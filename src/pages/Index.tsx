import { useEffect, useRef, useState } from "react";
import { Header } from "@/components/evps/Header";
import { SignalStatusCard } from "@/components/evps/SignalStatusCard";
import { CameraInputCard } from "@/components/evps/CameraInputCard";
import { DetectionResultCard } from "@/components/evps/DetectionResultCard";
import { ActionLogPanel } from "@/components/evps/ActionLogPanel";
import { EmergencyActivityPanel, EmergencyActivityPoint } from "@/components/evps/EmergencyActivityPanel";
import { ImpactSummaryCard } from "@/components/evps/ImpactSummaryCard";
import { TrafficAssistantPanel } from "@/components/evps/TrafficAssistantPanel";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { supabase } from "@/integrations/supabase/client";
import { SignalState } from "@/lib/signalState";
import { toast } from "sonner";

function getTimestamp() {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

type Mode = "NORMAL" | "EMERGENCY";

interface DetectionResult {
  detectedVehicle: string | null;
  confidenceScore: number | null;
  directionOfMovement: string | null;
  priorityRequired: boolean | null;
}

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

type Theme = "authority" | "daylight";

const Index = () => {
  const { playSound, isMuted, toggleMute } = useSoundEffects();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [signalState, setSignalState] = useState<SignalState>("NS_GREEN");
  const [mode, setMode] = useState<Mode>("NORMAL");
  const [phaseCountdown, setPhaseCountdown] = useState<number>(15); // seconds remaining in current state
  const [cooldownRemaining, setCooldownRemaining] = useState<number | null>(null);
  const previousModeRef = useRef<Mode>("NORMAL");

  const [detectionResult, setDetectionResult] = useState<DetectionResult>({
    detectedVehicle: null,
    confidenceScore: null,
    directionOfMovement: null,
    priorityRequired: null,
  });

  const [logs, setLogs] = useState<LogEntry[]>([
    { timestamp: getTimestamp(), message: "System initialized", type: "success" },
    { timestamp: getTimestamp(), message: "Awaiting camera input...", type: "info" },
  ]);

  const [analysisStatus, setAnalysisStatus] = useState<string>("Idle – waiting for image");
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  // Activity and impact tracking (simulated metrics driven from state)
  const [activity, setActivity] = useState<EmergencyActivityPoint[]>(
    Array.from({ length: 24 }, (_, h) => ({
      hour: String(h).padStart(2, "0"),
      count: 0,
    })),
  );

  const [theme, setTheme] = useState<Theme>("authority");

  // Apply theme to document root for CSS variable overrides
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme]);

  const addLog = (message: string, type: LogEntry["type"] = "info") => {
    setLogs(prev => [...prev, { timestamp: getTimestamp(), message, type }]);
  };

  // --- FAIL-SAFE: default to NORMAL MODE NS_GREEN if anything goes wrong ---
  const fallbackToSafeState = () => {
    setMode("NORMAL");
    setSignalState("NS_GREEN");
    setPhaseCountdown(15);
    setCooldownRemaining(null);
    addLog("System fallback to safe state", "error");
  };

  // Helper to reset to the start of the normal cycle at NS_GREEN.
  const resetToNormalCycle = () => {
    setMode("NORMAL");
    setSignalState("NS_GREEN");
    setPhaseCountdown(15);
  };

  const startCooldown = () => {
    setCooldownRemaining(30);
    addLog("Emergency window ended – entering 30s cooldown.", "warning");
  };

  // Transition into EMERGENCY MODE state machine.
  const activateEmergency = (vehicleType: string, direction: string | null, confidence: number) => {
    // If cooldown is active, do not override signals – just log the block
    if (cooldownRemaining && cooldownRemaining > 0) {
      addLog(
        "Emergency override blocked – cooldown active. Signals remain in NORMAL MODE.",
        "warning"
      );
      return;
    }

    setMode("EMERGENCY");
    // EMERGENCY MODE always forces North–South GREEN with 40s window.
    // East–West is derived as RED in the UI based on mode + signalState.
    setSignalState("NS_GREEN");
    setPhaseCountdown(40);
    // Timer start tick for the emergency window
    playSound("timer_start");

    // Increment hourly emergency activity
    const now = new Date();
    const hourKey = String(now.getHours()).padStart(2, "0");
    setActivity(prev =>
      prev.map(point =>
        point.hour === hourKey ? { ...point, count: point.count + 1 } : point,
      ),
    );

    const vehicleLabel = vehicleType.replace("_", " ");
    addLog(`Emergency vehicle detected: ${vehicleLabel}`, "error");
    addLog(`Confidence: ${(confidence * 100).toFixed(1)}% (above threshold)`, "warning");
    if (direction) {
      addLog(`Direction: ${direction}`, "info");
    }
    addLog("Signal priority ACTIVATED – North–South GREEN, East–West RED HOLD.", "error");
  };

  const acknowledgeAndReset = () => {
    if (mode !== "EMERGENCY") return;
    addLog("Operator acknowledged emergency and reset signals – cooldown started (30s).", "warning");
    resetToNormalCycle();
    startCooldown();
  };

  // --- STATE MACHINE TIMER ---
  // Master 1-second interval that drives:
  //   - deterministic NORMAL MODE cycle:
  //     NS_GREEN (15s) → NS_YELLOW (3s) → EW_GREEN (45s) → EW_YELLOW (3s) → repeat
  //   - EMERGENCY MODE:
  //     NS_GREEN forced for 40s (EW RED), then return to NORMAL NS_GREEN and start cooldown.
  useEffect(() => {
    const interval = setInterval(() => {
      try {
        // Tick global phase countdown
        setPhaseCountdown(prev => {
          const next = prev - 1;

          // Emergency mode: keep NS_GREEN with frozen EW_RED for 40s
          if (mode === "EMERGENCY") {
            if (next <= 0) {
              addLog("Emergency window ended – returning to NORMAL MODE at NS_GREEN.", "success");
              setMode("NORMAL");
              setSignalState("NS_GREEN");
              // Start NORMAL cycle fresh and begin cooldown
              setPhaseCountdown(15);
              startCooldown();
              return 15;
            }
            return next;
          }

          // NORMAL MODE deterministic cycle
          if (next > 0) {
            return next;
          }

          // Phase transitions in NORMAL MODE:
          // NS_GREEN (15s) → NS_YELLOW (3s) → EW_GREEN (45s) → EW_YELLOW (3s) → repeat
          setSignalState(current => {
            switch (current) {
              case "NS_GREEN":
                addLog("Normal cycle: North–South YELLOW, East–West RED.", "info");
                setPhaseCountdown(3);
                return "NS_YELLOW";
              case "NS_YELLOW":
                addLog("Normal cycle: East–West GREEN, North–South RED.", "info");
                setPhaseCountdown(45);
                playSound("timer_start");
                return "EW_GREEN";
              case "EW_GREEN":
                addLog("Normal cycle: East–West YELLOW, North–South RED.", "info");
                setPhaseCountdown(3);
                return "EW_YELLOW";
              case "EW_YELLOW":
              default:
                addLog("Normal cycle: North–South GREEN, East–West RED.", "info");
                setPhaseCountdown(15);
                playSound("timer_start");
                return "NS_GREEN";
            }
          });

          return next;
        });

        // Cooldown timer (independent of phase)
        setCooldownRemaining(prev => {
          if (prev === null || prev <= 0) return prev;
          const next = prev - 1;
          if (next === 0) {
            addLog("Cooldown ended – system ready for next emergency.", "success");
            return null;
          }
          return next;
        });
      } catch {
        // Any unexpected error drops us to the safe NS_GREEN state
        fallbackToSafeState();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [mode]);

  // --- AUDIO COUPLED TO STATE ---
  // Play emergency alert/tick exactly when we enter EMERGENCY MODE after
  // all state updates have succeeded.
  useEffect(() => {
    const prevMode = previousModeRef.current;
    if (prevMode !== mode && mode === "EMERGENCY") {
      playSound("emergency_alert");
      playSound("emergency_tick");
    }
    previousModeRef.current = mode;
  }, [mode, playSound]);

  const analyzeImage = async (imageBase64: string) => {
    setIsAnalyzing(true);
    setAnalysisStatus("Analyzing image…");
    addLog("Sending image to AI Vision...", "info");

    try {
      const { data, error } = await supabase.functions.invoke("analyze-traffic", {
        body: { imageBase64 },
      });

      if (error) {
        throw error;
      }

      console.log("Analysis result:", data);

      // Update detection result with structured JSON fields only
      setDetectionResult({
        detectedVehicle: data.vehicle_type,
        confidenceScore: data.confidence,
        directionOfMovement: data.direction,
        priorityRequired: data.priority_required,
      });
      setHasAnalyzed(true);

      // Apply decision logic with emergency threshold and cooldown awareness
      if (data.priority_required && data.confidence >= 0.85) {
        activateEmergency(data.vehicle_type, data.direction, data.confidence);
        toast.error("🚨 Emergency Priority Activated", {
          description: `${data.vehicle_type.replace("_", " ")} detected with ${(data.confidence * 100).toFixed(1)}% confidence`,
        });
        setAnalysisStatus("Emergency priority required");
      } else {
        // No emergency override required
        resetToNormalCycle();

        if (data.vehicle_type !== "none") {
          addLog(`Vehicle detected: ${data.vehicle_type.replace("_", " ")}`, "warning");
          addLog(`Confidence: ${(data.confidence * 100).toFixed(1)}% (below threshold or priority not required)`, "info");
        } else {
          addLog("No emergency vehicle detected in latest analysis.", "success");
        }
        addLog("No emergency priority required for this detection.", "success");
        toast.success("Analysis Complete", {
          description: "No emergency priority required",
        });
        setAnalysisStatus("Analysis complete – no emergency detected");
      }

    } catch (error: any) {
      console.error("Analysis error:", error);
      addLog(`Analysis failed: ${error.message}`, "error");
      setAnalysisStatus("Analysis failed – using safe defaults");
      setHasAnalyzed(true);
      // On failure, fall back to safe state and neutral detection result
      fallbackToSafeState();
      setDetectionResult({
        detectedVehicle: "none",
        confidenceScore: 0,
        directionOfMovement: "unknown",
        priorityRequired: false,
      });
      
      if (error.message?.includes("429")) {
        toast.error("Rate limit exceeded", { description: "Please try again in a moment" });
      } else if (error.message?.includes("402")) {
        toast.error("Payment required", { description: "Please add credits to continue" });
      } else {
        toast.error("Analysis Failed", { description: error.message });
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageUpload = (file: File) => {
    // Upload sound is tied to user interaction, independent of signal state.
    playSound("upload");
    addLog(`Image uploaded: ${file.name}`, "info");

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setImagePreview(base64);
      analyzeImage(base64);
    };
    reader.readAsDataURL(file);
  };

  // Simple assistant question handler that summarizes state and recent logs
  const handleAssistantQuestion = async (question: string): Promise<string> => {
    try {
      const stateSummary = `Mode: ${mode}. Signal state: ${signalState}. Current countdown: ${phaseCountdown}s. Cooldown remaining: ${
        cooldownRemaining ?? 0
      }s. Total emergencies today: ${activity.reduce(
        (sum, p) => sum + p.count,
        0,
      )}.`;

      const recentLogs = logs.slice(-6).map(l => `${l.timestamp} ${l.type}: ${l.message}`).join("\n");

      const { data, error } = await supabase.functions.invoke("traffic-assistant", {
        body: {
          question,
          stateSummary,
          logSummary: recentLogs,
        },
      });

      if (error) {
        console.error("Assistant error:", error);
        return "Assistant could not respond. You can continue operating the signals as normal.";
      }

      if (data?.error) {
        console.error("Assistant function error:", data.error);
        return "Assistant could not respond. You can continue operating the signals as normal.";
      }

      return typeof data?.answer === "string"
        ? data.answer
        : "Assistant response unavailable. Use the signal status and logs to guide decisions.";
    } catch (error) {
      console.error("Assistant unexpected error:", error);
      return "Assistant is temporarily unavailable. Core EVPS control is unaffected.";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Grid pattern overlay */}
      <div className="fixed inset-0 -z-10 opacity-5 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(hsl(var(--primary) / 0.3) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--primary) / 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }} />
      </div>

      {/* Emergency takeover visual banner (no full-screen blur) */}
      {mode === "EMERGENCY" && (
        <div className="emergency-banner">
          <div className="flex items-center gap-3">
            <span className="text-lg font-display font-semibold tracking-wider">
              EMERGENCY PRIORITY ACTIVE
            </span>
            <span className="text-xs font-mono text-destructive-foreground/80">
              North–South priority window in progress
            </span>
          </div>
          <span className="text-xs font-mono">
            Cooldown:{" "}
            {typeof cooldownRemaining === "number" && cooldownRemaining > 0
              ? `${cooldownRemaining}s pending after window`
              : "Not scheduled"}
          </span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Header 
          isEmergencyActive={mode === "EMERGENCY"} 
          isMuted={isMuted}
          onToggleMute={toggleMute}
          theme={theme}
          onThemeChange={setTheme}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <SignalStatusCard
            signalState={signalState}
            mode={mode}
            countdown={phaseCountdown}
            cooldownRemaining={cooldownRemaining}
            onAcknowledgeReset={acknowledgeAndReset}
          />

          <CameraInputCard
            imagePreview={imagePreview}
            onImageUpload={handleImageUpload}
            isAnalyzing={isAnalyzing}
          />

          <DetectionResultCard
            result={detectionResult}
            analysisStatus={analysisStatus}
            hasAnalyzed={hasAnalyzed}
          />

          <ImpactSummaryCard
            totalEmergencies={activity.reduce((sum, p) => sum + p.count, 0)}
            averageDelayAvoidedSeconds={
              activity.reduce((sum, p) => sum + p.count, 0) > 0
                ? (activity.reduce((sum, p) => sum + p.count, 0) * 30) /
                  Math.max(activity.reduce((sum, p) => sum + (p.count > 0 ? 1 : 0), 0), 1)
                : 0
            }
            responseImprovementPercent={
              Math.min(
                60,
                activity.reduce((sum, p) => sum + p.count, 0) * 5 + (mode === "EMERGENCY" ? 10 : 0),
              )
            }
          />

          <EmergencyActivityPanel data={activity} />

          <TrafficAssistantPanel onAsk={handleAssistantQuestion} />

          <ActionLogPanel logs={logs} />
        </div>

        {/* Simulation Disclaimer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-muted-foreground/70 font-body">
            ⚠️ This is a simulated decision-support system. Signal timing changes shown are for demonstration purposes only.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;

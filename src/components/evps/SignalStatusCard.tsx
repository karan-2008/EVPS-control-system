import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrafficCone } from "lucide-react";
import type { SignalState } from "@/lib/signalState";

interface SignalStatusCardProps {
  signalState: SignalState;
  mode: "NORMAL" | "EMERGENCY";
  countdown: number;
  cooldownRemaining: number | null;
  onAcknowledgeReset: () => void;
}

type LightColor = "GREEN" | "YELLOW" | "RED" | "OFF";

function SignalLight({ state }: { state: LightColor }) {
  const glowClasses = {
    GREEN: "bg-signal-green signal-glow-green",
    RED: "bg-signal-red signal-glow-red",
    YELLOW: "bg-signal-amber signal-glow-amber",
    OFF: "bg-signal-off",
  };

  return (
    <div
      className={`w-6 h-6 rounded-full signal-light ${glowClasses[state]}`}
      aria-label={`Signal ${state}`}
    />
  );
}

function TrafficLightUnit({
  label,
  activeColor,
  isActive,
}: {
  label: string;
  activeColor: LightColor;
  isActive: boolean;
}) {
  const dimmed = !isActive;

  return (
    <div
      className={`flex items-center justify-between py-4 px-4 rounded-xl border border-border/50 ${
        dimmed ? "bg-secondary/10 opacity-50" : "bg-secondary/30"
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="flex flex-col gap-1.5 p-2 bg-muted/50 rounded-lg">
          <SignalLight state={activeColor === "RED" ? "RED" : "OFF"} />
          <SignalLight state={activeColor === "YELLOW" ? "YELLOW" : "OFF"} />
          <SignalLight state={activeColor === "GREEN" ? "GREEN" : "OFF"} />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground font-display tracking-wide">
            {label}
          </p>
        </div>
      </div>
      <div
        className={`px-3 py-1.5 rounded-lg text-xs font-bold font-display tracking-wider ${
          activeColor === "GREEN"
            ? "bg-signal-green/20 text-signal-green"
            : activeColor === "RED"
            ? "bg-signal-red/20 text-signal-red"
            : activeColor === "YELLOW"
            ? "bg-signal-amber/20 text-signal-amber"
            : "bg-secondary/40 text-muted-foreground"
        }`}
      >
        {activeColor === "OFF" ? "RED" : activeColor}
      </div>
    </div>
  );
}

export function SignalStatusCard({
  signalState,
  mode,
  countdown,
  cooldownRemaining,
  onAcknowledgeReset,
}: SignalStatusCardProps) {
  const formatSeconds = (value: number) => {
    const seconds = Math.max(0, Math.floor(value));
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  const isNSActive =
    signalState === "NS_GREEN" || signalState === "NS_YELLOW" || signalState === "NS_RED";

  const nsColor: LightColor =
    signalState === "NS_GREEN"
      ? "GREEN"
      : signalState === "NS_YELLOW"
      ? "YELLOW"
      : "RED";

  const ewColor: LightColor =
    mode === "EMERGENCY"
      ? "RED" // Frozen RED HOLD during emergency
      : signalState === "EW_GREEN"
      ? "GREEN"
      : signalState === "EW_YELLOW"
      ? "YELLOW"
      : "RED";

  return (
    <Card className="glass-card card-3d border-0">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-display font-semibold tracking-wide flex items-center gap-3 text-foreground">
          <div className="p-2 rounded-lg bg-primary/20">
            <TrafficCone className="w-5 h-5 text-primary" />
          </div>
          Signal Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Large primary countdown timer */}
        <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-secondary/40 border border-border/60">
          <div className="flex items-center gap-2 text-xs font-body text-muted-foreground">
            <span className="text-base">🚦</span>
            <span>{mode === "EMERGENCY" ? "Emergency Countdown" : "Normal Signal Cycle"}</span>
          </div>
          <div className="font-display font-semibold text-3xl tracking-[0.2em]">
            {formatSeconds(countdown)}
          </div>
        </div>

        {/* North–South axis */}
        <TrafficLightUnit
          label="North–South"
          activeColor={nsColor}
          isActive={isNSActive}
        />
        {/* East–West axis (greyed when NS is active) */}
        <TrafficLightUnit
          label="East–West"
          activeColor={ewColor}
          isActive={!isNSActive}
        />
        
        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <span className="text-sm text-muted-foreground font-body">Signal Mode</span>
          <span className={`text-sm font-display font-bold tracking-wider ${
            mode === "EMERGENCY" ? "text-status-emergency glow-emergency" : "text-primary glow-text"
          }`}>
            {mode}
          </span>
        </div>

        {/* Cooldown and manual override area */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-muted-foreground font-body">
            {mode === "EMERGENCY"
              ? "North–South GREEN, East–West RED HOLD"
              : "Automated fixed-time cycle"}
            {typeof cooldownRemaining === "number" && cooldownRemaining > 0
              ? ` • Cooldown: ${cooldownRemaining}s`
              : ""}
          </span>
          {mode === "EMERGENCY" && (
            <button
              type="button"
              onClick={onAcknowledgeReset}
              className="px-3 py-1.5 rounded-md text-xs font-display font-semibold tracking-wider bg-status-emergency/10 text-status-emergency border border-status-emergency/40 hover:bg-status-emergency/20 transition-colors"
            >
              Acknowledge &amp; Reset
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

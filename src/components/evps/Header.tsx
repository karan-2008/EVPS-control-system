import { Volume2, VolumeX, Activity } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  isEmergencyActive: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  theme: "authority" | "daylight";
  onThemeChange: (theme: "authority" | "daylight") => void;
}

export function Header({ isEmergencyActive, isMuted, onToggleMute, theme, onThemeChange }: HeaderProps) {
  return (
    <header className="relative">
      {/* Background glow effect */}
      <div className="absolute inset-0 -z-10">
        <div className={`absolute inset-0 rounded-2xl blur-3xl transition-all duration-1000 ${
          isEmergencyActive 
            ? "bg-status-emergency/20" 
            : "bg-primary/10"
        }`} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-6 glass-card rounded-2xl card-3d">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${
            isEmergencyActive 
              ? "bg-status-emergency/20 text-status-emergency" 
              : "bg-primary/20 text-primary"
          }`}>
            <Activity className={`w-8 h-8 ${isEmergencyActive ? "animate-pulse" : ""}`} />
          </div>
          <div>
            <h1 className={`text-2xl sm:text-3xl font-display font-bold tracking-wider ${
              isEmergencyActive ? "glow-emergency text-status-emergency" : "glow-text text-primary"
            }`}>
              EVPS CONTROL
            </h1>
            <p className="text-sm text-muted-foreground font-body mt-1 tracking-wide">
              Intersection: Wardha Road × Ramdaspeth
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Select value={theme} onValueChange={value => onThemeChange(value as HeaderProps["theme"])}>
            <SelectTrigger className="h-9 w-40 rounded-xl bg-secondary/60 border-border/60 text-xs font-mono">
              <SelectValue placeholder="Theme" />
            </SelectTrigger>
            <SelectContent className="text-xs font-mono">
              <SelectItem value="authority">Authority Dark</SelectItem>
              <SelectItem value="daylight">Daylight Operations</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleMute}
            className="h-10 w-10 rounded-xl bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground"
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Button>

          <div className={`${
            isEmergencyActive ? "status-badge-emergency" : "status-badge-normal"
          }`}>
            {isEmergencyActive ? "⚠ EMERGENCY ACTIVE" : "● NORMAL MODE"}
          </div>
        </div>
      </div>
    </header>
  );
}

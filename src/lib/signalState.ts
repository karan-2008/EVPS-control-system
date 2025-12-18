// Shared signal state definitions for the EVPS dashboard.
// This ensures a single source of truth for valid signal states
// across the app without introducing circular imports.

export type SignalState =
  | "NS_GREEN"
  | "NS_YELLOW"
  | "NS_RED"
  | "EW_GREEN"
  | "EW_YELLOW"
  | "EW_RED";



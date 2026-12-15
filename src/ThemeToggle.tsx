import { Monitor, Moon, Sun } from "lucide-react";
import { useThemePreference, type ThemePreference } from "./theme";

export interface ThemeToggleProps {
  disabled?: boolean;
  className?: string;
}

const ORDER: readonly ThemePreference[] = ["system", "light", "dark"];

const LABELS: Record<ThemePreference, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

const ICONS = {
  system: Monitor,
  light: Sun,
  dark: Moon,
} as const;

export function ThemeToggle({ disabled, className }: ThemeToggleProps) {
  const [preference, setPreference] = useThemePreference();
  const next = ORDER[(ORDER.indexOf(preference) + 1) % ORDER.length];
  const Icon = ICONS[preference];
  const label = `Theme: ${LABELS[preference]}`;

  return (
    <button
      type="button"
      data-header-action=""
      className={className ? `pq-theme-toggle ${className}` : "pq-theme-toggle"}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => setPreference(next)}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}

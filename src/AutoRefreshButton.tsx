import { RefreshCw, RefreshCwOff } from "lucide-react";

export function AutoRefreshButton({
  active,
  disabled,
  label,
  onToggle,
}: {
  active: boolean;
  disabled?: boolean;
  label?: string;
  onToggle: () => void;
}) {
  const Icon = active ? RefreshCw : RefreshCwOff;
  return (
    <button
      type="button"
      className="pq-auto-refresh"
      data-labelled={label ? "" : undefined}
      aria-label="Auto-refresh"
      aria-pressed={active}
      title={active ? "Pause auto-refresh" : "Enable auto-refresh"}
      disabled={disabled}
      onClick={onToggle}
    >
      <Icon size={16} aria-hidden="true" />
      {label && <span className="pq-auto-refresh-label">{label}</span>}
    </button>
  );
}

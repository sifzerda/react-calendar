// src/components/UserInput.jsx

import { UserRound } from "lucide-react";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";

export default function UserInput() {
  const name = useUserStore((s) => s.name);
  const setName = useUserStore((s) => s.setName);
  const saving = useAvailabilityStore((s) => s.saving);
const cancelPreview = useSelectionStore((s) => s.cancelPreview);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="user-name" className="text-sm font-medium text-app-secondary">
        Your name
      </label>

      <div className="flex max-w-sm items-center gap-3 rounded-lg border border-app-border-strong bg-app-surface px-3">
        <UserRound size={18} className="shrink-0 text-app-muted" />

        <input
          id="user-name"
          type="text"
          value={name}
          maxLength={40}
          disabled={saving}
          placeholder="Enter your unique name"
          onChange={(e) => {
            cancelPreview();
            setName(e.target.value);
          }}
          autoComplete="nickname"
          className="min-w-0 w-full bg-transparent py-3 text-sm outline-none disabled:opacity-50"
        />
      </div>

      <p className="text-xs text-app-muted">
        Your display name must be unique and will be saved with your changes.
      </p>
    </div>
  );
}
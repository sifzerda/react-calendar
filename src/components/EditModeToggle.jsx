// src/components/EditModeToggle.jsx

import { Pencil, LoaderCircle } from "lucide-react";
import useCalendarStore from "../store/useCalendarStore";
import useUserStore from "../store/useUserStore";
import useOnlineStatus from "../hooks/useOnlineStatus";

export default function EditModeToggle() {
  const isEditing = useCalendarStore((s) => s.isEditing);
  const startEditing = useCalendarStore((s) => s.startEditing);

  const authenticate = useUserStore((s) => s.authenticate);
  const authLoading = useUserStore((s) => s.authLoading);

  const online = useOnlineStatus();

  async function handleEdit() {
    if (!online || authLoading) return;

    const authenticated = await authenticate();

    if (authenticated) startEditing();
  }

  if (isEditing) return null;

  const Icon = authLoading ? LoaderCircle : Pencil;

  return (
    <button
      type="button"
      disabled={!online || authLoading}
      onClick={handleEdit}
      className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Icon size={17} className={authLoading ? "animate-spin" : ""} />

      {authLoading ? "Connecting..." : "Edit availability"}
    </button>
  );
}
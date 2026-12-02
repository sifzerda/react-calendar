// src/hooks/useUnsavedChanges.js
import { useEffect } from "react";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useUserStore from "../store/useUserStore";
import useCalendarStore from "../store/useCalendarStore";
export default function useUnsavedChanges() {
  const hasPendingChanges = useAvailabilityStore((s) => s.saving || Object.keys(s.drafts).length > 0);
  const isEditing = useCalendarStore((s) => s.isEditing);
  const nameChanged = useUserStore((s) => s.name.trim() !== s.savedName);
  const dirty = isEditing && (hasPendingChanges || nameChanged);

  useEffect(() => {
    if (!dirty) return;

    function handleBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [dirty]);
}
// src/hooks/useUnsavedChanges.js

import { useEffect } from "react";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useUserStore from "../store/useUserStore";
import useCalendarStore from "../store/useCalendarStore";

export default function useUnsavedChanges() {
  const count = useAvailabilityStore((s) => Object.keys(s.drafts).length);
  const saving = useAvailabilityStore((s) => s.saving);
  const isEditing = useCalendarStore((s) => s.isEditing);

  const name = useUserStore((s) => s.name);
  const savedName = useUserStore((s) => s.savedName);

  const dirty = isEditing && (count > 0 || name.trim() !== savedName || saving);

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
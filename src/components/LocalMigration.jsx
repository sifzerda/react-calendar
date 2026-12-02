// src/components/LocalMigration.jsx

import { useState } from "react";
import { Database, Download, X } from "lucide-react";
import { getLegacyEntries, clearLegacyData } from "../utils/migrationUtils";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useUserStore from "../store/useUserStore";
import useOnlineStatus from "../hooks/useOnlineStatus";

export default function LocalMigration({ imported, setImported }) {
  const [entries, setEntries] = useState(getLegacyEntries);

  const name = useUserStore((s) => s.name);
  const saving = useAvailabilityStore((s) => s.saving);
  const importLegacyEntries = useAvailabilityStore((s) => s.importLegacyEntries);
  const online = useOnlineStatus();

  const count = Object.keys(entries).length;

  if (!count) return null;

  function handleImport() {
    if (importLegacyEntries(entries)) {
      setImported(true);
    }
  }

  function handleDiscard() {
    if (!window.confirm("Permanently discard your previous local availability?")) {
      return;
    }

    clearLegacyData();
    setEntries({});
  }

  return (
    <div className="mx-4 mt-4 rounded-lg border border-app-border bg-accent-soft p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-accent-text">
        <Database size={18} />
        Previous local availability
      </div>

      <p className="mt-2 text-sm text-accent-text">
        {imported
          ? "Your local entries have been added to your pending changes."
          : `${count} local availability entries are available to import. Existing online entries for the same dates may be replaced.`}
      </p>

      {!imported && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!name.trim() || saving || !online}
            onClick={handleImport}
            className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm text-white disabled:opacity-40"
          >
            <Download size={16} />
            Import entries
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleDiscard}
            className="flex items-center gap-2 rounded-md border border-app-border bg-app-surface px-3 py-2 text-sm text-accent-text"
          >
            <X size={16} />
            Discard local entries
          </button>
        </div>
      )}
    </div>
  );
}
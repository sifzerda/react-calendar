// src/utils/migrationUtils.js

const LEGACY_USER_KEY = "availability-user";
const LEGACY_DATA_KEY = "availability-data";

function readLegacyState(key) {
  try {
    return JSON.parse(localStorage.getItem(key))?.state ?? null;
  } catch {
    return null;
  }
}

export function getLegacyPreferences() {
  const user = readLegacyState(LEGACY_USER_KEY);
  const data = readLegacyState(LEGACY_DATA_KEY);

  return {
    name: user?.name ?? "",
    selectedStatus: data?.selectedStatus ?? "available",
    startTime: data?.startTime ?? "09:00",
    endTime: data?.endTime ?? "17:00",
  };
}

export function getLegacyEntries() {
  const user = readLegacyState(LEGACY_USER_KEY);
  const data = readLegacyState(LEGACY_DATA_KEY);

  if (!user?.userId || !data?.entries) return {};

  const entries = {};

  for (const [date, day] of Object.entries(data.entries)) {
    const entry = day[user.userId];

    if (entry) entries[date] = entry;
  }

  return entries;
}

export function clearLegacyData() {
  localStorage.removeItem(LEGACY_USER_KEY);
  localStorage.removeItem(LEGACY_DATA_KEY);
}
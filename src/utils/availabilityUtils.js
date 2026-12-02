// src/utils/availabilityUtils.js
import { STATUS } from "../constants/availability";

export function isEveryoneAvailable(entries, participantIds) {
  if (!participantIds.length) return false;

  return participantIds.every(
    (userId) => entries[userId]?.status === STATUS.AVAILABLE
  );
}
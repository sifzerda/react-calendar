import { Check, X, HelpCircle, Clock, Eraser } from "lucide-react";

export const STATUS = Object.freeze({
  AVAILABLE: "available",
  UNAVAILABLE: "unavailable",
  MAYBE: "maybe",
  PARTIAL: "partial",
  CLEAR: "clear",
});

export const AVAILABILITY = {
  [STATUS.AVAILABLE]: {
    label: "Available",
    icon: Check,
    background: "bg-green-600",
    text: "text-white",
    hover: "hover:bg-green-700",
  },
  [STATUS.UNAVAILABLE]: {
    label: "Unavailable",
    icon: X,
    background: "bg-orange-500",
    text: "text-white",
    hover: "hover:bg-orange-600",
  },
  [STATUS.MAYBE]: {
    label: "Maybe",
    icon: HelpCircle,
    background: "bg-yellow-400",
    text: "text-gray-900",
    hover: "hover:bg-yellow-500",
  },
  [STATUS.PARTIAL]: {
    label: "Partial",
    icon: Clock,
    background: "bg-blue-600",
    text: "text-white",
    hover: "hover:bg-blue-700",
  },
  [STATUS.CLEAR]: {
    label: "Clear",
    icon: Eraser,
    background: "bg-gray-200",
    text: "text-gray-800",
    hover: "hover:bg-gray-300",
  },
};

export const AVAILABILITY_STATUSES = Object.values(STATUS);
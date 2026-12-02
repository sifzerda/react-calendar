// src/hooks/useCalendarSelection.js
import { useRef, useCallback, useEffect } from "react";
import useCalendarStore from "../store/useCalendarStore";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";
import { STATUS } from "../constants/availability";
import { getDateRange } from "../utils/selectionUtils";
import { getCalendarDays } from "../utils/calendarUtils";

const TAP_THRESHOLD = 10;

function canApplyAvailability() {
  const { isEditing, currentMonth } = useCalendarStore.getState();
  const { userId, name } = useUserStore.getState();

  const { selectedStatus, startTime, endTime, saving, loading, loadedRange } = useAvailabilityStore.getState();
  const { previewLoading } = useSelectionStore.getState();

  if (!navigator.onLine || !isEditing || saving || loading || !loadedRange) return false;
  if (!userId || !name.trim() || previewLoading) return false;

  const days = getCalendarDays(currentMonth);

  if (loadedRange.startDate !== days[0].id || loadedRange.endDate !== days[days.length - 1].id) {
    return false;
  }

  if (selectedStatus === STATUS.PARTIAL) {
    return Boolean(startTime && endTime && startTime < endTime);
  }

  return true;
}

function getDateFromElement(element, container) {
  const cell = element?.closest?.("[data-calendar-date]");

  return cell && container.contains(cell) ? cell.dataset.calendarDate : null;
}

function selectDate(date, shiftKey = false) {
  if (!date || !canApplyAvailability()) return;

  const selection = useSelectionStore.getState();

  selection.cancelPreview();

  if (shiftKey && selection.anchorDate) {
    void selection.preparePreview(getDateRange(selection.anchorDate, date));
    return;
  }

  const { userId, name } = useUserStore.getState();

  useAvailabilityStore.getState().applyAvailability([date], { userId, name });
  selection.setAnchorDate(date);
}

export default function useCalendarSelection() {
  const gesture = useRef(null);

  const currentMonth = useCalendarStore((s) => s.currentMonth);
  const isEditing = useCalendarStore((s) => s.isEditing);
  const touchMode = useSelectionStore((s) => s.touchMode);

  /* -------------------- CLEANUP -------------------- */

  useEffect(() => {
    return () => {
      const current = gesture.current;

      gesture.current = null;

      if (current?.container.hasPointerCapture(current.pointerId)) {
        current.container.releasePointerCapture(current.pointerId);
      }

      useSelectionStore.getState().clearHighlight();
    };
  }, [currentMonth, isEditing, touchMode]);

  /* -------------------- POINTER DOWN -------------------- */

  const onPointerDown = useCallback((event) => {
    if (!event.isPrimary || event.button !== 0 || !canApplyAvailability()) return;

    const container = event.currentTarget;
    const date = getDateFromElement(event.target, container);

    if (!date) return;

    const selection = useSelectionStore.getState();
    const tapOnly = event.pointerType === "touch" && selection.touchMode === "tap";

    if (!tapOnly) selection.cancelPreview();

    gesture.current = {
      container,
      pointerId: event.pointerId,
      startDate: date,
      startX: event.clientX,
      startY: event.clientY,
      shiftKey: event.shiftKey,
      tapOnly,
      moved: false,
      dates: new Set([date]),
    };

    if (tapOnly) return;

    container.setPointerCapture(event.pointerId);

    const dates = event.shiftKey && selection.anchorDate
      ? getDateRange(selection.anchorDate, date)
      : [date];

    selection.setHighlightedDates(dates);
  }, []);

  /* -------------------- POINTER MOVE -------------------- */

  const onPointerMove = useCallback((event) => {
    const current = gesture.current;

    if (!current || current.pointerId !== event.pointerId) return;

    if (current.tapOnly) {
      const distance = Math.hypot(event.clientX - current.startX, event.clientY - current.startY);

      if (distance > TAP_THRESHOLD) current.moved = true;

      return;
    }

    if (current.shiftKey) return;

    const element = document.elementFromPoint(event.clientX, event.clientY);
    const date = getDateFromElement(element, event.currentTarget);

    if (!date || current.dates.has(date)) return;

    current.dates.add(date);

    useSelectionStore.getState().setHighlightedDates(current.dates);
  }, []);

  /* -------------------- POINTER UP -------------------- */

  const onPointerUp = useCallback((event) => {
    const current = gesture.current;

    if (!current || current.pointerId !== event.pointerId) return;

    gesture.current = null;

    const selection = useSelectionStore.getState();

    selection.clearHighlight();

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (!canApplyAvailability()) return;

    const element = document.elementFromPoint(event.clientX, event.clientY);
    const finalDate = getDateFromElement(element, event.currentTarget);

    if (current.tapOnly) {
      const distance = Math.hypot(event.clientX - current.startX, event.clientY - current.startY);

      if (!current.moved && distance <= TAP_THRESHOLD && finalDate === current.startDate) {
        selectDate(current.startDate);
      }

      return;
    }

    if (current.shiftKey) {
      selectDate(current.startDate, true);
      return;
    }

    if (finalDate) current.dates.add(finalDate);

    const dates = [...current.dates];

    selection.setAnchorDate(current.startDate);

    if (dates.length === 1) {
      selectDate(dates[0]);
    } else {
      void selection.preparePreview(dates);
    }
  }, []);

  /* -------------------- CANCEL -------------------- */

  const cancelGesture = useCallback((event) => {
    if (gesture.current?.pointerId !== event.pointerId) return;

    gesture.current = null;

    useSelectionStore.getState().clearHighlight();

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  const onLostPointerCapture = useCallback((event) => {
    if (gesture.current?.pointerId !== event.pointerId) return;

    gesture.current = null;

    useSelectionStore.getState().clearHighlight();
  }, []);

  /* -------------------- KEYBOARD CLICK -------------------- */

  const onClick = useCallback((event) => {
    if (event.detail !== 0) return;

    const date = getDateFromElement(event.target, event.currentTarget);

    selectDate(date, event.shiftKey);
  }, []);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: cancelGesture,
    onLostPointerCapture,
    onClick,
  };
}
// src/hooks/useCalendarSelection.js
import { useRef, useCallback, useEffect } from "react";
import useCalendarStore from "../store/useCalendarStore";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import useSelectionStore from "../store/useSelectionStore";
import { STATUS } from "../constants/availability";
import { getDateRange } from "../utils/selectionUtils";

function canApplyAvailability() {
  const { isEditing } = useCalendarStore.getState();
  const { userId, name } = useUserStore.getState();

  const { selectedStatus, startTime, endTime, saving, loading, loadedRange } =
    useAvailabilityStore.getState();

  const { previewLoading } = useSelectionStore.getState();

  if (!navigator.onLine || !isEditing || saving || loading || !loadedRange) return false;
  if (!userId || !name.trim() || previewLoading) return false;

  if (selectedStatus === STATUS.PARTIAL) {
    return Boolean(startTime && endTime && startTime < endTime);
  }

  return true;
}

function getDateFromElement(element, container) {
  const cell = element?.closest?.("[data-calendar-date]");

  if (!cell || !container.contains(cell)) return null;

  return cell.dataset.calendarDate;
}

function selectDate(date, shiftKey = false) {
  if (!date || !canApplyAvailability()) return;

  const selection = useSelectionStore.getState();

  selection.cancelPreview();

  if (shiftKey && selection.anchorDate) {
    const dates = getDateRange(selection.anchorDate, date);

    void selection.preparePreview(dates);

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

  useEffect(() => {
    return () => {
      gesture.current = null;
      useSelectionStore.getState().clearHighlight();
    };
  }, [currentMonth, isEditing]);

  const onPointerDown = useCallback((event) => {
    if (!event.isPrimary || event.button !== 0 || !canApplyAvailability()) return;

    const container = event.currentTarget;
    const date = getDateFromElement(event.target, container);

    if (!date) return;

    const selection = useSelectionStore.getState();

    selection.cancelPreview();

    gesture.current = {
      pointerId: event.pointerId,
      startDate: date,
      shiftKey: event.shiftKey,
      dates: new Set([date]),
    };

    container.setPointerCapture(event.pointerId);

    if (event.shiftKey && selection.anchorDate) {
      selection.setHighlightedDates(getDateRange(selection.anchorDate, date));
    } else {
      selection.setHighlightedDates([date]);
    }
  }, []);

  const onPointerMove = useCallback((event) => {
    const current = gesture.current;

    if (!current || current.pointerId !== event.pointerId) return;
    if (current.shiftKey) return;

    const element = document.elementFromPoint(event.clientX, event.clientY);
    const date = getDateFromElement(element, event.currentTarget);

    if (!date || current.dates.has(date)) return;

    current.dates.add(date);

    useSelectionStore.getState().setHighlightedDates(current.dates);
  }, []);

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
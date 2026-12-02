// src/hooks/useCalendarSelection.js

import { useRef, useCallback } from "react";
import useUserStore from "../store/useUserStore";
import useAvailabilityStore from "../store/useAvailabilityStore";
import { STATUS } from "../constants/availability";

function canApplyAvailability() {
  const { isEditing } = useCalendarStore.getState();
  const { userId, name } = useUserStore.getState();

  const { selectedStatus, startTime, endTime, saving, loading, loadedRange } =
    useAvailabilityStore.getState();

  if (!navigator.onLine || !isEditing || saving || loading || !loadedRange) {
    return false;
  }

  if (!userId || !name.trim()) return false;

  if (selectedStatus === STATUS.PARTIAL) {
    return Boolean(startTime && endTime && startTime < endTime);
  }

  return true;
}

function applyDate(date) {
  if (!date || !canApplyAvailability()) return;

  const { userId, name } = useUserStore.getState();

  useAvailabilityStore.getState().applyAvailability([date], { userId, name });
}

function getDateFromElement(element, container) {
  const cell = element?.closest?.("[data-calendar-date]");

  if (!cell || !container.contains(cell)) return null;

  return cell.dataset.calendarDate;
}

export default function useCalendarSelection() {
  const gesture = useRef(null);

  const visitDate = useCallback((date) => {
    const current = gesture.current;

    if (!date || !current || current.visited.has(date)) return;

    current.visited.add(date);
    applyDate(date);
  }, []);

  const onPointerDown = useCallback((event) => {
    if (!event.isPrimary || event.button !== 0 || !canApplyAvailability()) {
      return;
    }

    const container = event.currentTarget;
    const date = getDateFromElement(event.target, container);

    if (!date) return;

    gesture.current = {
      pointerId: event.pointerId,
      visited: new Set(),
    };

    container.setPointerCapture(event.pointerId);
    visitDate(date);
  }, [visitDate]);

  const onPointerMove = useCallback((event) => {
    if (gesture.current?.pointerId !== event.pointerId) return;

    const element = document.elementFromPoint(event.clientX, event.clientY);
    const date = getDateFromElement(element, event.currentTarget);

    visitDate(date);
  }, [visitDate]);

  const finishGesture = useCallback((event) => {
    if (gesture.current?.pointerId !== event.pointerId) return;

    gesture.current = null;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  const onLostPointerCapture = useCallback((event) => {
    if (gesture.current?.pointerId === event.pointerId) {
      gesture.current = null;
    }
  }, []);

  const onClick = useCallback((event) => {
    // Keyboard and assistive technology activation.
    // Mouse and touch input are handled by pointer events.
    if (event.detail !== 0) return;

    const date = getDateFromElement(event.target, event.currentTarget);

    applyDate(date);
  }, []);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: finishGesture,
    onPointerCancel: finishGesture,
    onLostPointerCapture,
    onClick,
  };
}
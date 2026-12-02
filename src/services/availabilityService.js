// src/services/availabilityService.js

import { supabase } from "../lib/supabase";

const PAGE_SIZE = 500;
const BATCH_SIZE = 200;

function chunk(items, size) {
  const chunks = [];

  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }

  return chunks;
}

function normaliseEntry(row) {
  return {
    userId: row.user_id,
    name: row.profiles?.display_name ?? "Unknown user",
    status: row.status,
    startTime: row.start_time?.slice(0, 5) ?? null,
    endTime: row.end_time?.slice(0, 5) ?? null,
  };
}

export async function fetchAvailability(startDate, endDate) {
  const entries = {};
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("availability")
      .select(`
        user_id,
        date,
        status,
        start_time,
        end_time,
        profiles(display_name)
      `)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date")
      .order("user_id")
      .range(offset, offset + PAGE_SIZE - 1);

    if (error) throw error;

    for (const row of data) {
      entries[row.date] ??= {};
      entries[row.date][row.user_id] = normaliseEntry(row);
    }

    if (data.length < PAGE_SIZE) break;

    offset += PAGE_SIZE;
  }

  return entries;
}

export async function saveAvailability(userId, drafts) {
  const updates = [];
  const deletions = [];

  for (const [date, entry] of Object.entries(drafts)) {
    if (entry === null) {
      deletions.push(date);
      continue;
    }

    updates.push({
      user_id: userId,
      date,
      status: entry.status,
      start_time: entry.startTime,
      end_time: entry.endTime,
    });
  }

  for (const batch of chunk(updates, BATCH_SIZE)) {
    const { error } = await supabase
      .from("availability")
      .upsert(batch, { onConflict: "user_id,date" });

    if (error) throw error;
  }

  for (const batch of chunk(deletions, BATCH_SIZE)) {
    const { error } = await supabase
      .from("availability")
      .delete()
      .eq("user_id", userId)
      .in("date", batch);

    if (error) throw error;
  }
}

export async function fetchUserAvailability(userId, dates) {
  const entries = {};

  for (const batch of chunk([...new Set(dates)], BATCH_SIZE)) {
    const { data, error } = await supabase
      .from("availability")
      .select("user_id, date, status, start_time, end_time")
      .eq("user_id", userId)
      .in("date", batch);

    if (error) throw error;

    for (const row of data) {
      entries[row.date] = normaliseEntry(row);
    }
  }

  return entries;
}
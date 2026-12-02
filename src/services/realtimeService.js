// src/services/realtimeService.js
import { supabase } from "../lib/supabase";

let channelSequence = 0;

export function subscribeToCalendar({ dates, onChange, onStatus }) {
  const visibleDates = new Set(dates);
  const channelName = `calendar-${++channelSequence}`;
  const filter = `date=in.(${dates.join(",")})`;

  const channel = supabase.channel(channelName);

  for (const event of ["INSERT", "UPDATE"]) {
    channel.on("postgres_changes", {
      event,
      schema: "public",
      table: "availability",
      filter,
    }, () => onChange());
  }

  channel.on("postgres_changes", {
    event: "DELETE",
    schema: "public",
    table: "availability",
  }, (payload) => {
    const date = payload.old?.date;

    if (!date || visibleDates.has(date)) {
      onChange();
    }
  });

  channel.on("postgres_changes", {
    event: "*",
    schema: "public",
    table: "profiles",
  }, () => onChange());

  channel.subscribe((status, error) => {
    onStatus(status, error);
  });

  return () => {
    void supabase.removeChannel(channel);
  };
}
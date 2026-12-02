// src/services/profileService.js

import { supabase } from "../lib/supabase";

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function saveProfile(userId, name) {
  const displayName = name.trim();

  if (!displayName || displayName.length > 40) {
    throw new Error("Enter a name between 1 and 40 characters.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert({
      id: userId,
      display_name: displayName,
    }, {
      onConflict: "id",
    })
    .select("id, display_name")
    .single();

  if (error?.code === "23505") {
    throw new Error("That name is already taken. Please choose another.");
  }

  if (error) throw error;

  return data;
}

export async function fetchParticipantIds() {
  const ids = [];
  const PAGE_SIZE = 500;

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .order("id")
      .range(offset, offset + PAGE_SIZE - 1);

    if (error) throw error;

    ids.push(...data.map((profile) => profile.id));

    if (data.length < PAGE_SIZE) break;
  }

  return ids;
}
// src/services/identityService.js
import { supabase } from "../lib/supabase";

let authenticationPromise = null;
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

async function authenticate() {
  const session = await getSession();
  if (session?.user) return session.user;
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!data.user) {
    throw new Error("Unable to create an anonymous identity.");
  }
  return data.user;
}
export function ensureAuthenticated() {
  if (!authenticationPromise) {
    authenticationPromise = authenticate().finally(() => {
      authenticationPromise = null;
    });
  }
  return authenticationPromise;
}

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

// src/services/authService.js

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
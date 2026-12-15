import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

// Czytelny ekran konfiguracji zamiast awarii aplikacji przy brakujących danych.
export const hasSupabaseConfig = Boolean(
  url && key && /^https:\/\//.test(url) &&
  !url.includes('TWOJ_PROJEKT') && !key.includes('TUTAJ_WSTAW')
);

export const supabase = hasSupabaseConfig
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

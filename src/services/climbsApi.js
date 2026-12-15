import { supabase } from './supabaseClient.js';
import { calculateXP } from '../utils/scoring.js';
import { normalizeStyle } from '../data/grades.js';

// Jedna warstwa dostępu do danych — komponenty nie piszą zapytań SQL.
const fields = 'id, nazwa, skala, trudnosc, styl, xp, created_at';

function throwIfError(error) {
  if (error) throw new Error(error.message);
}

function asClimb(row) {
  return {
    id: row.id,
    nazwa: row.nazwa,
    skala: row.skala,
    trudnosc: row.trudnosc,
    styl: normalizeStyle(row.styl),
    xp: Number(row.xp),
    created_at: row.created_at,
  };
}

function formColumns(form) {
  return {
    nazwa: form.nazwa.trim(),
    skala: form.skala,
    trudnosc: form.trudnosc,
    styl: normalizeStyle(form.styl),
    xp: calculateXP(form),
  };
}

export async function listClimbs(userId) {
  const all = [];
  const pageSize = 500;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase.from('climbs')
      .select(fields)
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);
    throwIfError(error);
    all.push(...data.map(asClimb));
    if (data.length < pageSize) break;
  }
  return all;
}

export async function createClimb(userId, form) {
  const { data, error } = await supabase.from('climbs')
    .insert({ ...formColumns(form), user_id: userId })
    .select(fields)
    .single();
  throwIfError(error);
  return asClimb(data);
}

export async function updateClimb(userId, id, form) {
  const { data, error } = await supabase.from('climbs')
    .update(formColumns(form))
    .eq('id', id)
    .eq('user_id', userId)
    .select(fields)
    .single();
  throwIfError(error);
  return asClimb(data);
}

export async function deleteClimb(userId, id) {
  const { data, error } = await supabase.from('climbs')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select('id');
  throwIfError(error);
  if (!data?.length) throw new Error('Nie znaleziono drogi do usunięcia. Odśwież historię.');
}

export async function appendImportedClimbs(userId, importedClimbs) {
  if (!importedClimbs.length) return [];
  // Nowe UUID nadaje baza; import NIGDY nie kasuje istniejących danych.
  // Pojedynczy INSERT jest transakcją: przy błędzie nie wykonuje części importu.
  const payload = importedClimbs.map(climb => ({
    ...formColumns(climb),
    user_id: userId,
  }));
  const { error } = await supabase.from('climbs').insert(payload);
  throwIfError(error);
  return payload.length;
}

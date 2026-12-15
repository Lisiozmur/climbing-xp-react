import { supabase } from './supabaseClient.js';
import { validateUsername } from '../utils/social.js';

function check(error) {
  if (!error) return;
  if (error.code === '23505') throw new Error('Ta nazwa użytkownika jest już zajęta.');
  throw new Error(error.message);
}

export async function getMyProfile(userId) {
  const { data, error } = await supabase.from('profiles')
    .select('id, username, share_progress').eq('id', userId).maybeSingle();
  check(error);
  return data;
}

export async function saveMyProfile(userId, name, shareProgress, alreadyExists) {
  const username = validateUsername(name);
  const columns = { username, share_progress: Boolean(shareProgress) };
  // Osobne INSERT/UPDATE: aplikacja nie potrzebuje uprawnienia UPDATE na kolumnie id.
  const request = alreadyExists
    ? supabase.from('profiles').update(columns).eq('id', userId)
    : supabase.from('profiles').insert({ id: userId, ...columns });
  const { data, error } = await request.select('id, username, share_progress').single();
  check(error);
  return data;
}

export async function findUserByName(name) {
  const username = validateUsername(name);
  const { data, error } = await supabase.from('profiles')
    .select('id, username, share_progress').eq('username', username).maybeSingle();
  check(error);
  return data;
}

export async function followUser(myId, friendId) {
  const { error } = await supabase.from('follows')
    .insert({ follower_id: myId, following_id: friendId });
  check(error);
}

export async function unfollowUser(myId, friendId) {
  const { error } = await supabase.from('follows')
    .delete().eq('follower_id', myId).eq('following_id', friendId);
  check(error);
}

export async function getFollowingProgress() {
  const { data, error } = await supabase.rpc('get_following_progress');
  check(error);
  return data ?? [];
}

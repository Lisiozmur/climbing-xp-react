import { useCallback, useEffect, useState } from 'react';
import { levelFromXP } from '../utils/social.js';
import {
  findUserByName, followUser, getFollowingProgress, getMyProfile,
  saveMyProfile, unfollowUser,
} from '../services/socialApi.js';

export default function SocialPanel({ userId }) {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [shareProgress, setShareProgress] = useState(false);
  const [search, setSearch] = useState('');
  const [result, setResult] = useState(null);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const refreshFollowing = useCallback(async () => {
    const rows = await getFollowingProgress();
    setFollowing(rows);
    return rows;
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const [own, friends] = await Promise.all([getMyProfile(userId), getFollowingProgress()]);
        if (!mounted) return;
        setProfile(own);
        setName(own?.username ?? '');
        setShareProgress(own?.share_progress ?? false);
        setFollowing(friends);
      } catch (error) {
        if (mounted) setMessage(`Nie udało się pobrać danych znajomych: ${error.message}`);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void init();
    return () => { mounted = false; };
  }, [userId]);

  async function run(task) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try { await task(); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  function submitProfile(event) {
    event.preventDefault();
    void run(async () => {
      const saved = await saveMyProfile(userId, name, shareProgress, Boolean(profile));
      setProfile(saved);
      setName(saved.username);
      setShareProgress(saved.share_progress);
      setMessage('Profil zapisany. Twoja nazwa jest widoczna dla zalogowanych wspinaczy.');
    });
  }

  function submitSearch(event) {
    event.preventDefault();
    setResult(null);
    void run(async () => {
      const found = await findUserByName(search);
      setResult(found);
      setMessage(found ? '' : 'Nie znaleziono wspinacza o tej nazwie.');
    });
  }

  function toggleFollow(friendId, alreadyFollowing) {
    void run(async () => {
      if (alreadyFollowing) await unfollowUser(userId, friendId);
      else await followUser(userId, friendId);
      await refreshFollowing();
      setMessage(alreadyFollowing ? 'Zakończono obserwowanie.' : 'Dodano do obserwowanych.');
    });
  }

  const resultIsMine = result?.id === userId;
  const resultIsFollowed = Boolean(result && following.some(item => item.following_id === result.id));

  return (
    <section className="panel social-panel" aria-labelledby="friends-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">SPOŁECZNOŚĆ</span>
          <h2 id="friends-heading">Znajomi i obserwowani</h2>
        </div>
        <span className="section-symbol" aria-hidden="true">♧</span>
      </div>

      {loading ? <p className="muted" role="status">Wczytuję znajomych…</p> : (
        <>
          <form onSubmit={submitProfile} className="social-form">
            <label htmlFor="social-username" className="field-label">Twoja nazwa wspinacza</label>
            <input id="social-username" className="field-input" value={name}
              onChange={event => setName(event.target.value)} placeholder="np. skalny_kot"
              autoComplete="off" required minLength={3} maxLength={24} />
            <p className="social-hint">3–24 znaki: litery a–z, cyfry i _. Nazwa będzie widoczna dla innych zalogowanych użytkowników. Twój e-mail pozostaje ukryty.</p>
            <label className="social-checkbox">
              <input type="checkbox" checked={shareProgress} onChange={event => setShareProgress(event.target.checked)} />
              <span>Udostępniaj obserwującym moje XP, poziom, liczbę dróg i 3 ostatnie przejścia.</span>
            </label>
            <button type="submit" className="btn btn-primary" disabled={busy}>{profile ? 'Zapisz profil' : 'Utwórz profil'}</button>
          </form>

          {profile && (
            <>
              <div className="social-divider" />
              <form className="social-form" onSubmit={submitSearch}>
                <label htmlFor="social-search" className="field-label">Znajdź wspinacza po dokładnej nazwie</label>
                <div className="social-search-row">
                  <input id="social-search" className="field-input" value={search}
                    onChange={event => setSearch(event.target.value)} placeholder="nazwa_znajomego" required />
                  <button type="submit" className="btn btn-secondary" disabled={busy}>Szukaj</button>
                </div>
              </form>
              {result && (
                <div className="social-result">
                  <strong>@{result.username}</strong>
                  {resultIsMine ? <span className="muted">To Twój profil</span> : (
                    <button className={`btn btn-small ${resultIsFollowed ? 'btn-danger' : 'btn-soft'}`}
                      type="button" disabled={busy}
                      onClick={() => toggleFollow(result.id, resultIsFollowed)}>
                      {resultIsFollowed ? 'Przestań obserwować' : 'Obserwuj'}
                    </button>
                  )}
                </div>
              )}

              <div className="social-divider" />
              <div className="social-list-heading">
                <strong>Obserwowani ({following.length})</strong>
                <button type="button" className="btn btn-secondary btn-small" disabled={busy}
                  onClick={() => void run(refreshFollowing)}>↻ Odśwież</button>
              </div>
              {following.length === 0 ? <p className="muted">Nikogo jeszcze nie obserwujesz. Wyszukaj znajomego po jego nazwie.</p> : (
                <ul className="social-following-list">
                  {following.map(friend => (
                    <li key={friend.following_id} className="social-friend-card">
                      <div className="social-friend-top">
                        <strong>@{friend.username}</strong>
                        <button className="btn btn-danger btn-small" type="button" disabled={busy}
                          onClick={() => toggleFollow(friend.following_id, true)}>Przestań obserwować</button>
                      </div>
                      {friend.share_progress ? (
                        <>
                          <div className="social-metrics">
                            <span><b>{Number(friend.total_xp)} XP</b></span>
                            <span>Poziom <b>{levelFromXP(friend.total_xp)}</b></span>
                            <span><b>{friend.routes}</b> dróg</span>
                          </div>
                          {friend.recent_climbs?.length > 0 && (
                            <div className="social-recent">
                              <span>Ostatnie przejścia</span>
                              <ul>
                                {friend.recent_climbs.map((climb, index) => (
                                  <li key={`${climb.created_at}-${index}`}>
                                    <span>{climb.nazwa} · {climb.trudnosc} · {climb.styl}</span>
                                    <b>+{Number(climb.xp)} XP</b>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </>
                      ) : <p className="muted">Ta osoba nie udostępnia jeszcze swoich postępów.</p>}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </>
      )}
      {message && <p className="data-status" role="status">{message}</p>}
    </section>
  );
}

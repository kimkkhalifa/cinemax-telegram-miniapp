import { useEffect, useMemo, useState } from 'react';
import { Search, Play, ChevronRight, Home, Bookmark, Clock3, UserRound, Film, X, LockKeyhole, RefreshCw, Send } from 'lucide-react';

const webApp = window.Telegram?.WebApp;
const channelUrl = 'https://t.me/MoviesPlugKE';
const botUrl = 'https://t.me/cineemxxbot';

function callServerless(name, input = {}) {
  return new Promise((resolve, reject) => {
    const call = webApp?.Serverless?.call;
    if (!call) return reject(new Error('Open CINEMAX inside Telegram to continue.'));
    call(name, input, (error, result) => error ? reject(error) : resolve(result));
  });
}

function App() {
  const [tab, setTab] = useState('Home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [membership, setMembership] = useState('checking');
  const [checking, setChecking] = useState(false);
  const [firstName, setFirstName] = useState(webApp?.initDataUnsafe?.user?.first_name || 'Movie Lover');
  const [profilePhoto, setProfilePhoto] = useState(webApp?.initDataUnsafe?.user?.photo_url || '');
  const [movies, setMovies] = useState([]);
  const [history, setHistory] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistBusy, setWatchlistBusy] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaBusy, setMediaBusy] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [error, setError] = useState('');

  const nav = [
    { name: 'Home', icon: Home },
    { name: 'Discover', icon: Search },
    { name: 'Watchlist', icon: Bookmark },
    { name: 'History', icon: Clock3 },
    { name: 'Profile', icon: UserRound },
  ];

  const filteredMovies = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return movies;
    return movies.filter(movie => [movie.title, movie.genre, movie.djName, movie.description, movie.quality, movie.releaseYear]
      .some(value => String(value ?? '').toLowerCase().includes(term)));
  }, [movies, query]);

  const subtitle = useMemo(() => ({
    Home: 'Your next movie night starts here.',
    Discover: 'Find your next favourite movie.',
    Watchlist: 'The movies you saved for later.',
    History: 'Pick up where you left off.',
    Profile: 'Your CINEMAX experience.',
  }[tab]), [tab]);

  async function loadHistory() {
    try {
      const result = await callServerless('getHistory');
      setHistory(result.movies || []);
    } catch (err) {
      console.error('Watch history could not be loaded', err);
    }
  }

  async function loadWatchlist() {
    try {
      const result = await callServerless('getWatchlist');
      setWatchlist(result.movies || []);
    } catch (err) {
      console.error('Watchlist could not be loaded', err);
    }
  }

  async function toggleWatchlist(movie) {
    if (!movie?.id || watchlistBusy) return;
    setWatchlistBusy(true);
    try {
      const result = await callServerless('toggleWatchlist', { movieId: movie.id });
      if (result.saved) {
        setWatchlist(current => current.some(item => item.id === movie.id) ? current : [movie, ...current]);
      } else {
        setWatchlist(current => current.filter(item => item.id !== movie.id));
      }
    } catch (err) {
      setMediaError(err?.message || 'Could not update your watchlist. Please try again.');
    } finally {
      setWatchlistBusy(false);
    }
  }

  async function checkMembership() {
    setChecking(true);
    setError('');
    try {
      const result = await callServerless('checkMembership');
      if (result.firstName) setFirstName(result.firstName);
      setMembership(result.isMember ? 'member' : 'not-member');
      if (result.isMember) {
        const home = await callServerless('getHome');
        setMovies(home.movies || []);
        await Promise.all([loadHistory(), loadWatchlist()]);
        if (home.user?.firstName) setFirstName(home.user.firstName);
        if (home.user?.photoUrl) setProfilePhoto(home.user.photoUrl);
      }
    } catch (err) {
      setMembership('error');
      setError(err?.message || 'Membership check failed. Please try again.');
    } finally {
      setChecking(false);
    }
  }

  async function watchWithAd(movie) {
    if (adBusy || mediaBusy) return;
    setAdBusy(true);
    setMediaError('');
    try {
      const showAd = window.show_12603390;
      if (typeof showAd !== 'function') {
        throw new Error('The ad service is still loading. Please try again in a moment.');
      }
      await showAd();
      await openMovieFile(movie);
    } catch (err) {
      setMediaError(err?.message || 'The ad could not be shown. Please try again.');
    } finally {
      setAdBusy(false);
    }
  }

  async function openMovieFile(movie) {
    const key = movie.streamKey;
    if (!key) {
      setMediaError('Playback is not available yet.');
      return;
    }
    setMediaBusy(true);
    setMediaError('');
    setMediaUrl('');
    try {
      if (!webApp?.initData) throw new Error('Open CINEMAX from its Telegram bot button, then try again.');
      const response = await fetch('https://cinemax-storage.kimkkhalifa.workers.dev/media/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: webApp.initData, key }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.url) throw new Error(result.error || `Storage request failed (HTTP ${response.status}).`);
      setMediaUrl(result.url);
      try {
        await callServerless('recordWatch', { movieId: movie.id });
        await loadHistory();
      } catch (historyErr) {
        console.error('Watch history could not be saved', historyErr);
      }
    } catch (err) {
      setMediaError(err?.message || 'Unable to open this movie.');
    } finally {
      setMediaBusy(false);
    }
  }

  useEffect(() => {
    webApp?.ready();
    webApp?.expand();
    webApp?.setHeaderColor?.('#09090b');
    webApp?.setBackgroundColor?.('#09090b');
    if (!webApp?.initData) {
      setMembership('outside');
      return;
    }
    checkMembership();
  }, []);

  if (membership !== 'member') {
    return (
      <div className="gate-shell">
        <div className="gate-logo"><img className="cinemax-logo-symbol" src="/cinemax-logo.png" alt="CINEMAX official logo"/><span className="gate-brand-word">𝘾𝙄𝙉𝙀𝙈𝘼𝙓</span></div>
        <div className="gate-art"><div className="gate-ring"></div><img className="cinemax-logo-symbol" src="/cinemax-logo.png" alt="CINEMAX official logo"/><span className="gate-film">M O V I E&nbsp;&nbsp; E X P E R I E N C E</span></div>
        <span className="section-kicker">A PRIVATE MOVIE DESTINATION</span>
        <h1>𝙒𝙀𝙇𝘾𝙊𝙈𝙀 𝙏𝙊<br/><em>𝘾𝙄𝙉𝙀𝙈𝘼𝙓.</em></h1>
        <p className="gate-copy">Join the MoviesPlugKE channel to unlock your movie experience.</p>
        {membership === 'outside' ? (
          <a className="primary-btn gate-action" href={botUrl}><Send size={18}/> 𝙊𝙋𝙀𝙉 𝙄𝙉 𝙏𝙀𝙇𝙀𝙂𝙍𝘼𝙈</a>
        ) : (
          <>
            <a className="primary-btn gate-action" href={channelUrl} onClick={() => webApp?.openTelegramLink?.(channelUrl)}><Send size={18}/> 𝙅𝙊𝙄𝙉 𝙈𝙊𝙑𝙄𝙀𝙎𝙋𝙇𝙐𝙂𝙆𝙀</a>
            <button className="secondary-btn" onClick={checkMembership} disabled={checking}><RefreshCw size={15} className={checking ? 'spin' : ''}/>{checking ? 'CHECKING MEMBERSHIP' : 'I HAVE JOINED — CHECK'}</button>
          </>
        )}
        {membership === 'checking' && <p className="gate-status">Verifying your Telegram access…</p>}
        {membership === 'not-member' && <p className="gate-status">Channel membership is required to continue.</p>}
        {error && <p className="gate-error">{error}</p>}
        <div className="gate-footer">ENTERTAINMENT WITHOUT LIMITS.</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setTab('Home')} aria-label="CINEMAX home">
          <span className="brand-mark"><Play size={18} fill="currentColor" strokeWidth={0}/></span>
          <span className="brand-word">𝘾𝙄𝙉𝙀𝙈𝘼𝙓</span>
        </button>
        <div className="top-actions">
          <button className="icon-btn" onClick={() => { setTab('Discover'); setSearchOpen(v => !v); }} aria-label="Search"><Search size={20}/></button>
          <button className="avatar" onClick={() => setTab('Profile')} aria-label="Profile">{profilePhoto ? <img src={profilePhoto} alt="" referrerPolicy="no-referrer"/> : firstName.slice(0,1).toUpperCase()}</button>
        </div>
      </header>

      {searchOpen && <div className="search-panel"><Search size={18}/><input autoFocus value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') setSearchOpen(false); }} placeholder="Search movies, DJs, genres..."/><button aria-label="Clear search" onClick={() => {setQuery('');setSearchOpen(false)}}><X size={18}/></button></div>}

      <main>
        {tab === 'Home' && (
          <>
            <section className="hero">
              <div className="hero-glow"></div>
              <div className="hero-content">
                <div className="eyebrow"><span className="live-dot"></span> YOUR MOVIE DESTINATION</div>
                <h1>ENTERTAINMENT<br/><em>WITHOUT LIMITS.</em></h1>
                <p>Kenyan dubbed movies. One incredible place to watch, discover and enjoy.</p>
                <button className="primary-btn" onClick={() => setTab('Discover')}><Play size={16} fill="currentColor"/> EXPLORE MOVIES</button>
              </div>
              <div className="hero-art" aria-hidden="true"><div className="poster-frame poster-back"></div><div className="poster-frame poster-mid"></div><div className="poster-frame poster-front"><Film size={58}/><span>YOUR NEXT<br/>FAVOURITE</span></div><div className="hero-orbit"></div></div>
              <div className="hero-bottom"><span>01</span><div className="hero-line"></div><span>DISCOVER SOMETHING GREAT</span></div>
            </section>
            <section className="welcome-row"><div><span className="section-kicker">WELCOME BACK</span><h2>{firstName}, ready to watch?</h2><p>Fresh entertainment is waiting for you.</p></div><span className="welcome-icon"><Film size={22}/></span></section>
            <section className="content-section">
              <div className="section-heading"><div><span className="section-kicker">THE CINEMAX COLLECTION</span><h2>Recently added</h2></div><button className="text-link" onClick={() => setTab('Discover')}>VIEW ALL <ChevronRight size={15}/></button></div>
              {movies.length ? <div className="movie-grid">{movies.map(movie => <article className="movie-card" key={movie.id} onClick={() => { setSelectedMovie(movie); setMediaUrl(''); setMediaError(''); }}><div className="movie-art"><Film size={26}/></div><strong>{movie.title}</strong><span>{movie.releaseYear || 'Movie'} · {movie.quality || 'HD'}</span></article>)}</div> : <div className="empty-catalogue"><div className="empty-icon"><Film size={28}/></div><h3>Your movie library is getting ready</h3><p>Movies added to CINEMAX will appear here. Check back soon for your next favourite.</p></div>}
            </section>
          </>
        )}
        {tab !== 'Home' && <section className="subpage"><span className="section-kicker">CINEMAX / {tab.toUpperCase()}</span><h1>{tab === 'Discover' ? 'Find your next movie.' : tab}</h1><p>{subtitle}</p>{tab === 'Discover' && <div className="discover-content"><div className="discover-search-box"><Search size={18}/><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search movies, DJs, genres..." aria-label="Search movies, DJs and genres"/>{query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={18}/></button>}</div><div className="section-heading discover-heading"><div><span className="section-kicker">FRESH FROM THE LIBRARY</span><h2>{query.trim() ? 'Matching movies' : 'Newly added'}</h2></div><span className="movie-count">{filteredMovies.length} MOVIES</span></div>{filteredMovies.length ? <div className="movie-grid">{filteredMovies.map(movie => <article className="movie-card" key={movie.id} onClick={() => { setSelectedMovie(movie); setMediaUrl(''); setMediaError(''); }}><div className="movie-art"><Film size={26}/></div><strong>{movie.title}</strong><span>{movie.releaseYear || 'Movie'} · {movie.quality || 'HD'}</span></article>)}</div> : <div className="empty-catalogue"><Search size={28}/><h3>{query.trim() ? 'No movies found' : 'No movies available yet'}</h3><p>{query.trim() ? 'Try another title, DJ name or genre.' : 'Newly published movies will appear here.'}</p></div>}</div>}{tab === 'Watchlist' && (watchlist.length ? <div className="movie-grid">{watchlist.map(movie => <article className="movie-card" key={movie.id} onClick={() => { setSelectedMovie(movie); setMediaUrl(''); setMediaError(''); }}><div className="movie-art"><Film size={26}/></div><strong>{movie.title}</strong><span>{movie.releaseYear || 'Movie'} · {movie.quality || 'HD'}</span></article>)}</div> : <div className="empty-catalogue"><Bookmark size={28}/><h3>Your watchlist is waiting</h3><p>Save movies here and find them whenever you're ready.</p></div>)}{tab === 'History' && (history.length ? <div className="movie-grid">{history.map(movie => <article className="movie-card" key={movie.id} onClick={() => { setSelectedMovie(movie); setMediaUrl(''); setMediaError(''); }}><div className="movie-art"><Film size={26}/></div><strong>{movie.title}</strong><span>{movie.releaseYear || 'Movie'} · {movie.quality || 'HD'}</span></article>)}</div> : <div className="empty-catalogue"><Clock3 size={28}/><h3>No viewing history yet</h3><p>Movies you watch will show up here.</p></div>)}{tab === 'Profile' && <div className="profile-card"><div className="profile-avatar">{profilePhoto ? <img src={profilePhoto} alt="Telegram profile" referrerPolicy="no-referrer"/> : firstName.slice(0,1).toUpperCase()}</div><h3>{firstName}</h3><p>Connected through Telegram</p><span className="member-pill">CINEMAX MEMBER</span></div>}</section>}
        {selectedMovie && <div className="movie-detail-overlay">
          <section className="movie-detail">
            <button className="detail-close" onClick={() => { setSelectedMovie(null); setMediaUrl(''); setMediaError(''); }}><X size={20}/></button>
            <div className="detail-poster"><Film size={42}/></div>
            <span className="section-kicker">CINEMAX MOVIE</span>
            <h2>{selectedMovie.title}</h2>
            <p className="detail-meta">{selectedMovie.releaseYear || 'Movie'} · {selectedMovie.quality || 'HD'} · {selectedMovie.djName || 'Kenyan Dubbed'}</p>
            {selectedMovie.description && <p className="detail-description">{selectedMovie.description}</p>}
            {mediaUrl && <video className="cinemax-player" src={mediaUrl} controls playsInline webkit-playsinline="true" autoPlay />}
            {mediaError && <p className="gate-error">{mediaError}</p>}
            <button className="secondary-btn watchlist-toggle" onClick={() => toggleWatchlist(selectedMovie)} disabled={watchlistBusy}>{watchlistBusy ? 'UPDATING…' : watchlist.some(movie => movie.id === selectedMovie.id) ? '✓ SAVED — REMOVE FROM WATCHLIST' : '＋ SAVE TO WATCHLIST'}</button>
            {!mediaUrl && <div className="detail-actions">
              <button className="primary-btn" onClick={() => watchWithAd(selectedMovie)} disabled={mediaBusy || adBusy}><Play size={15} fill="currentColor"/> {adBusy ? 'LOADING AD…' : mediaBusy ? 'CONNECTING…' : 'WATCH NOW'}</button>
            </div>}
          </section>
        </div>}
      </main>
      <nav className="bottom-nav">{nav.map(({name,icon:Icon}) => <button key={name} className={tab === name ? 'nav-item active' : 'nav-item'} onClick={() => setTab(name)}><Icon size={19} strokeWidth={tab === name ? 2.4 : 1.8}/><span>{name}</span></button>)}</nav>
      <footer className="footer"><span className="footer-brand">CINEMAX</span><span>ENTERTAINMENT WITHOUT LIMITS.</span></footer>
    </div>
  );
}

export default App;
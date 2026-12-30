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
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaBusy, setMediaBusy] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [error, setError] = useState('');

  const nav = [
    { name: 'Home', icon: Home },
    { name: 'Discover', icon: Search },
    { name: 'Watchlist', icon: Bookmark },
    { name: 'History', icon: Clock3 },
    { name: 'Profile', icon: UserRound },
  ];

  const subtitle = useMemo(() => ({
    Home: 'Your next movie night starts here.',
    Discover: 'Find your next favourite movie.',
    Watchlist: 'The movies you saved for later.',
    History: 'Pick up where you left off.',
    Profile: 'Your CINEMAX experience.',
  }[tab]), [tab]);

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
        if (home.user?.firstName) setFirstName(home.user.firstName);
      }
    } catch (err) {
      setMembership('error');
      setError(err?.message || 'Membership check failed. Please try again.');
    } finally {
      setChecking(false);
    }
  }

  async function openMovieFile(movie, action) {
    const key = action === 'download' ? movie.downloadKey : movie.streamKey;
    if (!key) {
      setMediaError(action === 'download' ? 'Download is not available yet.' : 'Playback is not available yet.');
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
      if (action === 'download') {
        const downloadUrl = new URL(result.url);
        downloadUrl.searchParams.set('download', '1');
        if (webApp?.openLink) {
          webApp.openLink(downloadUrl.toString());
        } else {
          window.open(downloadUrl.toString(), '_blank', 'noopener,noreferrer');
        }
      } else {
        setMediaUrl(result.url);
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
        <div className="gate-logo"><span className="brand-mark"><Play size={18} fill="currentColor" strokeWidth={0}/></span><span className="brand-word">CINE<span>MAX</span></span></div>
        <div className="gate-art"><div className="gate-ring"></div><div className="gate-play"><Play size={54} fill="currentColor" strokeWidth={0}/></div><span className="gate-film">MOVIE EXPERIENCE</span></div>
        <span className="section-kicker">A PRIVATE MOVIE DESTINATION</span>
        <h1>WELCOME TO<br/><em>CINEMAX.</em></h1>
        <p className="gate-copy">Join the MoviesPlugKE channel to unlock your movie experience.</p>
        {membership === 'outside' ? (
          <a className="primary-btn gate-action" href={botUrl}><Send size={16}/> OPEN IN TELEGRAM</a>
        ) : (
          <>
            <a className="primary-btn gate-action" href={channelUrl} onClick={() => webApp?.openTelegramLink?.(channelUrl)}><Send size={16}/> JOIN MOVIESPLUGKE</a>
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
          <span className="brand-word">CINE<span>MAX</span></span>
        </button>
        <div className="top-actions">
          <button className="icon-btn" onClick={() => setSearchOpen(v => !v)} aria-label="Search"><Search size={20}/></button>
          <button className="avatar" onClick={() => setTab('Profile')} aria-label="Profile">{firstName.slice(0,1).toUpperCase()}</button>
        </div>
      </header>

      {searchOpen && <div className="search-panel"><Search size={18}/><input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search movies, DJs, genres..."/><button onClick={() => {setQuery('');setSearchOpen(false)}}><X size={18}/></button></div>}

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
        {tab !== 'Home' && <section className="subpage"><span className="section-kicker">CINEMAX / {tab.toUpperCase()}</span><h1>{tab === 'Discover' ? 'Find your next movie.' : tab}</h1><p>{subtitle}</p>{tab === 'Discover' && <button className="primary-btn" onClick={() => setSearchOpen(true)}><Search size={16}/> SEARCH THE LIBRARY</button>}{tab === 'Watchlist' && <div className="empty-catalogue"><Bookmark size={28}/><h3>Your watchlist is waiting</h3><p>Save movies here and find them whenever you're ready.</p></div>}{tab === 'History' && <div className="empty-catalogue"><Clock3 size={28}/><h3>No viewing history yet</h3><p>Movies you watch will show up here.</p></div>}{tab === 'Profile' && <div className="profile-card"><div className="profile-avatar">{firstName.slice(0,1).toUpperCase()}</div><h3>{firstName}</h3><p>Connected through Telegram</p><span className="member-pill">CINEMAX MEMBER</span></div>}</section>}
        {selectedMovie && <div className="movie-detail-overlay">
          <section className="movie-detail">
            <button className="detail-close" onClick={() => { setSelectedMovie(null); setMediaUrl(''); setMediaError(''); }}><X size={20}/></button>
            <div className="detail-poster"><Film size={42}/></div>
            <span className="section-kicker">CINEMAX MOVIE</span>
            <h2>{selectedMovie.title}</h2>
            <p className="detail-meta">{selectedMovie.releaseYear || 'Movie'} · {selectedMovie.quality || 'HD'} · {selectedMovie.djName || 'Kenyan Dubbed'}</p>
            {selectedMovie.description && <p className="detail-description">{selectedMovie.description}</p>}
            {mediaUrl && <video className="cinemax-player" src={mediaUrl} controls playsInline autoPlay />}
            {mediaError && <p className="gate-error">{mediaError}</p>}
            <div className="detail-actions">
              <button className="primary-btn" onClick={() => openMovieFile(selectedMovie, 'watch')} disabled={mediaBusy}><Play size={15} fill="currentColor"/> {mediaBusy ? 'CONNECTING…' : 'WATCH NOW'}</button>
              <button className="secondary-btn" onClick={() => openMovieFile(selectedMovie, 'download')} disabled={mediaBusy}>DOWNLOAD MOVIE</button>
            </div>
          </section>
        </div>}
      </main>
      <nav className="bottom-nav">{nav.map(({name,icon:Icon}) => <button key={name} className={tab === name ? 'nav-item active' : 'nav-item'} onClick={() => setTab(name)}><Icon size={19} strokeWidth={tab === name ? 2.4 : 1.8}/><span>{name}</span></button>)}</nav>
      <footer className="footer"><span className="footer-brand">CINEMAX</span><span>ENTERTAINMENT WITHOUT LIMITS.</span></footer>
    </div>
  );
}

export default App;
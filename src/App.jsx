import { useMemo, useState } from 'react';
import { Search, Play, ChevronRight, Home, Bookmark, Clock3, UserRound, Film, Menu, X } from 'lucide-react';

const telegram = window.Telegram?.WebApp;

function App() {
  const [tab, setTab] = useState('Home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const firstName = telegram?.initDataUnsafe?.user?.first_name || 'Movie Lover';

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

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setTab('Home')} aria-label="CINEMAX home">
          <span className="brand-mark"><Play size={18} fill="currentColor" strokeWidth={0} /></span>
          <span className="brand-word">CINE<span>MAX</span></span>
        </button>
        <div className="top-actions">
          <button className="icon-btn" onClick={() => setSearchOpen(v => !v)} aria-label="Search"><Search size={20}/></button>
          <button className="avatar" onClick={() => setTab('Profile')} aria-label="Profile">{firstName.slice(0,1).toUpperCase()}</button>
        </div>
      </header>

      {searchOpen && <div className="search-panel"><Search size={18}/><input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search movies, DJs, genres..." /><button onClick={() => {setQuery('');setSearchOpen(false)}}><X size={18}/></button></div>}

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
              <div className="hero-art" aria-hidden="true">
                <div className="poster-frame poster-back"></div>
                <div className="poster-frame poster-mid"></div>
                <div className="poster-frame poster-front"><Film size={58}/><span>YOUR NEXT<br/>FAVOURITE</span></div>
                <div className="hero-orbit"></div>
              </div>
              <div className="hero-bottom"><span>01</span><div className="hero-line"></div><span>DISCOVER SOMETHING GREAT</span></div>
            </section>

            <section className="welcome-row">
              <div><span className="section-kicker">WELCOME BACK</span><h2>{firstName}, ready to watch?</h2><p>Fresh entertainment is waiting for you.</p></div>
              <span className="welcome-icon"><Film size={22}/></span>
            </section>

            <section className="content-section">
              <div className="section-heading"><div><span className="section-kicker">THE CINEMAX COLLECTION</span><h2>Explore movies</h2></div><button className="text-link" onClick={() => setTab('Discover')}>VIEW ALL <ChevronRight size={15}/></button></div>
              <div className="empty-catalogue">
                <div className="empty-icon"><Film size={28}/></div>
                <h3>Your movie library is getting ready</h3>
                <p>Movies added to CINEMAX will appear here. Check back soon for your next favourite.</p>
              </div>
            </section>
          </>
        )}

        {tab !== 'Home' && (
          <section className="subpage">
            <span className="section-kicker">CINEMAX / {tab.toUpperCase()}</span>
            <h1>{tab === 'Discover' ? 'Find your next movie.' : tab}</h1>
            <p>{subtitle}</p>
            {tab === 'Discover' && <button className="primary-btn" onClick={() => setSearchOpen(true)}><Search size={16}/> SEARCH THE LIBRARY</button>}
            {tab === 'Watchlist' && <div className="empty-catalogue"><Bookmark size={28}/><h3>Your watchlist is waiting</h3><p>Save movies here and find them whenever you're ready.</p></div>}
            {tab === 'History' && <div className="empty-catalogue"><Clock3 size={28}/><h3>No viewing history yet</h3><p>Movies you watch will show up here.</p></div>}
            {tab === 'Profile' && <div className="profile-card"><div className="profile-avatar">{firstName.slice(0,1).toUpperCase()}</div><h3>{firstName}</h3><p>Connected through Telegram</p><span className="member-pill">CINEMAX MEMBER</span></div>}
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        {nav.map(({name, icon: Icon}) => <button key={name} className={tab === name ? 'nav-item active' : 'nav-item'} onClick={() => setTab(name)}><Icon size={19} strokeWidth={tab === name ? 2.4 : 1.8}/><span>{name}</span></button>)}
      </nav>
      <footer className="footer"><span className="footer-brand">CINEMAX</span><span>ENTERTAINMENT WITHOUT LIMITS.</span></footer>
    </div>
  );
}

export default App;
import { Brain, CalendarCheck2, LockKeyhole, Moon, ShieldCheck, Sparkles, Sun, WandSparkles } from 'lucide-react';
import { Footer } from './Footer.jsx';

export function AppShell({ children, settings, onQuickTheme }) {
  const themeClass = settings?.theme === 'dark' ? 'theme-dark' : settings?.theme === 'light' ? 'theme-light' : 'theme-system';
  const densityClass = settings?.density === 'compact' ? 'density-compact' : 'density-comfortable';
  const accentClass = `accent-${settings?.accent || 'ember'}`;

  return (
    <div className={`app-shell ${themeClass} ${densityClass} ${accentClass} ${settings?.privacyMode ? 'privacy-mode' : ''}`}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grain" />
      <header className="topbar premium-topbar">
        <a className="brand" href="#top" aria-label="Stillpoint home">
          <span className="brand-mark"><Brain size={22} /></span>
          <span>
            <strong>Stillpoint OS</strong>
            <small>Next-level Mood Journal</small>
          </span>
        </a>
        <nav className="topbar-meta nav-links" aria-label="Product sections">
          <a href="#journal-entry"><WandSparkles size={15} /> Journal</a>
          <a href="#dashboard"><CalendarCheck2 size={15} /> Dashboard</a>
          <a href="#patterns"><Sparkles size={15} /> Patterns</a>
          <span><ShieldCheck size={16} /> Local-first</span>
          <span><LockKeyhole size={16} /> Privacy mode</span>
        </nav>
        <button className="theme-button" type="button" onClick={onQuickTheme} aria-label="Toggle light and dark theme">
          {settings?.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          <span>{settings?.theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </header>
      <div id="top" className="page-wrap">
        {children}
        <Footer />
      </div>
    </div>
  );
}

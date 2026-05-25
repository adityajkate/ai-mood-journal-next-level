import { Brain, Github, Twitter } from 'lucide-react';

export function Footer() {
  return (
    <footer className="footer" aria-label="Site footer">
      <div className="footer-content">
        <div className="footer-brand">
          <span className="brand-mark"><Brain size={22} /></span>
          <div className="brand-text">
            <strong>Stillpoint OS</strong>
            <small>Next-level Mood Journal</small>
          </div>
        </div>
        
        <nav className="footer-links" aria-label="Footer links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            <Github size={16} /> GitHub
          </a>
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
            <Twitter size={16} /> X (Twitter)
          </a>
        </nav>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Stillpoint Intelligence Layer. All rights reserved.</p>
        <p className="footer-status">
          <span className="status-dot"></span> Systems operational
        </p>
      </div>
    </footer>
  );
}

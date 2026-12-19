import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import PcGames from './PcGames';
import SportVideos from './SportVideos';
import './styles/app.css';
import './styles/pc-game.css';
import './styles/sport-video.css';

export default function App() {
  return (
    <div className="app-container">
      <header className="header">
        <NavLink className="logo" to="/" aria-label="PC Game Sport Video home">
          <img src="/pcgamesportvideo-logo.svg" alt="" />
        </NavLink>

        <nav className="nav-buttons" aria-label="Main navigation">
          <NavLink to="/" end className="nav-btn">
            Home
          </NavLink>
          <NavLink to="/pcgame" className="nav-btn">
            PC Game
          </NavLink>
          <NavLink to="/sportvideo" className="nav-btn">
            Sport Video
          </NavLink>
        </nav>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/pcgame" replace />} />
          <Route path="/pcgame" element={<PcGames />} />
          <Route path="/sportvideo" element={<SportVideos />} />
          <Route path="*" element={<Navigate to="/pcgame" replace />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>© 2025 PC Game Hub. Built for clarity, speed, and elegance.</p>
      </footer>
    </div>
  );
}

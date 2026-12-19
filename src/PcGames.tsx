import axios from 'axios';
import { useEffect, useState } from 'react';
import { Game } from './models/game';
import {
  extractYoutubeId,
  getDescriptionLines,
  getThumbnail,
  transformDropboxUrl
} from './media';

const apiUrl = 'https://gamehub-3l8u.onrender.com/api/videos';
const requestBody = {
  dataSource: 'Cluster0',
  database: 'videoplayer',
  collection: 'videos',
  filter: {}
};

export default function PcGames() {
  const [games, setGames] = useState<Game[]>([]);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGames() {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.post<Game[]>(apiUrl, requestBody, {
          timeout: 20_000,
          signal: controller.signal
        });
        setGames(response.data);
      } catch {
        if (!controller.signal.aborted) {
          setGames([]);
          setError('Could not load PC games. The data server may be offline.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadGames();
    return () => controller.abort();
  }, [retry]);

  return (
    <section className="wrapper">
      <h2>PC Game List</h2>
      {loading && <p className="status-message">Loading games...</p>}
      {error && (
        <div className="status-message error-message" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={() => setRetry((value) => value + 1)}>
            Try again
          </button>
        </div>
      )}
      {!loading && !error && games.length === 0 && (
        <p className="status-message">No PC games found.</p>
      )}

      {games.map((game) => {
        const youtubeId = extractYoutubeId(game.url);
        return (
          <article
            className="card"
            role="listitem"
            data-testid={`game-card-${game._id}`}
            key={game._id}
          >
            <div className="card-left">
              <h2 className="video-title" style={{ color: '#1e90ff' }}>
                {game.title}
              </h2>
              {activeGameId === game._id && youtubeId ? (
                <iframe
                  className="video-frame"
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&mute=1&rel=0`}
                  title={game.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  data-testid={`youtube-player-${game._id}`}
                />
              ) : (
                <button
                  type="button"
                  className="thumbnail-wrapper"
                  onClick={() => setActiveGameId(game._id)}
                  aria-label={`Play ${game.title}`}
                >
                  <img
                    src={getThumbnail(game.url)}
                    alt={`Preview of ${game.title}`}
                    className="thumbnail"
                  />
                  <span className="play-icon" aria-hidden="true">
                    ▶
                  </span>
                </button>
              )}
            </div>

            <div className="card-right">
              {game.description && (
                <div className="video-description">
                  <ul>
                    {getDescriptionLines(game.description).map((line, index) => (
                      <li key={`${game._id}-description-${index}`}>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {game.url1 && (
                <div className="download-link">
                  <a
                    style={{ color: '#eb2626' }}
                    href={transformDropboxUrl(game.url1)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    data-testid={`dropbox-link-${game._id}`}
                  >
                    📥 Download from Dropbox
                  </a>
                  <a
                    style={{ color: '#e34023' }}
                    href={game.url1}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="magnet-link"
                    data-testid={`magnet-link-${game._id}`}
                  >
                    🧲 Open Magnet Link
                  </a>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}

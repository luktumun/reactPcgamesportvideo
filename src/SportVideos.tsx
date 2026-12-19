import axios from 'axios';
import { useEffect, useState } from 'react';
import { Video } from './models/video';
import {
  extractYoutubeId,
  getDescriptionLines,
  getThumbnail,
  transformDropboxUrl
} from './media';

const apiUrl = 'https://gamehub-3l8u.onrender.com/api/torrentfiles';
const requestBody = {
  dataSource: 'Cluster0',
  database: 'videoplayer',
  collection: 'torrentfiles',
  filter: {}
};

export default function SportVideos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadVideos() {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.post<Video[]>(apiUrl, requestBody, {
          timeout: 20_000,
          signal: controller.signal
        });
        setVideos(response.data);
      } catch {
        if (!controller.signal.aborted) {
          setVideos([]);
          setError('Could not load sport videos. The data server may be offline.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadVideos();
    return () => controller.abort();
  }, [retry]);

  return (
    <section className="wrapper">
      <h2>Sport Video List</h2>
      {loading && <p className="status-message">Loading sport videos...</p>}
      {error && (
        <div className="status-message error-message" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={() => setRetry((value) => value + 1)}>
            Try again
          </button>
        </div>
      )}
      {!loading && !error && videos.length === 0 && (
        <p className="status-message">No sport videos found.</p>
      )}

      {videos.map((video) => {
        const youtubeId = extractYoutubeId(video.videourl);
        return (
          <article
            className="card"
            role="listitem"
            data-testid={`video-card-${video._id}`}
            key={video._id}
          >
            <div className="card-left">
              <h2 className="video-title" style={{ color: '#1e90ff' }}>
                {video.soccermatch}
              </h2>
              {activeVideoId === video._id && youtubeId ? (
                <iframe
                  className="video-frame"
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&mute=1&rel=0`}
                  title={video.soccermatch}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  data-testid={`youtube-player-${video._id}`}
                />
              ) : (
                <button
                  type="button"
                  className="thumbnail-wrapper"
                  onClick={() => setActiveVideoId(video._id)}
                  aria-label={`Play ${video.soccermatch}`}
                >
                  <img
                    src={getThumbnail(video.videourl)}
                    alt={`Preview of ${video.soccermatch}`}
                    className="thumbnail"
                  />
                  <span className="play-icon" aria-hidden="true">
                    ▶
                  </span>
                </button>
              )}
            </div>

            <div className="card-right">
              {video.description && (
                <div className="video-description">
                  <ul>
                    {getDescriptionLines(video.description).map((line, index) => (
                      <li key={`${video._id}-description-${index}`}>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {video.torrentdownloadlink && (
                <div className="download-link1">
                  <a
                    style={{ color: '#e34023' }}
                    href={transformDropboxUrl(video.torrentdownloadlink)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="download-link"
                    data-testid={`dropbox-link-${video._id}`}
                  >
                    📥 Download from Dropbox
                  </a>
                  <a
                    style={{ color: '#e34023' }}
                    href={video.torrentdownloadlink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="magnet-link"
                    data-testid={`magnet-link-${video._id}`}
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

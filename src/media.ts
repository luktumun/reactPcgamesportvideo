export function extractYoutubeId(url: string | undefined): string | null {
  const match = url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  return match?.[1] ?? null;
}

export function getThumbnail(url: string | undefined): string {
  const videoId = extractYoutubeId(url);
  return videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : '/pcgamesportvideo-logo.svg';
}

export function getDescriptionLines(description: string | undefined): string[] {
  return description?.split('\n').filter((line) => line.trim()) ?? [];
}

export function transformDropboxUrl(url: string): string {
  return url.includes('dropbox.com') ? url.replace('?dl=0', '?dl=1') : url;
}

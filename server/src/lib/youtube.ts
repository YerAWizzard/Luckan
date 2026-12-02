export function youtubeId(url: string): string | null {
  const m =
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i.exec(url) ??
    /^([A-Za-z0-9_-]{11})$/.exec(url.trim());
  return m ? m[1] : null;
}

export function dailymotionId(url: string): string | null {
  const m = /(?:dailymotion\.com\/(?:video|embed\/video)\/|dai\.ly\/|[?&]video=)([A-Za-z0-9]{5,12})/i.exec(url);
  return m ? m[1] : null;
}

export type VideoProvider = 'youtube' | 'dailymotion';

/** Filmer i flerstegsluckor kan komma från YouTube eller Dailymotion. */
export function videoSource(url: string): { provider: VideoProvider; id: string } | null {
  const dm = /dailymotion\.com|dai\.ly/i.test(url) ? dailymotionId(url) : null;
  if (dm) return { provider: 'dailymotion', id: dm };
  const yt = youtubeId(url);
  return yt ? { provider: 'youtube', id: yt } : null;
}

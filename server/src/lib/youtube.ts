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

/** SVT Play, t.ex. https://www.svtplay.se/video/KQ7V5rV/julkalendern-60-ar/20-trolltider-1979. */
export function svtplayId(url: string): string | null {
  const m = /svtplay\.se\/video\/([A-Za-z0-9]{5,12})/i.exec(url);
  return m ? m[1] : null;
}

export type VideoProvider = 'youtube' | 'dailymotion' | 'svtplay';

/**
 * Filmer i flerstegsluckor kan komma från YouTube, Dailymotion eller SVT Play. SVT Play tillåter inte inbäddning
 * (frame-ancestors bara svt.se), så de filmerna öppnas på svtplay.se i en ny flik.
 */
export function videoSource(url: string): { provider: VideoProvider; id: string } | null {
  const svt = /svtplay\.se/i.test(url) ? svtplayId(url) : null;
  if (svt) return { provider: 'svtplay', id: svt };
  const dm = /dailymotion\.com|dai\.ly/i.test(url) ? dailymotionId(url) : null;
  if (dm) return { provider: 'dailymotion', id: dm };
  const yt = youtubeId(url);
  return yt ? { provider: 'youtube', id: yt } : null;
}

export function youtubeId(url: string): string | null {
  const m =
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i.exec(url) ??
    /^([A-Za-z0-9_-]{11})$/.exec(url.trim());
  return m ? m[1] : null;
}

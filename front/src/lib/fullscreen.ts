/** API plein écran préfixée des anciens WebKit (tablettes Android et iPad plus anciennes) */
type WebkitFullscreen = { webkitRequestFullscreen?: () => void; webkitExitFullscreen?: () => void; webkitFullscreenElement?: Element | null };

export function requestFullscreen() {
  const el = document.documentElement as HTMLElement & WebkitFullscreen;
  if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  else el.webkitRequestFullscreen?.();
}

export function exitFullscreen() {
  const doc = document as Document & WebkitFullscreen;
  if (doc.fullscreenElement) doc.exitFullscreen().catch(() => {});
  else if (doc.webkitFullscreenElement) doc.webkitExitFullscreen?.();
}

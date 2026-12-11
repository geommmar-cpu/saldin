import { registerSW } from "virtual:pwa-register";

// Auto-update: when a new service worker takes control, reload once so the
// user sees the new version without clearing cache manually.
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });
}

// Rescue stale clients: if a lazy chunk from an old deploy is missing
// (404), reload once so the new service worker/index takes over.
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  const key = "saldin-chunk-reload-at";
  const last = Number(sessionStorage.getItem(key) || 0);
  if (Date.now() - last > 10000) {
    sessionStorage.setItem(key, String(Date.now()));
    window.location.reload();
  }
});

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    updateSW(true);
  },
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;
    const checkForUpdate = () => {
      if (navigator.onLine) registration.update().catch(() => {});
    };
    // Poll for new versions while the app is open (e.g. installed PWA on mobile)
    setInterval(checkForUpdate, 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkForUpdate();
    });
  },
  onRegisterError() {
    // PWA registration is best-effort; the app works without it.
  },
});

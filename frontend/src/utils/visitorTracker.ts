import { api } from "@/config/api";

export interface VisitorSummary {
  today_visitors: number;
  total_visitors: number;
  total_page_views: number;
}

type Listener = (summary: VisitorSummary) => void;

let cachedSummary: VisitorSummary | null = null;
let lastTrackedPath = "";
let lastTrackedAt = 0;
const listeners = new Set<Listener>();

function notify(summary: VisitorSummary) {
  cachedSummary = summary;
  listeners.forEach((fn) => fn(summary));
}

export function getCachedVisitorSummary(): VisitorSummary | null {
  return cachedSummary;
}

export function subscribeVisitorSummary(listener: Listener): () => void {
  listeners.add(listener);
  if (cachedSummary) {
    listener(cachedSummary);
  }
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Mencatat kunjungan halaman publik secara otomatis.
 * Dilengkapi deduplikasi 1.5 detik agar React StrictMode tidak mengirim 2x di mode development.
 */
export function trackPageVisit(pathname: string): void {
  const cleanPath = pathname || "/";
  if (cleanPath.startsWith("/admin")) {
    return;
  }

  const now = Date.now();
  if (cleanPath === lastTrackedPath && now - lastTrackedAt < 1500) {
    return;
  }
  lastTrackedPath = cleanPath;
  lastTrackedAt = now;

  api
    .post<VisitorSummary>("/api/visitors/track", { path: cleanPath })
    .then((res) => {
      if (res && typeof res.total_visitors === "number") {
        notify(res);
      }
    })
    .catch(() => {
      // Abaikan secara senyap jika backend sedang offline agar tidak mengganggu UX publik
    });
}

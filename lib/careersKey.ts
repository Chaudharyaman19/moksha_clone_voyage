const STORAGE_KEY = "careersCandidateKey";

/** Keeps the key an upload (or a new application) returned. */
export function rememberCandidateKey(key: unknown): void {
  if (typeof window === "undefined" || typeof key !== "string" || !key) return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, key);
  } catch {
    /* storage blocked: the next step asks for the CV again */
  }
}

/** fetch() for the careers API, with this candidate's key attached. */
export function careersFetch(url: string, init: RequestInit = {}): Promise<Response> {
  let key: string | null = null;
  try {
    key = typeof window !== "undefined" ? window.sessionStorage.getItem(STORAGE_KEY) : null;
  } catch {
    key = null;
  }
  const headers = new Headers(init.headers);
  if (key) headers.set("x-candidate-key", key);
  return fetch(url, { ...init, headers });
}

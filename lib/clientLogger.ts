export interface LogEntry {
  id: string;
  timestamp: string;
  endpoint: string;
  method: string;
  queryParams?: string;
  requestBody?: string;
  status: number;
  durationMs: number;
  responsePreview: string;
  error?: string;
}

const STORAGE_KEY = "apiCallLogs";
const MAX_ENTRIES = 100;

export function getLogs(): LogEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function appendLog(entry: Omit<LogEntry, "id">) {
  if (typeof window === "undefined") return;
  const logs = getLogs();
  logs.unshift({ ...entry, id: crypto.randomUUID() });
  if (logs.length > MAX_ENTRIES) logs.length = MAX_ENTRIES;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

export function clearLogs() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export async function loggedFetch(
  url: string,
  options?: RequestInit
): Promise<Response> {
  const start = Date.now();
  const method = options?.method || "GET";
  const parsed = new URL(url, typeof window !== "undefined" ? window.location.origin : "http://localhost");
  const queryParams = parsed.search || undefined;
  const endpoint = parsed.pathname;

  let requestBody: string | undefined;
  if (options?.body) {
    try {
      requestBody = JSON.stringify(JSON.parse(options.body as string), null, 2);
    } catch {
      requestBody = String(options.body);
    }
  }

  try {
    const response = await fetch(url, options);
    const durationMs = Date.now() - start;
    const cloned = response.clone();
    let responsePreview = "";
    try {
      const json = await cloned.json();
      // Truncate large responses for display
      responsePreview = JSON.stringify(json, null, 2).slice(0, 2000);
    } catch {
      responsePreview = "(non-JSON response)";
    }

    appendLog({
      timestamp: new Date().toISOString(),
      endpoint,
      method,
      queryParams,
      requestBody,
      status: response.status,
      durationMs,
      responsePreview,
    });

    return response;
  } catch (err) {
    const durationMs = Date.now() - start;
    const error = err instanceof Error ? err.message : "Network error";
    appendLog({
      timestamp: new Date().toISOString(),
      endpoint,
      method,
      queryParams,
      requestBody,
      status: 0,
      durationMs,
      responsePreview: "",
      error,
    });
    throw err;
  }
}

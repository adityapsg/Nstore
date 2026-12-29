// Browser-only storage for "Recently viewed". The saved list is tied to the server run ID,
// so a list from an earlier `npm run dev` / `npm start` is ignored.
export const RECENT_KEY = "nstore-recently-viewed-v1";
export const RECENT_EVENT = "nstore:recently-viewed";
export const RECENT_SHOWN = 4; // one row on desktop
const MAX_SAVED = RECENT_SHOWN + 1; // a product page hides itself and can still fill the row

async function getRunId(): Promise<string> {
  const res = await fetch("/api/run-id", { cache: "no-store" });
  if (!res.ok) throw new Error("Unable to read the server run ID.");
  const data: { runId: string } = await res.json();
  return data.runId;
}

// Newest first. Anything unreadable or from another run counts as empty.
function read(runId: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "null");
    if (saved?.runId !== runId || !Array.isArray(saved.ids)) return [];
    return saved.ids.filter((id: unknown): id is string => typeof id === "string").slice(0, MAX_SAVED);
  } catch {
    return [];
  }
}

export async function getRecentIds(): Promise<string[]> {
  return read(await getRunId());
}

// Writes are queued so that quick successive views are saved in the order they happened.
let queue: Promise<void> = Promise.resolve();

export function addRecentId(id: string) {
  queue = queue
    .then(async () => {
      const runId = await getRunId();
      const ids = [id, ...read(runId).filter((other) => other !== id)].slice(0, MAX_SAVED);
      localStorage.setItem(RECENT_KEY, JSON.stringify({ runId, ids }));
      window.dispatchEvent(new Event(RECENT_EVENT));
    })
    .catch((error) => console.error("Unable to save recently viewed:", error));
}

export function clearRecent() {
  queue = queue
    .then(() => {
      localStorage.removeItem(RECENT_KEY);
      window.dispatchEvent(new Event(RECENT_EVENT));
    })
    .catch((error) => console.error("Unable to clear recently viewed:", error));
}

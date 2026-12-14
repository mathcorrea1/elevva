/**
 * In-memory reads for the signed-in account. Nothing is persisted.
 *
 * - Fresh for FRESH_MS: returning to a screen makes no request.
 * - Older entries may be shown while they are revalidated, up to MAX_AGE_MS.
 * - Any write, account change, logout or refused access empties everything.
 */
export const FRESH_MS = 30_000;
export const MAX_AGE_MS = 5 * 60_000;
const LIMIT = 100;

const entries = new Map<string, { value: unknown; at: number }>();
const flights = new Map<string, Promise<unknown>>();
let generation = 0;
let scope: () => string = () => '';
let owner = '';

/** The repository says who is signed in; a different answer discards every entry. */
export function setCacheScope(provider: () => string) {
  scope = provider;
}
export function cacheOwner() {
  const next = scope();
  if (next !== owner) {
    owner = next;
    invalidateCache();
  }
  return owner;
}
export function invalidateCache() {
  generation++;
  entries.clear();
  flights.clear();
}
/** Changes on every invalidation: a response requested before it must not be stored. */
export function cacheGeneration() {
  cacheOwner();
  return generation;
}

export function readCache<T>(key: string): { value: T; fresh: boolean } | null {
  cacheOwner();
  const entry = entries.get(key);
  if (!entry) return null;
  const age = Date.now() - entry.at;
  if (age > MAX_AGE_MS) {
    entries.delete(key);
    return null;
  }
  return { value: entry.value as T, fresh: age < FRESH_MS };
}

/** Keeps the previous object when nothing changed, so screens do not reset what is being typed. */
export function writeCache<T>(key: string, value: T, since: number): T {
  if (since !== cacheGeneration()) return value;
  const previous = entries.get(key)?.value;
  const stored =
    previous !== undefined && JSON.stringify(previous) === JSON.stringify(value)
      ? (previous as T)
      : value;
  entries.delete(key);
  entries.set(key, { value: stored, at: Date.now() });
  if (entries.size > LIMIT) entries.delete(entries.keys().next().value as string);
  return stored;
}

/** Simultaneous requests for the same resource share one round trip. */
export function shareRequest<T>(key: string, load: () => Promise<T>): Promise<T> {
  cacheOwner();
  const pending = flights.get(key);
  if (pending) return pending as Promise<T>;
  const flight = load();
  flights.set(key, flight);
  const done = () => {
    if (flights.get(key) === flight) flights.delete(key);
  };
  flight.then(done, done);
  return flight;
}

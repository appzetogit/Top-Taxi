/*
 * A short memory for paid Directions lookups. Points are rounded to ~11 m, so a
 * repriced cart or a polled route does not buy the same answer twice.
 */
const TTL_MS = 60 * 60 * 1000;
const MAX = 5000;
const cache = new Map(); // key -> { at, value: Promise }

const key = (p) => `${Number(p?.lat).toFixed(4)},${Number(p?.lng).toFixed(4)}`;

export function cachedRoute(origin, destination, fetcher) {
    const id = `${key(origin)}>${key(destination)}`;
    const hit = cache.get(id);
    if (hit && Date.now() - hit.at < TTL_MS) return hit.value;

    // the promise is stored, so simultaneous requests share one call
    const value = fetcher(origin, destination).then((route) => {
        if (route?.distanceMeters == null) cache.delete(id); // never remember a failure
        return route;
    }, (error) => {
        cache.delete(id);
        throw error;
    });
    cache.delete(id);
    cache.set(id, { at: Date.now(), value });
    if (cache.size > MAX) cache.delete(cache.keys().next().value);
    return value;
}

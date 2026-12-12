/** Returns allow(key): true at most once per `ms` for each key. In-memory, per process. */
export const createThrottle = (ms, now = Date.now) => {
    const last = new Map();
    return (key) => {
        const t = now();
        if (t - (last.get(key) ?? -Infinity) < ms) return false;
        last.set(key, t);
        return true;
    };
};

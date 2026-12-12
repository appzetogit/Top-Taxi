/*
 * Google bills every route request, and live tracking moves every second.
 * So one route is kept and reused; a new one is asked for only when it stops being true.
 */
const OFF_ROUTE_M = 60;
const NEW_DESTINATION_M = 30;
const MIN_GAP_MS = 20000; // never more often than this for the same destination
const MAX_AGE_MS = 180000; // refreshes the ETA and traffic
const RETRY_MS = 30000; // after a failure

// flat-earth metres; exact enough within one city
const toXY = (p, cosLat) => [p.lng * 111320 * cosLat, p.lat * 110540];

/** Distance in metres from `point` to the path, and the index of the segment it is closest to. */
export const nearestOnPath = (point, path) => {
  const cosLat = Math.cos((point.lat * Math.PI) / 180);
  const [px, py] = toXY(point, cosLat);
  let distance = Infinity;
  let index = 0;
  for (let i = 0; i < path.length; i += 1) {
    const [ax, ay] = toXY(path[i], cosLat);
    const [bx, by] = toXY(path[i + 1] || path[i], cosLat);
    const length = (bx - ax) ** 2 + (by - ay) ** 2;
    const t = length ? Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / length)) : 0;
    const d = Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay));
    if (d < distance) {
      distance = d;
      index = i;
    }
  }
  return { distance, index };
};

export const routeIsStale = (route, origin, destination, now = Date.now()) => {
  if (!route || nearestOnPath(destination, [route.destination]).distance > NEW_DESTINATION_M) return true;
  const age = now - route.at;
  if (!route.path) return age > RETRY_MS;
  if (age < MIN_GAP_MS) return false;
  return age > MAX_AGE_MS || nearestOnPath(origin, route.path).distance > OFF_ROUTE_M;
};

/** The part of the route still ahead of `origin`. */
export const remainingPath = (path, origin) => [origin, ...path.slice(nearestOnPath(origin, path).index + 1)];

/**
 * Keeps `cacheRef` holding a usable driving route from origin to destination.
 * onPath(path, result) gets the route still ahead; result is set only when Google was asked.
 */
export const followRoute = (cacheRef, { origin, destination, onPath, onFail }) => {
  const cached = cacheRef.current;
  if (!routeIsStale(cached, origin, destination)) {
    if (cached.path) onPath?.(remainingPath(cached.path, origin), null);
    return;
  }

  const request = { destination, at: Date.now(), path: null };
  cacheRef.current = request;
  new window.google.maps.DirectionsService().route(
    { origin, destination, travelMode: 'DRIVING', provideRouteAlternatives: false },
    (result, status) => {
      if (cacheRef.current !== request) return; // replaced by a newer request
      const points = status === 'OK' ? result?.routes?.[0]?.overview_path : null;
      if (!points?.length) {
        onFail?.(status);
        return;
      }
      request.path = points.map((p) => ({ lat: p.lat(), lng: p.lng() }));
      onPath?.(request.path, result);
    },
  );
};

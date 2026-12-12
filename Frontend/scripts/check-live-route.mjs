// node scripts/check-live-route.mjs
import assert from 'node:assert/strict';
import { followRoute, nearestOnPath, remainingPath, routeIsStale } from '../src/utils/liveRoute.js';

const path = [{ lat: 12.9, lng: 77.6 }, { lat: 12.9, lng: 77.61 }, { lat: 12.9, lng: 77.62 }]; // ~2 km east
const destination = path[2];
const route = { destination, at: 0, path };

// halfway along a long segment is on the route, not 500 m from it
assert.ok(nearestOnPath({ lat: 12.9, lng: 77.605 }, path).distance < 1);
assert.equal(routeIsStale(route, { lat: 12.9001, lng: 77.605 }, destination, 25000), false, 'on route');
assert.equal(routeIsStale(route, { lat: 12.902, lng: 77.605 }, destination, 25000), true, 'left the route');
assert.equal(routeIsStale(route, { lat: 12.902, lng: 77.605 }, destination, 5000), false, 'too soon');
assert.equal(routeIsStale(route, path[0], { lat: 12.95, lng: 77.62 }, 1000), true, 'new destination');
assert.equal(routeIsStale(route, path[0], destination, 181000), true, 'old');
assert.equal(remainingPath(path, { lat: 12.9, lng: 77.615 }).length, 2);

// a drive of 1000 GPS fixes along the route costs one request
let requests = 0;
globalThis.window = { google: { maps: { DirectionsService: class {
  route(_options, done) {
    requests += 1;
    done({ routes: [{ overview_path: path.map((p) => ({ lat: () => p.lat, lng: () => p.lng })) }] }, 'OK');
  }
} } } };
const cache = { current: null };
for (let i = 0; i < 1000; i += 1) followRoute(cache, { origin: { lat: 12.9, lng: 77.6 + i * 0.00002 }, destination });
assert.equal(requests, 1);
console.log('live route checks ok');

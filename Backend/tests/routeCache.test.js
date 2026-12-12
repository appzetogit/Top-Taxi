import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cachedRoute } from '../src/utils/routeCache.js';

const a = { lat: 12.9, lng: 77.6 };
const b = { lat: 12.95, lng: 77.62 };

test('same trip is bought once, even when asked at the same moment; failures are not kept', async () => {
    let calls = 0;
    const ok = async () => { calls += 1; return { distanceMeters: 1000 }; };
    await Promise.all([cachedRoute(a, b, ok), cachedRoute(a, b, ok)]);
    await cachedRoute({ lat: 12.90001, lng: 77.60001 }, b, ok);
    assert.equal(calls, 1);

    let failed = 0;
    const bad = async () => { failed += 1; return { distanceMeters: null }; };
    await cachedRoute(b, a, bad);
    await cachedRoute(b, a, bad);
    assert.equal(failed, 2);
});

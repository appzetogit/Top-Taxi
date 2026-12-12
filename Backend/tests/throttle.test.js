import test from 'node:test';
import assert from 'node:assert/strict';
import { createThrottle } from '../src/utils/throttle.js';

test('allows a key once per window, keys independent', () => {
    let t = 0;
    const allow = createThrottle(100, () => t);
    assert.equal(allow('a'), true);
    assert.equal(allow('a'), false);
    assert.equal(allow('b'), true);
    t = 100;
    assert.equal(allow('a'), true);
});

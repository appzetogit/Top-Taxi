// The public website's content: defaults, saving, and what the checks refuse.
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongod = await MongoMemoryServer.create();
await mongoose.connect(mongod.getUri());
const svc = await import('../src/core/website/websiteLanding.service.js');
const { WEBSITE_LANDING_DEFAULTS: D } = await import('../src/core/website/websiteLanding.defaults.js');

// 1. nothing saved: the defaults, complete
const first = await svc.getPublicLanding();
assert.equal(first.services.items.length, 4);
assert.deepEqual(first.services.items.map((s) => s.key), ['food', 'quick', 'taxi', 'shop']);
assert.equal(first.apps.items.filter((a) => a.group === 'customer').length, 4);
assert.ok(first.apps.items.every((a) => 'androidUrl' in a && 'iosUrl' in a), 'every app has both store links');
assert.equal(first.testimonials.items.length, 0, 'no invented reviews');
assert.equal((await svc.getAdminLanding()).customized, false);

// 2. hostile input is cleaned
const bad = JSON.parse(JSON.stringify(D));
bad.hero.title = 'x'.repeat(5000);
bad.hero.primaryCtaUrl = 'javascript:alert(1)';
bad.hero.secondaryCtaUrl = '//evil.example';
bad.nav.ctaUrl = '/taxi/about';
bad.colors.food = 'red; background:url(x)';
bad.colors.taxi = '#abc';
bad.apps.items[0].androidUrl = 'https://play.google.com/store/apps/details?id=in.gogo.food';
bad.apps.items[0].iosUrl = 'data:text/html;base64,AAAA';
bad.footer.socials.instagram = 'https://instagram.com/gogo';
bad.stats.items = Array.from({ length: 40 }, (_, i) => ({ value: 'abc', suffix: '+', label: `s${i}` }));
bad.testimonials.items = [{ name: 'Asha', role: 'Customer', text: 'Great', rating: 9, avatarUrl: 'javascript:1', evil: '<script>' }];
bad.surprise = { x: 1 };
const saved = await svc.saveLanding(bad, { _id: new mongoose.Types.ObjectId(), name: 'Admin One' });
const c = saved.content;
assert.equal(c.hero.title.length, 300, 'long text is clipped');
assert.equal(c.hero.primaryCtaUrl, '', 'javascript: links are dropped');
assert.equal(c.hero.secondaryCtaUrl, '', 'protocol-relative links are dropped');
assert.equal(c.nav.ctaUrl, '/taxi/about', 'a site path is kept');
assert.equal(c.colors.food, D.colors.food, 'a bad colour falls back');
assert.equal(c.colors.taxi, '#abc', 'a good colour is kept');
assert.equal(c.apps.items[0].androidUrl, 'https://play.google.com/store/apps/details?id=in.gogo.food');
assert.equal(c.apps.items[0].iosUrl, '', 'a data: link is dropped');
assert.equal(c.footer.socials.instagram, 'https://instagram.com/gogo');
assert.equal(c.stats.items.length, 6, 'lists are capped');
assert.equal(c.stats.items[0].value, D.stats.items[0].value, 'a non-number falls back to the default shape');
assert.deepEqual(Object.keys(c.testimonials.items[0]).sort(), ['avatarUrl', 'name', 'rating', 'role', 'text'], 'only known fields are kept');
assert.equal(c.testimonials.items[0].avatarUrl, '');
assert.equal('surprise' in c, false, 'unknown sections are dropped');
assert.equal(saved.customized, true);
assert.equal(saved.updatedBy, 'Admin One');

// 3. the public read now shows the saved version
const pub = await svc.getPublicLanding();
assert.equal(pub.apps.items[0].androidUrl, c.apps.items[0].androidUrl);

// 4. a partial save keeps everything else at its default
await svc.saveLanding({ faq: { title: 'Help', subtitle: '', items: [{ q: 'Q?', a: 'A.' }] } });
const part = await svc.getPublicLanding();
assert.equal(part.faq.items.length, 1);
assert.equal(part.services.items.length, 4, 'untouched sections come back as the defaults');
assert.equal(part.hero.title, D.hero.title);

// 5. an emptied list stays empty (the admin removed everything on purpose)
await svc.saveLanding({ ...JSON.parse(JSON.stringify(D)), faq: { title: 'FAQ', subtitle: '', items: [] } });
assert.equal((await svc.getPublicLanding()).faq.items.length, 0);

// 6. reset
assert.equal((await svc.resetLanding()).customized, false);
assert.equal((await svc.getPublicLanding()).faq.items.length, D.faq.items.length);

// 7. bad requests
await assert.rejects(svc.saveLanding(null), /Send the page content/);
await assert.rejects(svc.uploadWebsiteImage({ buffer: Buffer.from('x'), mimetype: 'image/svg+xml', size: 1 }), /PNG, JPG, WebP or GIF/);
await assert.rejects(svc.uploadWebsiteImage(undefined), /Choose an image/);

console.log('website-landing: ok');
await mongoose.disconnect();
await mongod.stop();
process.exit(0);

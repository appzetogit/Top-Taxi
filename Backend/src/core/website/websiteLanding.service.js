import { WebsiteLanding } from './websiteLanding.model.js';
import { WEBSITE_LANDING_DEFAULTS } from './websiteLanding.defaults.js';
import { ApiError } from '../../utils/ApiError.js';
import { uploadBufferToCloudinary } from '../../utils/cloudinaryUpload.js';

/*
 * Public website content: the admin's saved edits laid over the defaults.
 *
 * Everything an admin saves is checked against the shape of the defaults: unknown keys are
 * dropped, text is trimmed and length-limited, numbers and booleans are coerced, links are
 * limited to http(s), mailto:, tel:, /paths and #anchors (never javascript:), colours must
 * be hex. The page renders every value as plain text, so nothing here is HTML.
 */

const SCOPE = 'default';

// Arrays that default to empty still need a shape for their items.
const ITEM_TEMPLATES = {
    'showcase.items': { key: '', title: '', text: '', imageUrl: '' },
    'testimonials.items': { name: '', role: '', text: '', avatarUrl: '', rating: 5 },
};
const ARRAY_LIMITS = {
    'nav.links': 8, 'hero.trust': 5, 'hero.words': 8, 'hero.cards': 4, 'services.items': 8, 'stats.items': 6, 'howItWorks.steps': 6, 'features.items': 12,
    'apps.items': 24, 'showcase.items': 12, 'testimonials.items': 12, 'partners.items': 8, 'faq.items': 30, 'footer.columns': 6,
};
const LONG_TEXT = /^(description|text|a|about|subtitle)$/;

const clean = (value, max) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s{3,}/g, '  ').trim().slice(0, max);
const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const safeUrl = (value) => {
    const v = clean(value, 600);
    if (!v) return '';
    if (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(v)) return v;
    return '';
};

const arrayLimit = (path) => ARRAY_LIMITS[path] || 20;

const isPlainObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** `template` is the default value (or an item template); `value` is untrusted. */
const sanitize = (template, value, path = '', keyName = '') => {
    if (Array.isArray(template)) {
        const itemTemplate = ITEM_TEMPLATES[path] || template[0];
        if (!Array.isArray(value)) return JSON.parse(JSON.stringify(template));
        if (itemTemplate === undefined) return [];
        return value.slice(0, arrayLimit(path)).map((item) => sanitize(itemTemplate, item, path, keyName));
    }
    if (isPlainObject(template)) {
        const source = isPlainObject(value) ? value : {};
        const out = {};
        for (const key of Object.keys(template)) {
            const next = path ? `${path}.${key}` : key;
            out[key] = key in source ? sanitize(template[key], source[key], next, key) : JSON.parse(JSON.stringify(template[key]));
        }
        return out;
    }
    if (typeof template === 'boolean') return typeof value === 'boolean' ? value : template;
    if (typeof template === 'number') {
        const n = Number(value);
        return Number.isFinite(n) ? Math.max(0, Math.min(n, 1e9)) : template;
    }
    // text
    if (/url$/i.test(keyName)) return safeUrl(value);
    if (path.startsWith('colors.')) return HEX.test(String(value || '').trim()) ? String(value).trim() : template;
    return clean(value, LONG_TEXT.test(keyName) ? 1500 : 300);
};

const defaults = () => JSON.parse(JSON.stringify(WEBSITE_LANDING_DEFAULTS));

export const sanitizeLanding = (content) => sanitize(WEBSITE_LANDING_DEFAULTS, content);

export async function getPublicLanding() {
    const doc = await WebsiteLanding.findOne({ scope: SCOPE }).lean();
    // Saved content was sanitised against the same shape when it was written, so it is complete;
    // running it through again also fills anything the defaults gained since.
    return doc?.content ? sanitizeLanding(doc.content) : defaults();
}

export async function getAdminLanding() {
    const doc = await WebsiteLanding.findOne({ scope: SCOPE }).lean();
    return {
        content: doc?.content ? sanitizeLanding(doc.content) : defaults(),
        customized: Boolean(doc?.content),
        updatedAt: doc?.updatedAt || null,
        updatedBy: doc?.updatedBy?.name || '',
    };
}

export async function saveLanding(content, admin = null) {
    if (!isPlainObject(content)) throw new ApiError(400, 'Send the page content to save.');
    if (JSON.stringify(content).length > 400_000) throw new ApiError(400, 'That is too much content for one save.');
    const clean = sanitizeLanding(content);
    await WebsiteLanding.findOneAndUpdate(
        { scope: SCOPE },
        { $set: { content: clean, updatedBy: { id: String(admin?._id || ''), name: String(admin?.name || admin?.email || '').slice(0, 120) } } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return getAdminLanding();
}

export async function resetLanding() {
    await WebsiteLanding.deleteOne({ scope: SCOPE });
    return getAdminLanding();
}

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

export async function uploadWebsiteImage(file) {
    if (!file?.buffer?.length) throw new ApiError(400, 'Choose an image to upload.');
    if (!IMAGE_TYPES.has(file.mimetype)) throw new ApiError(400, 'Use a PNG, JPG, WebP or GIF image.');
    if (file.size > 6 * 1024 * 1024) throw new ApiError(400, 'The image is larger than 6 MB.');
    const stored = await uploadBufferToCloudinary({ buffer: file.buffer, mimeType: file.mimetype, folder: 'platform/website' });
    return { url: stored.secureUrl };
}

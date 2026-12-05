import express from 'express';
import { authMiddleware } from '../auth/auth.middleware.js';
import { requireRoles } from '../roles/role.middleware.js';
import { requireFinancePermission } from '../admin/requireFinancePermission.middleware.js';
import { sendResponse, sendError } from '../../utils/response.js';
import { upload } from '../../middleware/upload.js';
import { loadAdminCached } from '../../modules/food/admin/middlewares/foodAdmin.middleware.js';
import * as landing from './websiteLanding.service.js';

/**
 * The public website's content.
 *
 *   GET  /v1/platform/website/landing          anyone: what the page shows
 *   GET  /v1/platform/website/admin/landing    admin: the editor's copy
 *   PUT  /v1/platform/website/admin/landing    admin with platform-settings rights: save
 *   POST /v1/platform/website/admin/reset      admin with platform-settings rights: back to the defaults
 *   POST /v1/platform/website/admin/upload     admin with platform-settings rights: one image -> url
 *
 * No path contains "banner" or "ad": ad blockers drop those requests.
 */
const handle = (fn, message = 'OK') => async (req, res) => {
    try {
        return sendResponse(res, 200, message, await fn(req));
    } catch (err) {
        const status = err?.statusCode || err?.status || 500;
        return sendError(res, status, status >= 500 ? 'Could not complete that. Please try again.' : err.message);
    }
};

export const publicWebsiteRouter = express.Router();
publicWebsiteRouter.get('/landing', async (req, res) => {
    res.set('Cache-Control', 'public, max-age=60');
    return handle(() => landing.getPublicLanding())(req, res);
});

export const adminWebsiteRouter = express.Router();
adminWebsiteRouter.use((req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    next();
});
adminWebsiteRouter.use(authMiddleware, requireRoles('ADMIN'));
adminWebsiteRouter.use(async (req, res, next) => {
    try {
        const admin = await loadAdminCached(req.user?.userId || req.user?.id);
        if (!admin) return sendError(res, 403, 'Admin account not found');
        if (admin.isActive === false) return sendError(res, 403, 'Your admin account has been deactivated');
        req.platformAdmin = admin;
        return next();
    } catch (err) {
        return next(err);
    }
});

const canEdit = requireFinancePermission('PLATFORM_SETTING_SET');

adminWebsiteRouter.get('/landing', handle(() => landing.getAdminLanding()));
adminWebsiteRouter.put('/landing', canEdit, handle((req) => landing.saveLanding(req.body?.content, req.platformAdmin), 'Saved'));
adminWebsiteRouter.post('/reset', canEdit, handle(() => landing.resetLanding(), 'Back to the default content'));
adminWebsiteRouter.post('/upload', canEdit, upload.single('file'), handle((req) => landing.uploadWebsiteImage(req.file), 'Uploaded'));

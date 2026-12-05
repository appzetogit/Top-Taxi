import mongoose from 'mongoose';

/** The one document that holds the public website's content (see websiteLanding.service.js). */
const websiteLandingSchema = new mongoose.Schema(
    {
        scope: { type: String, default: 'default', unique: true },
        content: { type: mongoose.Schema.Types.Mixed, default: null },
        updatedBy: { id: { type: String, default: '' }, name: { type: String, default: '' } },
    },
    { timestamps: true, collection: 'website_landing' },
);

export const WebsiteLanding = mongoose.models.WebsiteLanding || mongoose.model('WebsiteLanding', websiteLandingSchema);

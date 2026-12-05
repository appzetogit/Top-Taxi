/*
 * What the Website Landing Page editor shows: one entry per tab, each a list of fields.
 * The editor is driven entirely by this file, so a new field on the page is one line here
 * (plus the matching key in the backend defaults, core/website/websiteLanding.defaults.js).
 *
 * Field types: text, textarea, url, image, select, icon, toggle, number, color, strings, list.
 * A `list` holds objects: `fields` describe one item, `newItem` is what "Add" creates,
 * `itemTitle` is the field shown as the item's heading, `max` mirrors the server's limit.
 */

const SERVICE_OPTIONS = [
  { value: 'food', label: 'Food (blue)' },
  { value: 'quick', label: 'Quick (yellow)' },
  { value: 'taxi', label: 'Taxi (red)' },
  { value: 'shop', label: 'Shop (green)' },
]

const LINK_HINT = 'A full link (https://...), a page on this site (/taxi/about), or a section (#download).'

export const WEBSITE_TABS = [
  {
    id: 'brand',
    label: 'Brand & Search',
    hint: 'Name, logo and how the site appears in Google and when shared.',
    groups: [
      {
        title: 'Brand',
        path: 'brand',
        fields: [
          { key: 'name', type: 'text', label: 'Brand name', hint: 'Leave empty to use the name from Master Settings > Brand & Contact.' },
          { key: 'tagline', type: 'text', label: 'Tagline' },
          { key: 'logoUrl', type: 'image', label: 'Logo', hint: 'Leave empty to use the logo from Master Settings > Brand & Contact. A PNG or WebP with a transparent background looks best.' },
          { key: 'faviconUrl', type: 'image', label: 'Browser tab icon (favicon)', hint: 'Square image, at least 64 x 64.' },
        ],
      },
      {
        title: 'Search engines and sharing',
        path: 'seo',
        fields: [
          { key: 'title', type: 'text', label: 'Page title', hint: 'Shown in the browser tab and in Google. About 60 characters.' },
          { key: 'description', type: 'textarea', label: 'Description', hint: 'Shown under the title in Google. About 150 characters.' },
          { key: 'shareImageUrl', type: 'image', label: 'Share image', hint: 'Shown when the link is shared on WhatsApp, Facebook, etc. 1200 x 630 works best.' },
        ],
      },
    ],
  },
  {
    id: 'colors',
    label: 'Colours & Sections',
    hint: 'The colours come from the Gogo logo. Turn whole sections on or off.',
    groups: [
      {
        title: 'Service colours',
        path: 'colors',
        fields: [
          { key: 'food', type: 'color', label: 'Food' },
          { key: 'taxi', type: 'color', label: 'Taxi' },
          { key: 'quick', type: 'color', label: 'Quick' },
          { key: 'shop', type: 'color', label: 'Shop' },
          { key: 'ink', type: 'color', label: 'Text and dark areas' },
        ],
      },
      {
        title: 'Show these sections',
        path: 'sections',
        fields: [
          { key: 'topBar', type: 'toggle', label: 'Announcement bar at the top' },
          { key: 'stats', type: 'toggle', label: 'Numbers strip' },
          { key: 'cta', type: 'toggle', label: 'Download banner before the footer' },
          { key: 'howItWorks', type: 'toggle', label: 'How it works' },
          { key: 'features', type: 'toggle', label: 'Why Gogo (features)' },
          { key: 'apps', type: 'toggle', label: 'App downloads' },
          { key: 'showcase', type: 'toggle', label: 'App screenshots (needs screens added)' },
          { key: 'testimonials', type: 'toggle', label: 'Customer reviews (needs reviews added)' },
          { key: 'partners', type: 'toggle', label: 'Partner with us' },
          { key: 'faq', type: 'toggle', label: 'FAQ' },
          { key: 'contact', type: 'toggle', label: 'Contact' },
        ],
      },
    ],
  },
  {
    id: 'top',
    label: 'Top Bar & Menu',
    hint: 'The thin announcement bar and the menu across the top.',
    groups: [
      {
        title: 'Announcement bar',
        path: 'topBar',
        fields: [
          { key: 'text', type: 'text', label: 'Message' },
          { key: 'linkLabel', type: 'text', label: 'Link text' },
          { key: 'linkUrl', type: 'url', label: 'Link', hint: LINK_HINT },
          { key: 'phone', type: 'text', label: 'Phone', hint: 'Leave empty to use the contact phone.' },
          { key: 'email', type: 'text', label: 'Email', hint: 'Leave empty to use the contact email.' },
        ],
      },
      {
        title: 'Menu',
        path: 'nav',
        fields: [
          { key: 'ctaLabel', type: 'text', label: 'Button text (top right)' },
          { key: 'ctaUrl', type: 'url', label: 'Button link', hint: LINK_HINT },
          { key: 'links', type: 'list', label: 'Menu links', itemTitle: 'label', max: 8, newItem: { label: 'New link', url: '#' }, fields: [
            { key: 'label', type: 'text', label: 'Text' },
            { key: 'url', type: 'url', label: 'Link', hint: LINK_HINT },
          ] },
        ],
      },
    ],
  },
  {
    id: 'hero',
    label: 'Hero (first screen)',
    hint: 'The big first section visitors see.',
    groups: [
      {
        title: 'Hero',
        path: 'hero',
        fields: [
          { key: 'eyebrow', type: 'text', label: 'Small line above the heading' },
          { key: 'title', type: 'text', label: 'Heading (start)', hint: 'For example "One app for your".' },
          { key: 'words', type: 'strings', label: 'Changing words', hint: 'These swap one after another at the end of the heading, each in a logo colour.', max: 8 },
          { key: 'titleEnd', type: 'text', label: 'Heading (end)', hint: 'Usually just a full stop.' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'primaryCtaLabel', type: 'text', label: 'Main button text' },
          { key: 'primaryCtaUrl', type: 'url', label: 'Main button link', hint: LINK_HINT },
          { key: 'secondaryCtaLabel', type: 'text', label: 'Second button text' },
          { key: 'secondaryCtaUrl', type: 'url', label: 'Second button link', hint: LINK_HINT },
          { key: 'trust', type: 'strings', label: 'Trust points', hint: 'Short ticks shown under the buttons.', max: 5 },
          { key: 'imageUrl', type: 'image', label: 'Hero picture', hint: 'Optional. Leave empty to show the animated phones. A transparent PNG about 1200 x 1200 works best.' },
          { key: 'cards', type: 'list', label: 'Floating cards', itemTitle: 'title', max: 4, newItem: { key: 'food', icon: 'Sparkles', title: 'New card', text: '' }, fields: [
            { key: 'icon', type: 'icon', label: 'Icon' },
            { key: 'key', type: 'select', label: 'Colour', options: SERVICE_OPTIONS },
            { key: 'title', type: 'text', label: 'Title' },
            { key: 'text', type: 'text', label: 'Small text' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'cta',
    label: 'Download Banner',
    hint: 'The large banner just above the footer.',
    groups: [
      {
        title: 'Banner',
        path: 'cta',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'imageUrl', type: 'image', label: 'Picture', hint: 'Optional. A transparent PNG of phones. Leave empty for the built-in phones.' },
        ],
      },
    ],
  },
  {
    id: 'services',
    label: 'Services',
    hint: 'Food, Quick, Taxi and Shop: the details shown in the tabbed section.',
    groups: [
      {
        title: 'Section heading',
        path: 'services',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'items', type: 'list', label: 'Services', itemTitle: 'name', max: 8, newItem: { key: 'food', name: 'New service', tagline: '', description: '', icon: 'Sparkles', features: [], ctaLabel: '', imageUrl: '' }, fields: [
            { key: 'key', type: 'select', label: 'Colour and look', options: SERVICE_OPTIONS },
            { key: 'name', type: 'text', label: 'Name' },
            { key: 'tagline', type: 'text', label: 'Tagline' },
            { key: 'description', type: 'textarea', label: 'Description' },
            { key: 'icon', type: 'icon', label: 'Icon' },
            { key: 'features', type: 'strings', label: 'Feature points', max: 8 },
            { key: 'ctaLabel', type: 'text', label: 'Button text' },
            { key: 'imageUrl', type: 'image', label: 'Picture', hint: 'Optional. A phone screenshot works well. Leave empty to show the built-in illustration.' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'apps',
    label: 'Apps & Store Links',
    hint: 'One card per app, each with its Google Play and App Store link. A card with no link shows "Coming soon".',
    groups: [
      {
        title: 'Downloads section',
        path: 'apps',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'items', type: 'list', label: 'Apps', itemTitle: 'name', max: 24, newItem: { key: 'food', group: 'customer', name: 'New app', description: '', androidUrl: '', iosUrl: '', iconUrl: '' }, fields: [
            { key: 'name', type: 'text', label: 'App name' },
            { key: 'group', type: 'select', label: 'Shown under', options: [{ value: 'customer', label: 'For customers' }, { value: 'partner', label: 'For partners' }] },
            { key: 'key', type: 'select', label: 'Colour', options: SERVICE_OPTIONS },
            { key: 'description', type: 'textarea', label: 'Short description' },
            { key: 'androidUrl', type: 'url', label: 'Google Play link', hint: 'https://play.google.com/store/apps/details?id=...' },
            { key: 'iosUrl', type: 'url', label: 'App Store link', hint: 'https://apps.apple.com/app/...' },
            { key: 'iconUrl', type: 'image', label: 'App icon', hint: 'Optional. Square image. Leave empty to use the service icon.' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'stats',
    label: 'Numbers',
    hint: 'A dark strip with animated numbers. Only add numbers that are true.',
    groups: [
      {
        title: 'Numbers strip',
        path: 'stats',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'items', type: 'list', label: 'Numbers', itemTitle: 'label', max: 6, newItem: { value: 0, suffix: '', label: 'New number' }, fields: [
            { key: 'value', type: 'number', label: 'Number' },
            { key: 'suffix', type: 'text', label: 'After the number', hint: 'For example +, %, K+, x7' },
            { key: 'label', type: 'text', label: 'Label' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'how',
    label: 'How it works',
    hint: 'Three or more simple steps.',
    groups: [
      {
        title: 'Steps',
        path: 'howItWorks',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'steps', type: 'list', label: 'Steps', itemTitle: 'title', max: 6, newItem: { icon: 'Sparkles', title: 'New step', text: '' }, fields: [
            { key: 'icon', type: 'icon', label: 'Icon' },
            { key: 'title', type: 'text', label: 'Title' },
            { key: 'text', type: 'textarea', label: 'Text' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'features',
    label: 'Why Gogo',
    hint: 'The feature cards.',
    groups: [
      {
        title: 'Feature cards',
        path: 'features',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'items', type: 'list', label: 'Features', itemTitle: 'title', max: 12, newItem: { icon: 'Sparkles', title: 'New feature', text: '' }, fields: [
            { key: 'icon', type: 'icon', label: 'Icon' },
            { key: 'title', type: 'text', label: 'Title' },
            { key: 'text', type: 'textarea', label: 'Text' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'showcase',
    label: 'App Screens',
    hint: 'Upload screenshots of the apps. The section appears once at least one screen is added.',
    groups: [
      {
        title: 'Screenshots',
        path: 'showcase',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'items', type: 'list', label: 'Screens', itemTitle: 'title', max: 12, newItem: { key: 'food', title: 'New screen', text: '', imageUrl: '' }, fields: [
            { key: 'imageUrl', type: 'image', label: 'Screenshot', hint: 'Portrait phone screenshot, about 1080 x 2280.' },
            { key: 'title', type: 'text', label: 'Title' },
            { key: 'text', type: 'text', label: 'Caption' },
            { key: 'key', type: 'select', label: 'Colour', options: SERVICE_OPTIONS },
          ] },
        ],
      },
    ],
  },
  {
    id: 'reviews',
    label: 'Customer Reviews',
    hint: 'Add real reviews only. The section is hidden until you add one.',
    groups: [
      {
        title: 'Reviews',
        path: 'testimonials',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'items', type: 'list', label: 'Reviews', itemTitle: 'name', max: 12, newItem: { name: 'Customer name', role: '', text: '', avatarUrl: '', rating: 5 }, fields: [
            { key: 'name', type: 'text', label: 'Name' },
            { key: 'role', type: 'text', label: 'Who they are', hint: 'For example "Food customer, Bengaluru".' },
            { key: 'text', type: 'textarea', label: 'Review' },
            { key: 'rating', type: 'number', label: 'Stars (1 to 5)' },
            { key: 'avatarUrl', type: 'image', label: 'Photo', hint: 'Optional.' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'partners',
    label: 'Partner with us',
    hint: 'Cards that invite drivers, delivery partners, restaurants and sellers.',
    groups: [
      {
        title: 'Partner cards',
        path: 'partners',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'items', type: 'list', label: 'Cards', itemTitle: 'title', max: 8, newItem: { key: 'food', icon: 'Sparkles', title: 'New card', text: '', ctaLabel: 'Learn more', ctaUrl: '#contact' }, fields: [
            { key: 'icon', type: 'icon', label: 'Icon' },
            { key: 'key', type: 'select', label: 'Colour', options: SERVICE_OPTIONS },
            { key: 'title', type: 'text', label: 'Title' },
            { key: 'text', type: 'textarea', label: 'Text' },
            { key: 'ctaLabel', type: 'text', label: 'Link text' },
            { key: 'ctaUrl', type: 'url', label: 'Link', hint: LINK_HINT },
          ] },
        ],
      },
    ],
  },
  {
    id: 'faq',
    label: 'FAQ',
    hint: 'Questions and answers.',
    groups: [
      {
        title: 'FAQ',
        path: 'faq',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'items', type: 'list', label: 'Questions', itemTitle: 'q', max: 30, newItem: { q: 'New question?', a: '' }, fields: [
            { key: 'q', type: 'text', label: 'Question' },
            { key: 'a', type: 'textarea', label: 'Answer' },
          ] },
        ],
      },
    ],
  },
  {
    id: 'contact',
    label: 'Contact & Footer',
    hint: 'How people reach you, and the links at the bottom of the page.',
    groups: [
      {
        title: 'Contact',
        path: 'contact',
        fields: [
          { key: 'title', type: 'text', label: 'Heading' },
          { key: 'subtitle', type: 'textarea', label: 'Sub-heading' },
          { key: 'email', type: 'text', label: 'Email', hint: 'Leave empty to use Master Settings > Brand & Contact.' },
          { key: 'phone', type: 'text', label: 'Phone', hint: 'Leave empty to use Master Settings > Brand & Contact.' },
          { key: 'whatsapp', type: 'text', label: 'WhatsApp number', hint: 'With country code, for example 919035354545.' },
          { key: 'address', type: 'textarea', label: 'Address', hint: 'Leave empty to use Master Settings > Brand & Contact.' },
          { key: 'hours', type: 'text', label: 'Support hours line' },
        ],
      },
      {
        title: 'Footer',
        path: 'footer',
        fields: [
          { key: 'about', type: 'textarea', label: 'About line' },
          { key: 'copyright', type: 'text', label: 'Copyright line', hint: 'Leave empty for the automatic "(c) year Brand".' },
          { key: 'columns', type: 'list', label: 'Link columns', itemTitle: 'title', max: 6, newItem: { title: 'New column', links: [] }, fields: [
            { key: 'title', type: 'text', label: 'Column title' },
            { key: 'links', type: 'list', label: 'Links', itemTitle: 'label', max: 10, newItem: { label: 'New link', url: '#' }, fields: [
              { key: 'label', type: 'text', label: 'Text' },
              { key: 'url', type: 'url', label: 'Link', hint: LINK_HINT },
            ] },
          ] },
        ],
      },
      {
        title: 'Social media',
        path: 'footer.socials',
        fields: [
          { key: 'facebook', type: 'url', label: 'Facebook' },
          { key: 'instagram', type: 'url', label: 'Instagram' },
          { key: 'twitter', type: 'url', label: 'X (Twitter)' },
          { key: 'youtube', type: 'url', label: 'YouTube' },
          { key: 'linkedin', type: 'url', label: 'LinkedIn' },
        ],
      },
    ],
  },
]

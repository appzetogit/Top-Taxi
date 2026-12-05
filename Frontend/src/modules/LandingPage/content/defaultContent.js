/**
 * The content of the public website (the landing page at /), as it reads before an admin
 * has changed anything. The admin's saved edits are laid over this, field by field, so the
 * site is complete from the first day and a half-filled editor never leaves a hole.
 *
 * Brand colours come from the Gogo logo: blue = Food, red = Taxi, amber = Quick, green = Shop.
 * Nothing here claims a number or a review that is not true: stats and testimonials the
 * business has not provided stay empty and their sections are simply not shown.
 */

export const SERVICE_KEYS = ['food', 'quick', 'taxi', 'shop'];

export const WEBSITE_LANDING_DEFAULTS = {
    seo: {
        title: 'Gogo - Food, Groceries, Cabs & Shopping in One App',
        description:
            'Gogo is one app for everything: order food, get groceries in minutes, book a cab or a parcel pickup, and shop online. Download the Gogo apps for Android and iPhone.',
        shareImageUrl: '',
    },
    brand: { name: '', tagline: 'One Stop Services', logoUrl: '', faviconUrl: '' },
    colors: { food: '#1A73E8', taxi: '#EA3A2E', quick: '#F5A623', shop: '#12A150', ink: '#0F172A' },
    sections: {
        topBar: true,
        stats: true,
        cta: true,
        howItWorks: true,
        features: true,
        apps: true,
        showcase: true,
        testimonials: true,
        partners: true,
        faq: true,
        contact: true,
    },
    topBar: {
        text: 'New to Gogo? Get started with your first order today.',
        linkLabel: 'Download the app',
        linkUrl: '#download',
        phone: '',
        email: '',
    },
    nav: {
        links: [
            { label: 'Services', url: '#services' },
            { label: 'How it works', url: '#how' },
            { label: 'Apps', url: '#download' },
            { label: 'Partner with us', url: '#partners' },
            { label: 'FAQ', url: '#faq' },
            { label: 'Contact', url: '#contact' },
        ],
        ctaLabel: 'Get the app',
        ctaUrl: '#download',
    },
    hero: {
        eyebrow: 'Food  •  Groceries  •  Rides  •  Shopping',
        title: 'One app for your',
        words: ['meals', 'groceries', 'rides', 'shopping'],
        titleEnd: '.',
        subtitle:
            'Order food, get groceries in minutes, book a cab and shop online. One Gogo account, four services, all in your pocket.',
        primaryCtaLabel: 'Download the app',
        primaryCtaUrl: '#download',
        secondaryCtaLabel: 'Explore services',
        secondaryCtaUrl: '#services',
        trust: ['Secure payments', 'Live order tracking', '24x7 support'],
        imageUrl: '',
        cards: [
            { key: 'food', icon: 'Utensils', title: 'Order on the way', text: 'Arriving in 12 min' },
            { key: 'taxi', icon: 'Car', title: 'Driver arriving', text: '3 min away' },
            { key: 'quick', icon: 'Zap', title: 'Groceries packed', text: 'Rider picking up' },
            { key: 'shop', icon: 'Package', title: 'Parcel shipped', text: 'Delivery by Friday' },
        ],
    },
    services: {
        title: 'Four services. One Gogo.',
        subtitle: 'Pick what you need today. Your account, wallet and offers work across all of them.',
        items: [
            {
                key: 'food',
                name: 'Gogo Food',
                tagline: 'Your favourite restaurants, delivered hot',
                description:
                    'Browse restaurants near you, order your favourites and follow your meal from the kitchen to your door.',
                icon: 'Utensils',
                features: ['Restaurants near you', 'Live order tracking', 'Offers and coupons', 'Pay online or in cash'],
                ctaLabel: 'Get Gogo Food',
                imageUrl: '',
            },
            {
                key: 'quick',
                name: 'Gogo Quick',
                tagline: 'Groceries and essentials in minutes',
                description:
                    'Milk, vegetables, snacks, medicines and daily needs from nearby stores, delivered fast by a Gogo rider.',
                icon: 'Zap',
                features: ['Delivery in minutes', 'Fresh groceries and daily needs', 'Fair prices, no surprises', 'Easy repeat orders'],
                ctaLabel: 'Get Gogo Quick',
                imageUrl: '',
            },
            {
                key: 'taxi',
                name: 'Gogo Taxi',
                tagline: 'Cabs, airport rides, outstation and parcels',
                description:
                    'Book a cab in a few taps, schedule an airport pickup, plan an outstation trip, rent a car or send a parcel.',
                icon: 'Car',
                features: ['Daily, airport and outstation rides', 'Rentals and tour packages', 'Parcel delivery', 'Verified drivers and SOS'],
                ctaLabel: 'Get Gogo Taxi',
                imageUrl: '',
            },
            {
                key: 'shop',
                name: 'Gogo Shop',
                tagline: 'Shop online from trusted sellers',
                description:
                    'Discover products from sellers across the country and get them delivered to your door by trusted couriers.',
                icon: 'ShoppingCart',
                features: ['Products from many sellers', 'Delivery by trusted couriers', 'Track your parcel', 'Easy returns'],
                ctaLabel: 'Get Gogo Shop',
                imageUrl: '',
            },
        ],
    },
    stats: {
        title: 'Built to be there every day',
        items: [
            { value: 4, suffix: '', label: 'Services in one app' },
            { value: 24, suffix: 'x7', label: 'Customer support' },
            { value: 100, suffix: '%', label: 'Secure payments' },
        ],
    },
    cta: {
        title: 'Ready when you are',
        subtitle: 'Download Gogo and get your first order or ride started in under a minute.',
        imageUrl: '',
    },
    howItWorks: {
        title: 'Get going in three steps',
        subtitle: 'No separate sign-ups. One account opens every Gogo service.',
        steps: [
            { icon: 'Smartphone', title: 'Download the app', text: 'Get the Gogo app on Android or iPhone and sign in with your mobile number.' },
            { icon: 'MapPin', title: 'Choose a service', text: 'Pick food, groceries, a ride or shopping and set your location.' },
            { icon: 'BadgeCheck', title: 'Track and enjoy', text: 'Follow your order or ride live, pay your way and rate the experience.' },
        ],
    },
    features: {
        title: 'Why people choose Gogo',
        subtitle: 'The small things that make every order and every ride easy.',
        items: [
            { icon: 'MapPin', title: 'Live tracking', text: 'See your order, rider or driver on the map from start to finish.' },
            { icon: 'ShieldCheck', title: 'Safe and secure', text: 'Secure online payments, verified partners and in-app safety tools.' },
            { icon: 'Wallet', title: 'One wallet', text: 'Keep money in one place and use it across food, rides and shopping.' },
            { icon: 'Percent', title: 'Offers and rewards', text: 'Coupons, referral rewards and discounts across every service.' },
            { icon: 'Clock', title: 'Quick and reliable', text: 'Clear delivery windows and honest estimates you can plan around.' },
            { icon: 'Headphones', title: 'Help when you need it', text: 'Real people ready to help with any order, ride or payment.' },
        ],
    },
    apps: {
        title: 'Get the Gogo apps',
        subtitle: 'Download the app for the service you use. Android and iPhone are both supported.',
        items: [
            { key: 'food', group: 'customer', name: 'Gogo Food', description: 'Order from restaurants near you.', androidUrl: '', iosUrl: '', iconUrl: '' },
            { key: 'quick', group: 'customer', name: 'Gogo Quick', description: 'Groceries and essentials in minutes.', androidUrl: '', iosUrl: '', iconUrl: '' },
            { key: 'taxi', group: 'customer', name: 'Gogo Taxi', description: 'Cabs, airport rides, rentals and parcels.', androidUrl: '', iosUrl: '', iconUrl: '' },
            { key: 'shop', group: 'customer', name: 'Gogo Shop', description: 'Shop online from trusted sellers.', androidUrl: '', iosUrl: '', iconUrl: '' },
            { key: 'taxi', group: 'partner', name: 'Gogo Driver', description: 'Drive with Gogo and earn on your own schedule.', androidUrl: '', iosUrl: '', iconUrl: '' },
            { key: 'food', group: 'partner', name: 'Gogo Delivery Partner', description: 'Deliver food and groceries and earn per order.', androidUrl: '', iosUrl: '', iconUrl: '' },
            { key: 'food', group: 'partner', name: 'Gogo Restaurant', description: 'Manage your restaurant orders and menu.', androidUrl: '', iosUrl: '', iconUrl: '' },
            { key: 'shop', group: 'partner', name: 'Gogo Seller', description: 'Sell your products across the country.', androidUrl: '', iosUrl: '', iconUrl: '' },
        ],
    },
    showcase: {
        title: 'A look inside the app',
        subtitle: 'Simple, fast and made for every day.',
        items: [],
    },
    testimonials: {
        title: 'What our customers say',
        subtitle: '',
        items: [],
    },
    partners: {
        title: 'Grow with Gogo',
        subtitle: 'Whether you drive, deliver, cook or sell, there is a place for you on Gogo.',
        items: [
            { key: 'taxi', icon: 'Car', title: 'Drive with Gogo', text: 'Earn on your own schedule with rides, airport trips and parcels.', ctaLabel: 'Become a driver', ctaUrl: '#contact' },
            { key: 'food', icon: 'Bike', title: 'Deliver with Gogo', text: 'Deliver food and groceries nearby and get paid for every order.', ctaLabel: 'Become a delivery partner', ctaUrl: '#contact' },
            { key: 'food', icon: 'Store', title: 'List your restaurant', text: 'Reach new customers and manage orders from a simple app.', ctaLabel: 'Partner with us', ctaUrl: '#contact' },
            { key: 'shop', icon: 'Package', title: 'Sell on Gogo', text: 'Open your online shop and ship across the country with ease.', ctaLabel: 'Start selling', ctaUrl: '#contact' },
        ],
    },
    faq: {
        title: 'Questions, answered',
        subtitle: '',
        items: [
            { q: 'What is Gogo?', a: 'Gogo is a multi-service app. You can order food, get groceries delivered in minutes, book cabs and parcel pickups, and shop online, all with one account.' },
            { q: 'Do I need a separate account for each service?', a: 'No. One Gogo account and one wallet work across every service.' },
            { q: 'Which phones are supported?', a: 'The Gogo apps are available for Android and for iPhone. Use the download buttons on this page for the latest links.' },
            { q: 'How do I pay?', a: 'You can pay online with UPI, cards and net banking, from your Gogo wallet, or in cash where the service allows it.' },
            { q: 'How can I track my order or ride?', a: 'Open the order or ride in the app to see live status and the map, and get notifications at every step.' },
            { q: 'Can I cancel an order or a ride?', a: 'Yes, until it has started or been handed to the delivery partner. Refunds follow the cancellation policy shown in the app.' },
            { q: 'How do I become a driver, delivery partner or seller?', a: 'Use the Partner with us section on this page or contact us, and our team will guide you through sign-up and verification.' },
            { q: 'How do I reach customer support?', a: 'Use the Help section in the app, or write to us using the contact details at the bottom of this page.' },
        ],
    },
    contact: {
        title: 'Talk to us',
        subtitle: 'Questions, feedback or want to partner with Gogo? We would love to hear from you.',
        email: '',
        phone: '',
        whatsapp: '',
        address: '',
        hours: 'Support available 24x7 in the app',
    },
    footer: {
        about: 'Gogo brings food, groceries, rides and shopping together in one simple app.',
        columns: [
            {
                title: 'Services',
                links: [
                    { label: 'Gogo Food', url: '#services' },
                    { label: 'Gogo Quick', url: '#services' },
                    { label: 'Gogo Taxi', url: '#services' },
                    { label: 'Gogo Shop', url: '#services' },
                ],
            },
            {
                title: 'Company',
                links: [
                    { label: 'About us', url: '/taxi/about' },
                    { label: 'Careers', url: '/taxi/careers' },
                    { label: 'Newsroom', url: '/taxi/newsroom' },
                    { label: 'Contact', url: '#contact' },
                ],
            },
            {
                title: 'Legal',
                links: [
                    { label: 'Terms and conditions', url: '/terms' },
                    { label: 'Privacy policy', url: '/privacy' },
                    { label: 'Refund policy', url: '/taxi/refund' },
                ],
            },
        ],
        socials: { facebook: '', instagram: '', twitter: '', youtube: '', linkedin: '' },
        copyright: '',
    },
};

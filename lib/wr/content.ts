/**
 * Public website copy from the owner-approved specification (v1.0, Dec 8 2026).
 * Headings, taglines, service names and bios are approved wording. FAQ answers and some form
 * labels are consolidated implementation wording within the approved answer boundaries (spec §14, §21).
 * Do not add prices, partner names, testimonials, credentials or service commitments here.
 */

export const BRAND = {
  name: "Wander & Revel Event Services",
  tagline: "A Place for Every Story.",
  servicesHeading: "For Every Reason to Celebrate",
  supporting: "Wherever your story takes you.",
  location: "Minnesota & Beyond",
  email: "info@wanderandrevelevents.com",
  instagram: "@wanderandrevel.co",
  instagramUrl: "https://www.instagram.com/wanderandrevel.co/",
} as const;

export type Faq = { q: string; a: string };
export type ServiceRow = { label: string; title: string; body: string; items?: string[]; image?: string; alt?: string };
export type ServiceSlug =
  | "mobile-bartending"
  | "wedding-event-coordination"
  | "private-corporate-events"
  | "wedding-officiant"
  | "decor-styling-rentals"
  | "markets-community-events";

export type Service = {
  slug: ServiceSlug;
  /** Value stored with inquiries and used to preselect the form. */
  key: string;
  name: string;
  cardText: string;
  seoTitle: string;
  description: string;
  tagline: string;
  intro: string;
  heroImage: string;
  heroAlt: string;
  rowsTitle: string;
  rows: ServiceRow[];
  extrasTitle: string;
  extras: string[];
  scopeTitle: string;
  scope: string[];
  faqs: Faq[];
  ctaTitle: string;
  ctaButton: string;
};

const img = (name: string) => `/images/wr/${name}.webp`;

export const SERVICES: Service[] = [
  {
    slug: "mobile-bartending",
    key: "bartending",
    name: "Mobile Bartending",
    cardText: "The Compass Collections",
    seoTitle: "Mobile Bartending in Minnesota | Wander & Revel Event Services",
    description: "The Compass Collections: four personalized dry-hire mobile bartending collections for weddings and celebrations in Minnesota & Beyond.",
    tagline: "Every celebration begins with a direction.",
    intro: "Four thoughtfully curated mobile bartending collections designed to meet you wherever you are in your celebration journey.",
    heroImage: "/images/cocktails.webp",
    heroAlt: "Cocktails being served at a celebration",
    rowsTitle: "The Compass Collections",
    rows: [
      {
        label: "The North Collection",
        title: "The Essentials",
        body: "A professional bartender for clients who have their bar and supplies handled.",
        items: ["Professional bartender", "Pre-event consultation", "Beer, wine, seltzers and classic mixed drinks", "Professional bar tools", "Alcohol shopping guidance", "Bar setup and cleanup", "Client supplies alcohol and consumables (mixers, garnishes, ice, coolers, cups, napkins)"],
        image: "/images/cocktails.webp",
        alt: "Drinks prepared at an event bar",
      },
      {
        label: "The East Collection",
        title: "The Signature",
        body: "Everything in The North Collection, plus signature drinks and the essentials to serve them.",
        items: ["Everything in North", "Two signature cocktails", "Standard mixers and garnishes", "Disposable drinkware", "Ice and coolers", "Personalized beverage menu"],
        image: "/images/details.webp",
        alt: "Signature drinks styled for a celebration",
      },
      {
        label: "The South Collection",
        title: "The Elevated",
        body: "Everything in The East Collection, with expanded selections and a hydration station.",
        items: ["Everything in East", "Three signature cocktails total", "Expanded beverage selections", "Specialty mixers", "Enhanced fresh garnishes", "Hydration station"],
        image: img("beach-toast"),
        alt: "Guests raising a toast",
      },
      {
        label: "The West Collection",
        title: "The Complete Experience",
        body: "Everything in The South Collection, with customized mocktails and an elevated presentation.",
        items: ["Everything in South", "Four signature cocktails total", "Customized mocktails", "Premium mixers and ingredients", "Enhanced hydration station", "Elevated bar presentation"],
        image: "/images/celebration.webp",
        alt: "A celebration in full swing",
      },
    ],
    extrasTitle: "The Thoughtful Extras",
    extras: [
      "Coffee & Tea Station",
      "Hydration Station",
      "Specialty Beverage Bars (mimosa, Bloody Mary, margarita, Old Fashioned)",
      "Mocktail Experiences",
      "Champagne Toast Service",
      "Personalized Bar Details (signage, mixers, garnishes, drinkware, styling)",
      "Additional staff, barbacks and hours",
      "Tableside wine service",
      "Extra cocktail selections",
      "Other nonalcoholic stations, such as hot cocoa, lemonade and iced tea",
    ],
    scopeTitle: "Good to know",
    scope: [
      "Wander & Revel provides dry-hire mobile bartending services. Alcohol and a suitable bar station must be provided by the client or venue.",
      "Each collection is personalized based on guest count, location and event needs.",
    ],
    faqs: [
      { q: "Do you provide the alcohol?", a: "No. Our bartending is dry-hire, which means the client or venue supplies all alcohol. Every collection includes guidance to help you plan what and how much to buy." },
      { q: "Do you bring a bar?", a: "A suitable bar station needs to be provided by the client or venue. We don't offer a portable bar at this time, and we're happy to talk through what will work in your space." },
      { q: "How many signature cocktails are included?", a: "The East Collection includes two, The South Collection three and The West Collection four. Additional selections can be added as an extra." },
      { q: "Who supplies ice, mixers and cups?", a: "With The North Collection, the client supplies all consumables. From The East Collection up, standard mixers, garnishes, disposable drinkware, ice and coolers are included; South and West add specialty and premium ingredients. Your proposal lists exactly what's included." },
      { q: "How many bartenders will we need?", a: "Staffing depends on your guest count, service style and event length. We'll recommend a plan in your personalized proposal, and additional bartenders or barbacks can be added." },
      { q: "How long is bartending service?", a: "Service hours are tailored to your event and confirmed in your proposal. Additional hours can be added." },
      { q: "Can we add a mocktail menu or a coffee station?", a: "Yes. The Thoughtful Extras include mocktail experiences, coffee and tea, hydration and other specialty stations, and can be added to any collection." },
      { q: "Do you travel outside Minnesota?", a: "We welcome inquiries from beyond Minnesota, subject to availability and applicable requirements. Any travel costs are included in your proposal." },
      { q: "How much does mobile bartending cost?", a: "Every collection is personalized, so we don't publish package prices. Share your details and we'll send a personalized quote." },
      { q: "How do you approach responsible service?", a: "Our bartenders serve with care for every guest, and we follow venue policies and the requirements that apply to your event." },
    ],
    ctaTitle: "Let's Raise a Glass",
    ctaButton: "Request a Personalized Quote",
  },
  {
    slug: "wedding-event-coordination",
    key: "coordination",
    name: "Wedding & Event Coordination",
    cardText: "Be present for the moments that matter.",
    seoTitle: "Wedding & Event Coordination in Minnesota | Wander & Revel Event Services",
    description: "Day-of coordination, partial planning and full-service event planning with thoughtful organization and personalized support.",
    tagline: "Be present for the moments that matter.",
    intro: "Every celebration tells a story. From the first planning details to the final moments of your event, we're here to bring your vision together with thoughtful organization, genuine care and personalized support.",
    heroImage: img("venue-reception"),
    heroAlt: "A reception room set for guests",
    rowsTitle: "Find the Support You Need",
    rows: [
      {
        label: "Day-of Coordination",
        title: "You've Planned It. We'll Bring It Together.",
        body: "Preparation begins before your event, with exact timing confirmed in your proposal.",
        items: ["Planning handoff", "Final timeline", "Vendor communication", "Ceremony and reception coordination", "Setup oversight", "On-site management and troubleshooting", "Breakdown oversight"],
        image: img("wedding-ceremony"),
        alt: "A wedding ceremony by the water",
      },
      {
        label: "Partial Event Planning",
        title: "A Helping Hand Along the Way.",
        body: "Everything in Day-of Coordination, plus guidance through the decisions still ahead.",
        items: ["Scheduled planning consultations", "Remaining vendor recommendations", "Budget guidance", "Planning checklist", "Design guidance", "Vendor logistics and timeline management"],
        image: img("venue-head-table"),
        alt: "A head table styled for a wedding reception",
      },
      {
        label: "Full-Service Event Planning",
        title: "From the First Idea to the Final Detail.",
        body: "Everything in Partial Event Planning, from concept to comprehensive event-day management.",
        items: ["Concept and planning roadmap", "Venue research", "Vendor sourcing", "Budget development and tracking", "Design planning", "Guest experience", "Comprehensive event-day management"],
        image: img("lake-wedding-gazebo"),
        alt: "A lakeside wedding gazebo",
      },
    ],
    extrasTitle: "Thoughtful Extras",
    extras: ["Rehearsal coordination", "Décor setup and styling", "Signage and guest details", "Additional staff", "Venue walkthroughs", "Wedding weekend support"],
    scopeTitle: "What's not included",
    scope: [
      "Vendor purchases and payments, unlimited consultations, physical installation and teardown, venue cleaning, and bartending are not included unless separately contracted.",
      "Setup oversight means we direct and check setup; it isn't automatic physical setup.",
    ],
    faqs: [
      { q: "When does day-of coordination preparation start?", a: "Preparation begins before your event so we can learn your plans, finalize the timeline and connect with your vendors. Exact timing is confirmed in your proposal." },
      { q: "Can you work with vendors we've already booked?", a: "Yes. We'll coordinate with the vendors you've chosen and keep everyone working from the same timeline." },
      { q: "Can you help us find a venue?", a: "Venue research is part of Full-Service Event Planning and can be discussed for other levels of support." },
      { q: "Do you set up the décor?", a: "Setup oversight is included in coordination. Physical décor setup and styling can be added as a Thoughtful Extra or through our Décor, Styling & Event Rentals services." },
      { q: "Do you coordinate the rehearsal?", a: "Rehearsal coordination is available as a Thoughtful Extra." },
      { q: "Do you handle teardown?", a: "We oversee breakdown. Physical teardown and venue cleaning are not included unless separately contracted." },
      { q: "Can we add more staff for a larger event?", a: "Yes. Additional staff can be added based on your event's size and needs." },
      { q: "Can we combine coordination with other services?", a: "Absolutely. Coordination pairs well with mobile bartending, décor and officiant services, and we'll bring everything together in one personalized proposal." },
      { q: "How do quotes work?", a: "Share a few details through our inquiry form and we'll prepare a personalized proposal. We don't publish package prices." },
      { q: "How far in advance should we reach out?", a: "As early as you can. Availability is limited and confirmed only through a signed agreement." },
    ],
    ctaTitle: "Let's Bring Your Vision to Life",
    ctaButton: "Request a Personalized Quote",
  },
  {
    slug: "private-corporate-events",
    key: "private-corporate",
    name: "Private & Corporate Events",
    cardText: "For every reason to celebrate.",
    seoTitle: "Private & Corporate Events in Minnesota | Wander & Revel Event Services",
    description: "Private celebrations, corporate events and seasonal occasions with planning, bartending, décor and on-site support, individually or together.",
    tagline: "For Every Reason to Celebrate",
    intro: "From milestone birthdays to company celebrations, we help you bring people together with thoughtful details and genuine hospitality.",
    heroImage: img("hall-long-table"),
    heroAlt: "A long banquet table set for guests",
    rowsTitle: "Events We Celebrate",
    rows: [
      {
        label: "Private Celebrations",
        title: "Making Memories Together",
        body: "Gatherings for the people and milestones that matter most.",
        items: ["Birthdays", "Anniversaries", "Engagement parties", "Bridal and baby showers", "Graduations", "Retirements", "Reunions", "Private dinners"],
        image: img("dessert-table"),
        alt: "A dessert table at a private celebration",
      },
      {
        label: "Corporate Events",
        title: "Meaningful Connections",
        body: "Events that bring teams and clients together.",
        items: ["Employee appreciation", "Company celebrations", "Holiday parties", "Networking events", "Grand openings", "Product launches", "Team gatherings", "Client appreciation"],
        image: img("hall-table-setting"),
        alt: "A table setting for a hosted event",
      },
      {
        label: "Seasonal & Special Occasions",
        title: "Celebrate Every Season",
        body: "Occasions worth gathering for, all year long.",
        items: ["Holiday gatherings", "Seasonal celebrations", "Themed parties", "Fundraising galas", "Cultural celebrations and milestones"],
        image: img("halloween-cabinet"),
        alt: "Themed décor for a seasonal party",
      },
    ],
    extrasTitle: "Bring Your Celebration Together",
    extras: [],
    scopeTitle: "Designed Around Your Occasion",
    scope: [
      "Services can be booked individually or combined.",
      "Vendor costs, venues, food, alcohol, entertainment, delivery, installation, cleaning and staffing are not automatically included; your proposal lists exactly what is.",
    ],
    faqs: [
      { q: "Do you work with small gatherings?", a: "Yes. We love intimate celebrations as much as large ones. Event sizes are subject to our availability and capacity." },
      { q: "Can I book just one service?", a: "Of course. Every service can be booked on its own or combined with others." },
      { q: "Do you support recurring corporate events?", a: "We're happy to discuss recurring events. Share your plans and we'll talk through what support would look like." },
      { q: "Can you help us find a venue or vendors?", a: "Venue and vendor sourcing is part of our planning services, and we can share recommendations where available." },
      { q: "Do you provide food or alcohol?", a: "We don't provide full-service catering, and our bartending is dry-hire, so the client or venue supplies alcohol. We're happy to coordinate with your caterer." },
      { q: "How is pricing determined?", a: "Every event is different, so we prepare personalized proposals rather than publishing prices." },
      { q: "Can you help us plan a holiday party on a tight timeline?", a: "Reach out as early as you can and we'll let you know what's possible. Availability is confirmed only through a signed agreement." },
      { q: "Do you host events outside Minnesota?", a: "We welcome inquiries from beyond Minnesota, subject to availability and applicable requirements." },
    ],
    ctaTitle: "Every Occasion Has a Story",
    ctaButton: "Request a Personalized Quote",
  },
  {
    slug: "wedding-officiant",
    key: "officiant",
    name: "Wedding Officiant Services",
    cardText: "Your love. Your story. Your forever.",
    seoTitle: "Wedding Officiant Services in Minnesota | Wander & Revel Event Services",
    description: "Simple and personalized wedding ceremonies, elopements and vow renewals for every couple and every story.",
    tagline: "Your love. Your story. Your forever.",
    intro: "Your ceremony is the heart of your celebration. We'll help you create one that feels like you.",
    heroImage: img("beach-arch-kiss"),
    heroAlt: "A couple sharing a kiss under a ceremony arch",
    rowsTitle: "A Ceremony That Feels Like You",
    rows: [
      {
        label: "Simple Wedding Ceremonies",
        title: "Simply, I Do.",
        body: "A meaningful ceremony with all the essentials.",
        items: ["Consultation", "Standard ceremony script", "Traditional or personal vows", "Ring exchange", "Officiant", "Required marriage documentation"],
        image: img("lake-wedding-vows"),
        alt: "A couple exchanging vows by a lake",
      },
      {
        label: "Personalized Wedding Ceremonies",
        title: "Written Around Your Love Story.",
        body: "A ceremony written for the two of you.",
        items: ["Consultation", "Couple questionnaire", "Custom script and review", "Personal vow guidance", "Selected readings and traditions", "Officiant", "Required marriage documentation"],
        image: img("wedding-couple-arch"),
        alt: "A couple at a floral wedding arch",
      },
      {
        label: "Intimate Weddings & Elopements",
        title: "Small Moments. Endless Meaning.",
        body: "For couples who want it close and personal.",
        items: ["Consultation", "Location logistics discussion", "Personalized intimate script", "Vows and rings", "Officiant", "Required marriage documentation"],
        image: img("beach-couple"),
        alt: "A couple on the beach",
      },
      {
        label: "Vow Renewals",
        title: "Choosing Each Other, Again.",
        body: "A symbolic renewal; no new marriage license is needed.",
        items: ["Consultation", "Custom symbolic renewal", "Shared memories", "Vow guidance", "Optional family participation"],
        image: img("wedding-couple-shore"),
        alt: "A couple by the shore",
      },
    ],
    extrasTitle: "Thoughtful Extras",
    extras: ["Ceremony rehearsal", "Individual vow assistance", "Unity ceremonies", "Blended family participation", "Ceremony keepsake", "Additional preparation"],
    scopeTitle: "Love Has No Single Story",
    scope: [
      "We welcome couples of all backgrounds, orientations and beliefs, with traditional, modern, spiritual, nonreligious or blended ceremonies by agreement.",
      "Couples obtain the marriage license, required witnesses, location permission and any equipment.",
    ],
    faqs: [
      { q: "Do you perform religious or nonreligious ceremonies?", a: "Both. Ceremonies can be traditional, modern, spiritual, nonreligious or a blend, by agreement." },
      { q: "Can we write our own vows?", a: "Yes, and we're happy to help. Personal vow guidance is part of our personalized ceremonies, and individual vow assistance is available as an extra." },
      { q: "Do you officiate LGBTQ+ weddings?", a: "Yes. Love has no single story, and every couple is welcome." },
      { q: "Who gets the marriage license?", a: "The couple obtains the marriage license and arranges any required witnesses. We take care of the documentation that falls to the officiant." },
      { q: "Do you attend the rehearsal?", a: "Ceremony rehearsal is available as a Thoughtful Extra." },
      { q: "Can our children or family be part of the ceremony?", a: "Absolutely. Blended family participation and unity ceremonies can be included." },
      { q: "Can we combine officiant and coordination services?", a: "Yes. Pairing them is a great way to keep your ceremony and celebration flowing together." },
      { q: "How much does an officiant cost?", a: "Every ceremony is personalized, so we prepare a quote based on your plans." },
      { q: "Do we need a marriage license for a vow renewal?", a: "No. A vow renewal is symbolic, so no new marriage license is needed." },
    ],
    ctaTitle: "Let's Celebrate Your Love Story",
    ctaButton: "Request a Personalized Quote",
  },
  {
    slug: "decor-styling-rentals",
    key: "decor",
    name: "Décor, Styling & Event Rentals",
    cardText: "Beauty in the little details.",
    seoTitle: "Décor, Styling & Event Rentals in Minnesota | Wander & Revel Event Services",
    description: "Individual décor rentals, custom décor sourcing, curated collections, event styling and setup support tailored to your celebration.",
    tagline: "Beauty in the Little Details.",
    intro: "Thoughtful details make a celebration feel personal. From a single piece to a fully styled room, we'll help bring your vision to life.",
    heroImage: img("candelabra-table"),
    heroAlt: "A candlelit tablescape",
    rowsTitle: "Ways We Can Help",
    rows: [
      {
        label: "Individual Décor Rentals",
        title: "The Little Details",
        body: "Our rental collection is growing. Browse what's currently available and ask about anything you have in mind.",
        image: img("beach-table-setting"),
        alt: "A styled table setting",
      },
      {
        label: "Custom Décor Sourcing",
        title: "Inspired by Your Vision",
        body: "We'll find the pieces that bring your vision together.",
        items: ["Consultation", "Research and sourcing", "Color coordination", "Custom rental proposals", "Purchase-to-keep options"],
        image: img("floral-arch"),
        alt: "A floral ceremony arch",
      },
      {
        label: "Curated Décor Collections",
        title: "Beautifully Brought Together",
        body: "Coordinated pieces designed to work together.",
        items: ["Coordinated tablescapes", "Ceremony décor", "Welcome and guest tables", "Displays and styling combinations"],
        image: img("hall-floral-reception"),
        alt: "A floral reception room",
      },
      {
        label: "Event Styling",
        title: "Bringing Your Vision to Life",
        body: "Thoughtful placement and finishing touches.",
        items: ["Decorative placement", "Tablescape styling", "Client-owned or rental décor", "Finishing touches"],
        image: img("venue-ceremony-gold"),
        alt: "Ceremony seating styled in gold",
      },
      {
        label: "Setup & Teardown",
        title: "Enjoy the Celebration",
        body: "Support before and after your event, as agreed in your proposal.",
        items: ["Delivery and collection options", "Setup", "Agreed installation", "Packing and rental collection"],
        image: img("hall-long-table"),
        alt: "A long table ready for guests",
      },
    ],
    extrasTitle: "Have Something in Mind?",
    extras: [],
    scopeTitle: "Good to know",
    scope: [
      "Rental goods remain Wander & Revel property; items you purchase to keep are clearly identified in your proposal.",
      "Payment and cancellation terms are agreed before any custom order.",
    ],
    faqs: [
      { q: "What if I don't see the item I want?", a: "Our collection is always growing. Tell us what you're looking for and we can explore custom sourcing." },
      { q: "Can I share Pinterest boards or photos?", a: "Yes, please do. You can add a Pinterest link and upload inspiration photos with your inquiry." },
      { q: "Can you source décor for my wedding?", a: "Yes. Custom décor sourcing starts with a consultation about your vision, colors and budget." },
      { q: "What's the difference between renting and buying?", a: "Rentals remain our property and are collected after your event. Purchase-to-keep items are yours, and your proposal will clearly show which is which." },
      { q: "Can you work within my budget?", a: "Share your décor budget with your inquiry and we'll suggest options that fit." },
      { q: "Can I rent décor without other services?", a: "Yes. Décor rentals can be booked on their own or combined with styling and other services." },
      { q: "Will you style décor I already own?", a: "Yes. Event styling can include client-owned décor, rentals or a mix of both." },
      { q: "Do you deliver, set up and tear down?", a: "Delivery, collection, setup and teardown are available as agreed in your proposal." },
      { q: "How much lead time does custom sourcing need?", a: "It depends on the items. Reach out as early as you can and we'll let you know what's realistic." },
      { q: "Is a payment required for custom orders?", a: "Payment and cancellation terms are agreed before any custom order is placed." },
      { q: "What if an item becomes unavailable?", a: "If a piece becomes unavailable, we'll talk with you about a suitable substitution." },
      { q: "Can I combine décor with coordination or bartending?", a: "Absolutely. We'll bring every service together in one personalized proposal." },
    ],
    ctaTitle: "Let's Create Something Beautiful",
    ctaButton: "Request a Personalized Décor Proposal",
  },
  {
    slug: "markets-community-events",
    key: "markets",
    name: "Markets & Community Events",
    cardText: "Bringing people together.",
    seoTitle: "Markets & Community Events in Minnesota | Wander & Revel Event Services",
    description: "Craft fairs, artisan markets, collaborative events and community celebrations that support local makers and small businesses.",
    tagline: "Bringing People Together. Building Something Meaningful.",
    intro: "Community, collaboration and support for local small businesses are at the heart of everything we create.",
    heroImage: img("fair-hall-wide"),
    heroAlt: "A busy craft fair hall",
    rowsTitle: "What We Create",
    rows: [
      {
        label: "Craft Fairs & Artisan Markets",
        title: "Shop Small. Support Local.",
        body: "Markets that give makers and small businesses room to shine.",
        items: ["Public craft fairs", "Maker markets", "Seasonal shopping events", "Showcases", "Pop-ups", "Holiday markets"],
        image: img("fair-vendor"),
        alt: "A vendor booth at a craft fair",
      },
      {
        label: "Collaborative Events",
        title: "Better Together.",
        body: "Gatherings built around connection.",
        items: ["Girls' nights", "Women in business gatherings", "Networking events", "Sip-and-shop events", "Workshops", "Business collaborations", "Boutique shopping events"],
        image: img("fair-shoppers"),
        alt: "Shoppers at a market",
      },
      {
        label: "Community Celebrations",
        title: "Creating Connections That Last.",
        body: "Events that bring neighbors together.",
        items: ["Community gatherings", "Local business events", "Fundraising events", "Seasonal festivals", "Special interest gatherings"],
        image: img("fair-aisle"),
        alt: "An aisle of booths at a community event",
      },
      {
        label: "Market & Event Management",
        title: "From an Idea to an Experience.",
        body: "Support from the first idea through event day.",
        items: ["Concept and venue research", "Vendor recruitment and communication", "Applications", "Floor plans and booth assignments", "Promotion coordination", "Logistics and scheduling", "Event-day management"],
        image: img("fair-hall"),
        alt: "A market hall being set up",
      },
    ],
    extrasTitle: "More Than Just a Market",
    extras: [],
    scopeTitle: "Good to know",
    scope: [
      "Joining our vendor interest list doesn't guarantee a space. Vendor applications are separate, and fees, requirements and cancellations are specific to each event.",
    ],
    faqs: [
      { q: "How do I become a vendor?", a: "Join our vendor interest list and we'll share upcoming applications as they open. Applications are reviewed for each event; acceptance isn't automatic." },
      { q: "Do you welcome new businesses?", a: "Yes. We love discovering new makers and small businesses." },
      { q: "Can we collaborate on a girls' night or sip-and-shop?", a: "We'd love to hear your idea. Use the collaboration form to start a conversation." },
      { q: "Can you organize a fair for my business or organization?", a: "Yes. Market & Event Management covers everything from concept and vendor recruitment to event-day management." },
      { q: "Are all business owners welcome?", a: "Yes. We're passionate about supporting women in business and welcome small business owners of every kind." },
      { q: "What are booth fees?", a: "Fees, requirements and cancellation terms are specific to each event and shared with its application." },
      { q: "Can I suggest a venue?", a: "Please do. Venue partners can reach out through our partnership form." },
      { q: "Do you offer sponsorships?", a: "We're happy to discuss sponsorship opportunities through our partnership form." },
      { q: "How will I hear about upcoming events?", a: "Join our email list or vendor interest list. We only announce confirmed dates." },
      { q: "My event idea is still early. Can we talk?", a: "Absolutely. Early-stage ideas are welcome, so start a conversation and we'll explore it together." },
    ],
    ctaTitle: "Let's Create Something Together",
    ctaButton: "Start a Conversation",
  },
];

/** Stable Compass Collection identifiers used by inquiry links and the form, independent of editable labels. */
export const COMPASS_COLLECTIONS = ["The North Collection", "The East Collection", "The South Collection", "The West Collection"] as const;

export const serviceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug);
export const serviceByKey = (key: string) => SERVICES.find((s) => s.key === key);
export const servicePath = (s: Service) => `/services/${s.slug}`;

export const DECOR_INSPIRATION_STYLES = ["Romantic & Botanical", "Timeless & Classic", "Modern & Minimal", "Vintage & Rustic", "Moody & Romantic", "Earthy & Organic"];

export const MARKETS_STORY =
  "With six years of experience planning, coordinating and executing public craft fairs, our passion goes beyond organizing events. We love meeting new people, discovering talented makers, supporting women in business and creating opportunities for small businesses to thrive. There's something incredibly rewarding about watching connections form, businesses grow and communities come together.";

export const DECOR_CUSTOM =
  "Our collection is always growing. If you don't see exactly what you're looking for, we'd love to hear your ideas. Custom sourcing allows us to create décor experiences tailored to your celebration.";

export const OFFICIANT_JOURNEY = ["Get to know each other", "Create your ceremony", "Prepare for your special day", "Celebrate your love"];

export const HOME = {
  intro:
    "From intimate gatherings to life's biggest milestones, we bring thoughtful details, genuine hospitality and personalized event services to the moments that matter most.",
  servicesSub: "Thoughtfully tailored services for life's meaningful moments.",
  founderTitle: "More Than an Event",
  founderBody:
    "Hi, I'm Breanna. From the time I was a little girl, gathering together has held a special place in my heart. Today, Wander & Revel is where my love for organization, creativity, hospitality and human connection comes together, and I'd love to be part of your story.",
  values: ["Genuine Hospitality", "Personalized Experiences", "Thoughtful Organization", "Community & Connection"],
  finalTitle: "Every Story Deserves to Be Celebrated.",
  finalBody: "Tell us what you're dreaming of. We'd love to help bring it to life.",
};

export const ABOUT_STORY = [
  "From the time I was a little girl, gathering together has always held a special place in my heart. My mom went above and beyond to make every birthday, holiday and celebration feel extraordinary. From the smallest details to the beautifully thought-out decorations, she had a way of making every occasion feel special. Looking back, I realize how deeply that was instilled in me.",
  "Today, I'm a mom, a world traveler, an entrepreneur and an airline professional, but at the heart of everything I do is a genuine love for people, connection and shared experiences.",
  "There's something incredibly rewarding about watching a vision come to life, seeing a room filled with laughter and being part of someone else's special moments. Life moves quickly, and we don't always get the opportunity to gather with the people we love. I believe those moments deserve to be cherished, celebrated and remembered.",
  "That belief is at the heart of Wander & Revel. It's not simply about planning an event or creating a beautiful space. It's about bringing people together, celebrating their stories and creating memories that will stay with them long after the celebration ends.",
  "My professional background in airline operations and purchasing has taught me the importance of organization, communication, adaptability and attention to detail. My passion for hospitality and event planning allows me to bring those skills into a more personal and creative space.",
  "For the past six years, I've planned, coordinated and executed public craft fairs, creating opportunities for local businesses, talented makers and entrepreneurs to showcase what they do. Supporting women in business, encouraging entrepreneurship and bringing communities together are things that are especially close to my heart.",
  "Wander & Revel is where my love for organization, creativity, hospitality and human connection comes together.",
  "I believe beautiful celebrations don't have to fit a particular mold or come with an extravagant price tag. They should reflect the people, stories and moments they're meant to celebrate.",
  "Whether you're planning your wedding, hosting a gathering, building your business or simply looking for a reason to bring people together, I'd love to be part of your story.",
];

export const ABOUT_VALUES: [string, string][] = [
  ["Authenticity", "Every celebration should reflect the people behind it."],
  ["Genuine Hospitality", "Everyone deserves to feel welcomed, valued and included."],
  ["Thoughtful Organization", "Great experiences begin with care, preparation and attention to detail."],
  ["Creativity & Individuality", "There is no single right way to celebrate."],
  ["Community & Collaboration", "We believe in supporting small businesses, empowering women in business and growing together."],
  ["Integrity & Transparency", "Honest communication, clear expectations and meaningful relationships are at the foundation of what we do."],
];

export const GENERAL_FAQ: { category: string; items: Faq[] }[] = [
  {
    category: "About",
    items: [
      { q: "What kinds of events do you support?", a: "Weddings, elopements, vow renewals, private celebrations, corporate events, seasonal occasions, markets and community events. If you're celebrating, we'd love to hear about it." },
      { q: "Where are you located?", a: "We're based in Minnesota and welcome inquiries from beyond, subject to availability, travel and applicable requirements." },
      { q: "Can I book just one service?", a: "Yes. Every service can be booked on its own or combined with others." },
      { q: "How large or small can my event be?", a: "We support gatherings of many sizes, subject to our availability and capacity. Share your expected guest count and we'll talk through it." },
      { q: "Do you take destination events?", a: "Destination inquiries are welcome and considered by agreement." },
    ],
  },
  {
    category: "Booking & Pricing",
    items: [
      { q: "How much do your services cost?", a: "Every event is different, so we prepare custom quotes rather than publishing package prices." },
      { q: "How does the process work?", a: "Send an inquiry, and we'll review your details and follow up to learn more. From there we prepare a personalized proposal." },
      { q: "Does an inquiry reserve my date?", a: "No. Your date is reserved only with a signed agreement and the required initial payment." },
      { q: "How early should I book?", a: "We encourage reaching out as early as possible, as availability is limited." },
      { q: "Can we talk about my budget?", a: "Yes. Sharing a budget range helps us suggest options that fit. Budget ranges on our form aren't service prices." },
      { q: "What if I need to cancel or reschedule?", a: "Cancellation and rescheduling terms are set out in your agreement." },
    ],
  },
  {
    category: "Planning & Personalization",
    items: [
      { q: "Can I combine services?", a: "Yes, subject to staffing and availability. We'll bring everything together in one proposal." },
      { q: "Can services be customized?", a: "Always. Every proposal is personalized to your event." },
      { q: "Can I use vendors I've already booked?", a: "Yes. We're happy to work alongside your existing vendors." },
      { q: "Can you recommend vendors?", a: "We can share recommendations where available." },
      { q: "I'm not sure what I need. Can you help?", a: "Absolutely. Choose \"I'm not sure yet\" on the inquiry form and we'll guide you." },
      { q: "Can I share inspiration?", a: "Please do. Add a Pinterest link or upload photos with your inquiry." },
    ],
  },
  {
    category: "Logistics",
    items: [
      { q: "Do you provide alcohol?", a: "No. Our bartending is dry-hire, so the client or venue provides alcohol and a suitable bar station." },
      { q: "Do you provide catering?", a: "We don't provide full-service catering directly, and we're happy to coordinate with your caterer." },
      { q: "Is setup and teardown included?", a: "It depends on the services in your proposal; each lists exactly what's included." },
      { q: "Do you charge for travel?", a: "Any travel costs are included in your proposal." },
      { q: "Do you follow venue rules?", a: "Yes. We respect every venue's policies." },
    ],
  },
  {
    category: "Community",
    items: [
      { q: "Can my business collaborate with you?", a: "We'd love that. Reach out through our partnership form." },
      { q: "How do I become a market vendor?", a: "Join our vendor interest list; applications for specific events open separately and aren't automatically accepted." },
      { q: "Do you partner with venues and vendors?", a: "Yes. Venues, photographers, florists, caterers, DJs, makers and other professionals can reach out through our partnership inquiry." },
    ],
  },
];

export const EVENT_TYPES = [
  "Wedding", "Elopement", "Vow renewal", "Birthday", "Anniversary", "Bridal or baby shower", "Graduation", "Corporate event",
  "Holiday party", "Private party", "Craft fair or market", "Girls' night", "Community event", "Other",
];
export const BUDGETS = ["Under $500", "$500–1,000", "$1,000–2,500", "$2,500–5,000", "$5,000–10,000", "$10,000+", "Flexible", "I'd like guidance"];
export const GUEST_RANGES = ["Under 25", "25–50", "51–100", "101–150", "151–200", "200+", "Not sure yet"];
export const PARTNER_CATEGORIES = ["Venue", "Winery or brewery", "Photographer", "Florist", "Caterer", "DJ or entertainment", "Rental company", "Maker or small business", "Other professional"];
export const COLLAB_TYPES = ["Venue partnership", "Referral partnership", "Event collaboration", "Styled shoot", "Marketing collaboration", "Market collaboration", "Not sure yet"];

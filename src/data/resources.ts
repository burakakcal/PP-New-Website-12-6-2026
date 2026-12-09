export interface ResourceFeatureCard {
  id: string;
  title: string;
  text: string;
  ctaLabel: string;
  href: string;
  image: string;
  imagePosition?: string;
}

export interface BuyingGuideItem {
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  readTime: string;
  pages: number;
  coverImage: string;
  coverPageImage?: string;
  coverImagePos?: string;
  pdfUrl: string;
  previewPages?: string[];
  blogSlug: string;
  summary: string;
  highlights: string[];
  sections: Array<{
    heading: string;
    body: string;
    bullets?: string[];
  }>;
}

export type PhotoGalleryCategory =
  | 'all'
  | 'aluminum'
  | 'wood'
  | 'acrylic'
  | 'digital'
  | 'accessible'
  | 'accessories';

export interface PhotoGalleryEntry {
  id: string;
  src: string;
  alt: string;
  category: Exclude<PhotoGalleryCategory, 'all'>;
  venue?: string;
}

export type VideoCategory =
  | 'all'
  | 'product-videos'
  | 'behind-the-scenes'
  | 'our-customers'
  | 'assembly-how-to';

export interface VideoLibraryItem {
  id: string;
  title: string;
  description: string;
  category: Exclude<VideoCategory, 'all'>;
  categoryLabel: string;
  duration: string;
  thumbnail: string;
  thumbnailPos?: string;
  videoType: 'mp4' | 'youtube';
  videoSrc: string;
  relatedHref: string;
  relatedLabel: string;
}

export interface CaseStudySolutionFeature {
  title: string;
  text: string;
}

export interface CaseStudyItem {
  slug: string;
  organization: string;
  category: string;
  title: string;
  heroTitle: string;
  lead: string;
  intro: string;
  cardImage: string;
  cardImagePos?: string;
  heroImage: string;
  heroImagePos?: string;
  logo?: string;
  logoDarkSurface?: boolean;
  challenge: string;
  solutionIntro: string;
  solutionFeatures: CaseStudySolutionFeature[];
  results: string[];
  impact: string;
  takeaways: [string, string, string];
  gallery: [
    { src: string; alt: string; pos?: string },
    { src: string; alt: string; pos?: string },
    { src: string; alt: string; pos?: string },
  ];
  featuredProductName: string;
  featuredProductHighlights: [string, string, string];
  featuredProductSummary?: string;
}

export type BlogCategory =
  | 'all'
  | 'buying-guides'
  | 'events-venues'
  | 'digital-av'
  | 'accessibility'
  | 'design-branding';

export interface BlogPostItem {
  slug: string;
  title: string;
  excerpt: string;
  category: Exclude<BlogCategory, 'all'>;
  categoryLabel: string;
  date: string;
  readTime: string;
  author: string;
  image: string;
  imagePos?: string;
  featured?: boolean;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  relatedGuideSlug?: string;
  relatedProductHref?: string;
  relatedProductLabel?: string;
}

/* ============================================================================
 * 1. RESOURCES LANDING PAGE (/resources/) — PDF Page 14
 * ==========================================================================*/
export const RESOURCES_LANDING = {
  hero: {
    eyebrow: 'Resources',
    title: 'Podium Expert Guidance',
    image: '/assets/aistudio/Modern_Office_Meeting_with_PodiumPros_f215cecd.jpg',
    imagePosition: 'object-[50%_20%]',
    buttonLabel: 'Design Your Own Podium',
    buttonHref: '/configure/',
  },
  lead: 'Discover the resources you need to make confident decisions and create exceptional presentation experiences.',
  cards: [
    {
      id: 'buying-guides',
      title: 'Buying Guides',
      text: 'Explore expert advice, practical considerations and helpful comparisons to find the right podium for your space.',
      ctaLabel: 'Explore Buying Guides',
      href: '/buying-guides/',
      image: '/assets/aistudio/Lobby_Conversation_Beside_the_Interior_Podium_d6bc2c4f.jpg',
      imagePosition: 'object-[50%_20%]',
    },
    {
      id: 'photo-gallery',
      title: 'Photo Gallery',
      text: 'Discover our podiums in exceptional spaces, from international conventions to distinguished venues around the world.',
      ctaLabel: 'Explore Photo Gallery',
      href: '/photo-gallery/',
      image: '/assets/aistudio/photo-gallery-mockup_9f040712.jpg',
      imagePosition: 'object-center',
    },
    {
      id: 'video-gallery',
      title: 'Video Gallery',
      text: 'Get a closer look at our products, innovative features, manufacturing process and customer experiences.',
      ctaLabel: 'Watch Our Videos',
      href: '/video-library/',
      image: '/assets/aistudio/North_Albion_Collegiate_Podium_Presentation_decab475.jpg',
      imagePosition: 'object-[50%_20%]',
    },
    {
      id: 'case-studies',
      title: 'Case Studies',
      text: 'See how leading organizations bring their presentation spaces to life with tailored podium solutions.',
      ctaLabel: 'Explore Case Studies',
      href: '/case-studies/',
      image: '/assets/aistudio/Podium-Pros-CS2-Aluminum-lectern-Anaheim-California_dd5e889a.jpg',
      imagePosition: 'object-[50%_14%]',
    },
    {
      id: 'blog',
      title: 'Blog',
      text: 'Stay inspired with industry insights, product innovations, expert advice and the latest from Podium Pros.',
      ctaLabel: 'Explore Our Blog',
      href: '/blog/',
      image: '/assets/aistudio/Podium-Pros-March-Blog-2_bfb24c19.jpg',
      imagePosition: 'object-[50%_15%]',
    },
  ] as ResourceFeatureCard[],
  finderBanner: {
    title: 'Your perfect podium starts here',
    text: 'Find the right podium for your space, needs, and presentation style in just a few quick steps.',
    buttonLabel: 'Find Your Podium',
    buttonHref: '/find-your-podium/',
  },
  ctaBanner: {
    title: "Let's create something exceptional",
    text: 'Whatever your industry, our team is here to help you find the perfect balance of design, functionality and personalization.',
    image: '/assets/aistudio/podium-in-office-meeting-5_3ebdd13f.jpg',
    imagePosition: 'object-[60%_20%]',
    buttons: [
      { label: "Let's Talk About Your Project", href: '/contact-us/' },
      { label: 'Explore Collections', href: '/products/' },
    ],
  },
};

/* ============================================================================
 * 2. BUYING GUIDES (/buying-guides/) — PDF Page 15
 * ==========================================================================*/
export const FEATURED_BUYING_GUIDE: BuyingGuideItem = {
  slug: 'choosing-the-right-podium',
  title: 'Choosing the Right Podium',
  shortTitle: 'A Guide to Choosing the Right Podium',
  subtitle: 'A practical framework for comparing materials, AV readiness, portability, and custom branding.',
  category: 'Featured Buying Guide',
  readTime: '8 min read',
  pages: 6,
  coverImage: '/assets/aistudio/buying-guide-image-1_0dff540f.jpg',
  coverPageImage: '/assets/aistudio/Podium-Pros-Choosing-the-Right-Lectern-Final_Page_1_3dfaf154.jpg',
  pdfUrl: '/assets/aistudio/Podium-Pros-Choosing-the-Right-Lectern-Final_9a5ac939.pdf',
  previewPages: [
    '/assets/aistudio/Podium-Pros-Choosing-the-Right-Lectern-Final_Page_1_3dfaf154.jpg',
    '/assets/aistudio/Podium-Pros-Choosing-the-Right-Lectern-Final_Page_2_b5fe7e8b.jpg',
    '/assets/aistudio/Podium-Pros-Choosing-the-Right-Lectern-Final_Page_3_6c863efe.jpg',
    '/assets/aistudio/Podium-Pros-Choosing-the-Right-Lectern-Final_Page_4_8b91e9c1.jpg',
    '/assets/aistudio/Podium-Pros-Choosing-the-Right-Lectern-Final_Page_5_3a0cf44c.jpg',
    '/assets/aistudio/Podium-Pros-Choosing-the-Right-Lectern-Final_Page_6_0c5e3195.jpg',
  ],
  blogSlug: 'a-guide-to-choosing-the-right-lectern',
  summary:
    'Explore expert advice, practical considerations and helpful comparisons to find the right podium for your space.',
  highlights: [
    'Material comparison: Anodized Aluminum vs. Solid Hardwood vs. Optical Acrylic',
    'Essential AV pre-wiring checklist (XLR shock mounts, power, HDMI & reading lights)',
    'Portability, tilt-back wheels, and ATA road case planning for multi-room venues',
    'Interchangeable signage vs. integrated 4K digital displays for multi-event branding',
  ],
  sections: [
    {
      heading: '1. Match Material to Venue Architecture & Usage',
      body: 'Start by defining how often your lectern will move and what aesthetic your room demands. Anodized aluminum excels in multi-room convention centers and AV production fleets thanks to its lightweight strength. Solid hardwood brings architectural warmth to council chambers, sanctuaries, and boardrooms, while optical-grade acrylic keeps sightlines open in modern ballrooms and broadcast stages.',
      bullets: [
        'Aluminum: 38–65 lbs, effortless tilt-back mobility, ideal for daily room turnovers.',
        'Wood: Hand-finished Canadian oak, maple, or walnut stains for permanent prestige.',
        'Acrylic: Crystal-clear visual lightness that blends with any floral or stage lighting design.',
      ],
    },
    {
      heading: '2. Plan AV & Speaker Ergonomics Upfront',
      body: 'A stage-ready lectern arrives pre-wired so AV technicians never fight messy cables minutes before doors open. Confirm microphone quantity (single or dual gooseneck XLR), reading light requirements, power/USB convenience outlets, and laptop or tablet shelf clearance.',
    },
    {
      heading: '3. Future-Proof Branding & Accessibility',
      body: 'If multiple sponsors or clients share one stage, choose magnetic interchangeable panels, acrylic sign pockets, or an integrated digital display. For public institutions, universities, and hospitality venues, motorized height-adjustable accessible lecterns ensure every presenter speaks comfortably from 27″ to 40″.',
    },
  ],
};

export const BUYING_GUIDES: BuyingGuideItem[] = [
  {
    slug: 'lectern-sizing-measurement-guide',
    title: 'Lectern Sizing & Measurement Guide',
    shortTitle: 'Lectern Sizing & Measurement Guide',
    subtitle: 'What to measure before ordering so your lectern fits doorways, stages, and speaker ergonomics.',
    category: 'Dimensions & Fit',
    readTime: '6 min read',
    pages: 6,
    coverImage: '/assets/aistudio/Podium-Pros-Lectern-Sizing-Measurement-Guide-Final_Page_1_5be619fb.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Lectern-Sizing-Measurement-Guide-Final_c85ee05f.pdf',
    blogSlug: 'what-to-measure-before-buying-a-lectern',
    summary:
      'Key measurements for speaking height, reading surface width, stage proportion, elevator clearances, and storage footprint.',
    highlights: [
      'Standard speaking heights (42″–46″) vs. motorized 27″–40″ accessible travel range',
      'Doorway, freight elevator, and road-case rolling clearance benchmarks',
      'Reading surface sizing for dual binders, laptops, and dual gooseneck microphones',
    ],
    sections: [
      {
        heading: 'Speaker Comfort & Reading Surface Width',
        body: 'Standard single-presenter lecterns like the VH1 offer a streamlined 24″–27″ reading surface, while wide-format models like the H2W expand up to 34″–48″ for side-by-side presenters, dual binders, or control touchscreens.',
      },
      {
        heading: 'Transit, Storage & Stage Sightlines',
        body: 'Measure the narrowest doorway, corridor turn, and storage closet depth between your loading dock and ballroom. Most Podium Pros aluminum lecterns glide easily through standard 32″ doors on integrated tilt-back casters.',
      },
    ],
  },
  {
    slug: 'your-lectern-purchasing-checklist',
    title: 'Your Lectern Purchasing Checklist',
    shortTitle: 'Your Lectern Purchasing Checklist',
    subtitle: 'Everything procurement, facilities, and AV teams should gather before requesting a quote.',
    category: 'Procurement',
    readTime: '5 min read',
    pages: 6,
    coverImage: '/assets/aistudio/Podium-Pros-Lectern-Purchasing-Checklist-Enhanced_Page_1_69dc1548.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Lectern-Purchasing-Checklist-Enhanced_4badfb20.pdf',
    blogSlug: 'what-information-should-you-have-before-requesting-a-lectern-quote',
    summary:
      'Prepare your venue specs, branding vector files, AV wiring list, and delivery timeline for a fast, accurate quote and proof.',
    highlights: [
      'Artwork formats (AI, EPS, vector PDF) needed for dimensional and printed logos',
      'Delivery dock, liftgate, and white-glove timeline considerations',
      'Matching protective shrouds and ATA road cases at initial purchase',
    ],
    sections: [
      {
        heading: 'Five Inputs That Speed Up Your Custom Quote',
        body: 'Sharing your target event date, finish preference, logo vector file, microphone count, and shipping postal code lets our Barrie, Ontario engineering team prepare an exact quote and visual proof right away.',
      },
      {
        heading: 'Approval Before Production',
        body: 'Every custom-branded lectern receives a formal engineering proof before manufacturing starts—eliminating surprises on logo scale, colour matching, or cutout placement.',
      },
    ],
  },
  {
    slug: 'modern-lecterns-7-essential-features',
    title: 'Modern Lecterns: 7 Essential Features',
    shortTitle: 'Modern Lecterns: 7 Essential Features',
    subtitle: 'How to future-proof your presentation space with smart AV, clean cable paths, and modular parts.',
    category: 'Product Engineering',
    readTime: '7 min read',
    pages: 7,
    coverImage: '/assets/aistudio/Podium-Pros-Modern-Lecterns-7-Essential-Features_Page_1_cc69fa19.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Modern-Lecterns-7-Essential-Features_c41ad8c5.pdf',
    blogSlug: 'how-to-future-proof-your-presentation-space-7-features-every-modern-lectern-should-have',
    summary:
      'Discover the seven structural and AV features that separate decades-long commercial lecterns from disposable alternatives.',
    highlights: [
      'Concealed internal cable channels with dual shock-mounted XLR readiness',
      'Interchangeable front branding panels that extend lectern lifespan across rebrands',
      'Commercial tilt-back casters, soft-close shelves, and glare-free LED reading lights',
    ],
    sections: [
      {
        heading: 'Built for Clean Stages & Fast Turnovers',
        body: 'Modern hybrid events put cameras closer to the podium than ever. Concealed XLR, HDMI, and AC routing keeps stages broadcast-clean while saving AV crews setup minutes between sessions.',
      },
      {
        heading: 'Serviceable Modularity',
        body: 'Choosing a lectern with replaceable panels, standard hardware, and Canadian-stocked spare parts protects your investment for 10+ years of continuous service.',
      },
    ],
  },
  {
    slug: 'boardroom-lectern-buying-guide',
    title: 'Boardroom Lectern Buying Guide',
    shortTitle: 'Boardroom Lectern Buying Guide',
    subtitle: 'Balancing executive finishes, compact footprints, and quiet AV connectivity for corporate suites.',
    category: 'Corporate Spaces',
    readTime: '6 min read',
    pages: 6,
    coverImage: '/assets/aistudio/Podium-Pros-Boardroom-Lectern-Buying-Guide_Page_1_3465e719.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Boardroom-Lectern-Buying-Guide_7cb47f17.pdf',
    blogSlug: 'how-to-choose-a-lectern-for-a-boardroom-a-complete-buyers-guide',
    summary:
      'Select a refined boardroom podium that complements architectural millwork while supporting executive town halls and hybrid calls.',
    highlights: [
      'Matching corporate wood veneers, matte black aluminum, or custom Pantone panels',
      'Compact footprints that tuck cleanly against credenzas when not in use',
      'Discreet power, USB-C charging, and wireless mic integration for hybrid meetings',
    ],
    sections: [
      {
        heading: 'Matching Executive Millwork',
        body: 'Boardrooms rely on cohesive materials. Our 9 hand-applied wood stains and custom anodized aluminum finishes pair seamlessly with walnut conference tables and architectural glass.',
      },
      {
        heading: 'Camera-Ready Hybrid Ergonomics',
        body: 'Positioning a low-profile reading surface with concealed laptop power keeps speakers eye-level with room cameras and remote participants.',
      },
    ],
  },
  {
    slug: 'lectern-buying-guide-for-education',
    title: 'Lectern Buying Guide for Education',
    shortTitle: 'Lectern Buying Guide for Education',
    subtitle: 'Choosing durable, accessible lecterns for university lecture halls, auditoriums, and convocations.',
    category: 'Education',
    readTime: '7 min read',
    pages: 6,
    coverImage: '/assets/aistudio/Podium-Pros-Lectern-Buying-Guide-for-Education_Page_1_3288e1b4.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Lectern-Buying-Guide-for-Education_f1ec2b1b.pdf',
    blogSlug: 'choosing-the-right-lectern-for-colleges-universities',
    summary:
      'From daily classroom technology integration to formal convocation crests, learn how leading campuses standardize their lecterns.',
    highlights: [
      'ADA / AODA height-adjustable lecterns for inclusive classrooms and guest speakers',
      'Interchangeable faculty crests and alumni event branding panels',
      'Heavy-duty anodized frames built for multi-decade campus durability',
    ],
    sections: [
      {
        heading: 'One Fleet, Multiple Campus Roles',
        body: 'Colleges and universities balance everyday classroom instruction with marquee convocations and donor events. Standardizing on modular aluminum or classic collegiate wood ensures consistent AV hookups campus-wide.',
      },
      {
        heading: 'Accessibility Standards in Higher Ed',
        body: 'Motorized accessible lecterns with generous knee clearance and whisper-quiet lift columns ensure every professor, student speaker, and visiting lecturer can command the room effortlessly.',
      },
    ],
  },
  {
    slug: 'digital-lecterns-for-hotels-events',
    title: 'Digital Lecterns for Hotels & Events',
    shortTitle: 'Digital Lecterns for Hotels & Events',
    subtitle: 'How commercial front-facing screens turn every ballroom lectern into a revenue-ready brand asset.',
    category: 'Hospitality & Digital',
    readTime: '6 min read',
    pages: 6,
    coverImage: '/assets/aistudio/Podium-Pros-Digital-Lecterns-Hotels-Event-Venues-Revised_Page_1_05cf6cc4.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Digital-Lecterns-Hotels-Event-Venues-Revised_2b6d4d8b.pdf',
    blogSlug: 'why-hotels-and-conference-centres-are-upgrading-to-digital-display-lecterns',
    summary:
      'Explore brightness ratings, instant USB/HDMI content switching, and sponsor upsell potential for hospitality ballrooms.',
    highlights: [
      'Swap logos, wedding monograms, and sponsor loops in seconds—zero print lead time',
      'Commercial high-brightness anti-glare displays engineered for stage lighting & cameras',
      'Fast ROI for AV rental fleets and multi-event hotel properties',
    ],
    sections: [
      {
        heading: 'Eliminate Rush Signage Print Costs',
        body: 'Ballrooms frequently host a corporate breakfast, afternoon seminar, and evening gala in the same room. A digital display lectern switches branding instantaneously via USB, HDMI, or networked media player.',
      },
      {
        heading: 'Broadcast & Photography Clarity',
        body: 'Commercial matte-finish panels prevent moiré and harsh spotlight reflections so event photographers capture crisp sponsor graphics in every shot.',
      },
    ],
  },
  {
    slug: 'podiums-for-award-ceremonies',
    title: 'Podiums for Award Ceremonies',
    shortTitle: 'Choosing the Right Podium for Awards Ceremonies',
    subtitle: 'Designing red-carpet and gala stages with dual-presenter width, clear acrylic, or custom crests.',
    category: 'Galas & Awards',
    readTime: '6 min read',
    pages: 6,
    coverImage: '/assets/aistudio/Podium-Pros-Awards-Ceremonies-Buying-Guide-Logo-Updated_Page_1_f2db07b8.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Awards-Ceremonies-Buying-Guide-Logo-Updated_f321de24.pdf',
    blogSlug: 'how-to-choose-the-right-podium-for-awards-ceremonies-year-end-events',
    summary:
      'From TIFF galas to corporate recognition nights, choose a lectern that photographs impeccably under dramatic stage lighting.',
    highlights: [
      'Dual-microphone spacing for co-hosts and award presenters',
      'Crystal-clear acrylic vs. sculptural aluminum under spotlights and TV cameras',
      'Custom dimensional acrylic plaques and glare-free finishes for press photography',
    ],
    sections: [
      {
        heading: 'Camera-First Stage Presence',
        body: 'Award show podiums appear in hundreds of press photos and highlight reels. Crisp dimensional logos, balanced proportions, and concealed cables keep every frame clean and memorable.',
      },
      {
        heading: 'Co-Host Comfort & Dual Mics',
        body: 'When two presenters share the stage, wider reading tops and dual shock-mounted goosenecks ensure clear audio without presenters crowding each other.',
      },
    ],
  },
  {
    slug: 'accessible-podium-buying-guide',
    title: 'Accessible Podium Buying Guide',
    shortTitle: 'Accessible Lecterns: A Practical Buying Guide',
    subtitle: 'Clear knee-space geometry, motorized travel ranges, and inclusive stage planning essentials.',
    category: 'Accessibility',
    readTime: '7 min read',
    pages: 6,
    coverImage: '/assets/aistudio/Podium-Pros-Accessible-Lecterns-Buying-Guide_Page_1_0c6730b5.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Accessible-Lecterns-Buying-Guide_0164364d.pdf',
    blogSlug: 'what-makes-a-lectern-wheelchair-accessible-a-practical-guide-to-accessible-podiums',
    summary:
      'A practical breakdown of ADA/AODA clearances, cantilevered reading surfaces, and whisper-quiet Bluetooth motorized adjustment.',
    highlights: [
      'Full 27″ to 40″ motorized height range for seated and standing speakers',
      'Open lower knee clearance with unobstructed wheelchair approach',
      'Bluetooth handset & push-button height presets for seamless speaker transitions',
    ],
    sections: [
      {
        heading: 'What Truly Makes a Lectern Wheelchair Accessible?',
        body: 'True accessibility goes beyond lowering a top shelf. It requires open cantilevered knee clearance underneath the speaking surface, easy-to-reach controls, and smooth vertical travel that accommodates both wheelchair users and tall standing presenters.',
      },
      {
        heading: 'Dignified, Seamless Transitions On Stage',
        body: 'Whisper-quiet motorized actuators adjust smoothly in seconds via wired switch or Bluetooth control—so venue staff or presenters can set the ideal height without interrupting program flow.',
      },
    ],
  },
  {
    slug: 'digital-vs-traditional-podium',
    title: 'Digital vs Traditional Podium',
    shortTitle: 'Digital Podiums vs. Traditional Lecterns',
    subtitle: 'A side-by-side comparison of cost, flexibility, maintenance, and visual impact for your venue.',
    category: 'Comparisons',
    readTime: '6 min read',
    pages: 6,
    coverImage: '/assets/aistudio/Podium-Pros-Digital-vs-Traditional-Lecterns-Buying-Guide_Page_1_47412dbc.jpg',
    pdfUrl: '/assets/aistudio/Podium-Pros-Digital-vs-Traditional-Lecterns-Buying-Guide_5487e099.pdf',
    blogSlug: 'digital-podium-vs-traditional-lectern-which-is-right-for-your-organization',
    summary:
      'Compare static custom signage, magnetic interchangeable panels, and integrated HD screens to decide which fits your event cadence.',
    highlights: [
      'When single-brand venues benefit most from dimensional plaques or engraved wood',
      'When multi-client venues recoup digital screen investment in under a season',
      'Hybrid strategy: magnetic panels on aluminum frames for mid-budget flexibility',
    ],
    sections: [
      {
        heading: 'How Often Does Your Front Branding Change?',
        body: 'Organizations that display one permanent crest—such as city halls, churches, or corporate headquarters—often prefer dimensional acrylic logos or inlaid wood signage. Multi-tenant conference venues and AV rental houses see immediate operational savings with digital displays.',
      },
      {
        heading: 'Power & Setup Trade-Offs',
        body: 'Traditional lecterns require zero power for branding and weigh less for rapid outdoor or multi-floor moves. Digital lecterns require a single AC drop and unlock animated sponsor loops, agendas, and instant event personalization.',
      },
    ],
  },
];

/* ============================================================================
 * 3. PHOTO GALLERY (/photo-gallery/) — PDF Page 16
 * ==========================================================================*/
export const PHOTO_GALLERY_ITEMS: PhotoGalleryEntry[] = [
  // Row 1–2 showcase (high-impact mix across all categories)
  {
    id: 'pg-01',
    src: '/images/industries/conference-convention-centers/gallery-1.webp',
    alt: 'Kate Winslet and Idris Elba at TIFF VH1 Standard Aluminum Lectern',
    category: 'aluminum',
    venue: 'Toronto International Film Festival',
  },
  {
    id: 'pg-02',
    src: '/images/industries/hotels/gallery-1.webp',
    alt: 'The Ritz-Carlton Toronto Column Flare Acrylic Lectern',
    category: 'acrylic',
    venue: 'The Ritz-Carlton, Toronto',
  },
  {
    id: 'pg-03',
    src: '/images/industries/audio-visual/gallery-1.webp',
    alt: 'CS2 Digital Display Lectern on stage with live branding',
    category: 'digital',
    venue: 'AV Production Stage',
  },
  {
    id: 'pg-04',
    src: '/images/industries/schools/gallery-2.webp',
    alt: 'Custom Collegiate Wood Lectern at university ceremony',
    category: 'wood',
    venue: 'University Commencement',
  },
  {
    id: 'pg-05',
    src: '/images/collections/accessible/feature-2.webp',
    alt: 'Presenter using motorized wheelchair-accessible aluminum lectern',
    category: 'accessible',
    venue: 'Inclusive Conference Stage',
  },
  {
    id: 'pg-06',
    src: '/images/signage/gallery-1.webp',
    alt: 'Custom dimensional acrylic branding on aluminum podium',
    category: 'aluminum',
    venue: 'Corporate Summit',
  },
  {
    id: 'pg-07',
    src: '/images/industries/hotels/gallery-4.webp',
    alt: 'Park Hyatt grand opening clear acrylic lectern',
    category: 'acrylic',
    venue: 'Park Hyatt Toronto',
  },
  // Batch 2 (7 photos)
  {
    id: 'pg-08',
    src: '/images/industries/municipalities-government/gallery-5.webp',
    alt: 'Justice Institute of BC Motorized Accessible Lectern',
    category: 'accessible',
    venue: 'Justice Institute of BC',
  },
  {
    id: 'pg-09',
    src: '/images/industries/audio-visual/gallery-4.webp',
    alt: 'CS2 Digital Display Lectern with custom event motion graphics',
    category: 'digital',
    venue: 'Live Conference Broadcast',
  },
  {
    id: 'pg-10',
    src: '/images/industries/banquet-halls-event-centers/gallery-5.webp',
    alt: 'Handcrafted solid wood lectern at Dexter Southfield',
    category: 'wood',
    venue: 'Dexter Southfield',
  },
  {
    id: 'pg-11',
    src: '/images/industries/audio-visual/gallery-3.webp',
    alt: 'VH1 Aluminum Lectern on brightly lit conference stage',
    category: 'aluminum',
    venue: 'International Convention',
  },
  {
    id: 'pg-12',
    src: '/images/collections/accessories/split-protect-your-investment.webp',
    alt: 'ATA flight road cases and protective shrouds for lecterns',
    category: 'accessories',
    venue: 'Touring AV Protection',
  },
  {
    id: 'pg-13',
    src: '/images/industries/hotels/gallery-6.webp',
    alt: 'Evening Gala Acrylic Lectern at Toronto Waterfront announcement',
    category: 'acrylic',
    venue: 'Toronto Waterfront Event',
  },
  {
    id: 'pg-14',
    src: '/images/industries/sports-teams/gallery-1.webp',
    alt: 'Custom branded aluminum lectern at professional sports press conference',
    category: 'aluminum',
    venue: 'Professional Sports Media Room',
  },
  // Batch 3 (7 photos)
  {
    id: 'pg-15',
    src: '/images/collections/wood/feature-1.webp',
    alt: 'Solid Canadian hardwood executive lectern with custom seal',
    category: 'wood',
    venue: 'Executive Auditorium',
  },
  {
    id: 'pg-16',
    src: '/images/collections/digital/feature-1.webp',
    alt: 'Digital podium displaying full-screen sponsor graphics',
    category: 'digital',
    venue: 'Hotel Grand Ballroom',
  },
  {
    id: 'pg-17',
    src: '/images/industries/landing/case-1.webp',
    alt: 'Holland Bloorview Accessible Lectern empowering young speakers',
    category: 'accessible',
    venue: 'Holland Bloorview Kids Rehabilitation Hospital',
  },
  {
    id: 'pg-18',
    src: '/images/industries/banquet-halls-event-centers/gallery-2.webp',
    alt: 'Bishop Strachan School clear acrylic podium in sunlit atrium',
    category: 'acrylic',
    venue: 'The Bishop Strachan School',
  },
  {
    id: 'pg-19',
    src: '/images/signage/vinyl-acrylic-sign-holder.webp',
    alt: 'Anti-glare interchangeable acrylic sign pocket on aluminum lectern',
    category: 'accessories',
    venue: 'Interchangeable Signage Accessory',
  },
  {
    id: 'pg-20',
    src: '/images/industries/audio-visual/gallery-6.webp',
    alt: 'VH1 Aluminum Lectern at US-Canada diplomatic press conference',
    category: 'aluminum',
    venue: 'Government Press Briefing',
  },
  {
    id: 'pg-21',
    src: '/images/collections/wood/feature-3.webp',
    alt: 'Hand-stained hardwood podium with microphone and reading light',
    category: 'wood',
    venue: 'Council Chamber',
  },
  // Batch 4 (7 photos)
  {
    id: 'pg-22',
    src: '/images/collections/digital/feature-2.webp',
    alt: 'H2W Digital Display Lectern for convention keynotes',
    category: 'digital',
    venue: 'Convention Keynote Stage',
  },
  {
    id: 'pg-23',
    src: '/images/collections/accessible/feature-1.webp',
    alt: 'Motorized height-adjustable lectern configured for seated speaker',
    category: 'accessible',
    venue: 'Civic Auditorium',
  },
  {
    id: 'pg-24',
    src: '/images/industries/hotels/gallery-2.webp',
    alt: 'Four Seasons Hotel Toronto wedding acrylic lectern',
    category: 'acrylic',
    venue: 'Four Seasons Hotel Toronto',
  },
  {
    id: 'pg-25',
    src: '/images/signage/vinyl-magnetic-sign-system.webp',
    alt: 'Magnetic interchangeable front sign kit for rapid event branding',
    category: 'accessories',
    venue: 'Magnetic Signage System',
  },
  {
    id: 'pg-26',
    src: '/images/industries/conference-convention-centers/gallery-7.webp',
    alt: 'Palm Beaches Convention Center aluminum lectern installation',
    category: 'aluminum',
    venue: 'Palm Beaches Convention Center',
  },
  {
    id: 'pg-27',
    src: '/images/industries/schools/gallery-1.webp',
    alt: 'Classic wood lectern in university commencement hall',
    category: 'wood',
    venue: 'Higher Education Hall',
  },
  {
    id: 'pg-28',
    src: '/images/collections/accessible/feature-4.webp',
    alt: 'Accessible aluminum lectern with integrated microphone and controls',
    category: 'accessible',
    venue: 'Healthcare Education Center',
  },
  // Extra depth for accessories, digital, acrylic, wood so every filtered tab has >= 5-7 photos
  {
    id: 'pg-29',
    src: '/images/collections/digital/feature-4.webp',
    alt: 'Digital lectern showing custom event welcome screen',
    category: 'digital',
    venue: 'Corporate Leadership Forum',
  },
  {
    id: 'pg-30',
    src: '/images/collections/acrylic/feature-1.webp',
    alt: 'Column Acrylic Lectern on broadcast television stage',
    category: 'acrylic',
    venue: 'Broadcast Studio',
  },
  {
    id: 'pg-31',
    src: '/images/collections/wood/feature-2.webp',
    alt: 'Rich walnut-stained executive lectern in boardroom',
    category: 'wood',
    venue: 'Corporate Boardroom',
  },
  {
    id: 'pg-32',
    src: '/images/collections/accessories/spotlight-1.webp',
    alt: 'Gooseneck condenser microphone and LED reading light setup',
    category: 'accessories',
    venue: 'Stage AV Kit',
  },
  {
    id: 'pg-33',
    src: '/images/collections/accessories/spotlight-2.webp',
    alt: 'Custom-fitted padded podium shroud for safe back-of-house storage',
    category: 'accessories',
    venue: 'Protective Shroud',
  },
  {
    id: 'pg-34',
    src: '/images/collections/accessories/spotlight-3.webp',
    alt: 'Dual gooseneck microphone shock mount and cable routing detail',
    category: 'accessories',
    venue: 'Integrated AV Accessories',
  },
  {
    id: 'pg-35',
    src: '/images/collections/accessories/spotlight-4.webp',
    alt: 'Rolling lectern transit protection and folding shelf accessories',
    category: 'accessories',
    venue: 'Event Operations',
  },
];

/* ============================================================================
 * 4. VIDEO LIBRARY (/video-library/ & /video-gallery/) — PDF Page 17
 * ==========================================================================*/
export const VIDEO_LIBRARY_ITEMS: VideoLibraryItem[] = [
  {
    id: 'vid-holland-bloorview',
    title: 'Holland Bloorview: Promoting Inclusivity with an Accessible Lectern',
    description:
      'See how Podium Pros partnered with Holland Bloorview Kids Rehabilitation Hospital to empower speakers of every height and mobility level.',
    category: 'our-customers',
    categoryLabel: 'Our Customers',
    duration: '2:18',
    thumbnail: '/images/industries/landing/case-1.webp',
    thumbnailPos: 'object-center',
    videoType: 'youtube',
    videoSrc: 'https://www.youtube.com/embed/eUMsq09wKyw?autoplay=1&rel=0',
    relatedHref: '/case-studies/holland-bloorview-kids-rehabilitation-hospital/',
    relatedLabel: 'Read the Case Study',
  },
  {
    id: 'vid-made-in-canada',
    title: 'Inside Our Barrie, Ontario Manufacturing Facility',
    description:
      'Go behind the scenes with our craftsmen and engineers to see how aluminum extrusions, Canadian hardwoods, and custom branding come together.',
    category: 'behind-the-scenes',
    categoryLabel: 'Behind the Scenes',
    duration: '1:45',
    thumbnail: '/images/home/about-banner-poster.webp',
    thumbnailPos: 'object-center',
    videoType: 'mp4',
    videoSrc: '/images/home/about-banner.mp4',
    relatedHref: '/made-in-canada/',
    relatedLabel: 'Explore Made in Canada',
  },
  {
    id: 'vid-ready-for-stage',
    title: 'Ready To Take The Stage: Podium Pros Showcase',
    description:
      'Discover how hotels, convention centers, universities, and AV teams use Podium Pros lecterns across marquee live events worldwide.',
    category: 'product-videos',
    categoryLabel: 'Product Videos',
    duration: '1:24',
    thumbnail: '/images/home/hero/slide-1-poster.webp',
    thumbnailPos: 'object-center',
    videoType: 'mp4',
    videoSrc: '/images/home/hero/slide-1.mp4',
    relatedHref: '/products/',
    relatedLabel: 'Explore All Collections',
  },
  {
    id: 'vid-digital-display',
    title: 'CS2 & H2W Digital Display Lecterns in Action',
    description:
      'Walk through front-facing commercial HD displays, instant USB/HDMI brand switching, and glare-free stage photography performance.',
    category: 'product-videos',
    categoryLabel: 'Product Videos',
    duration: '2:05',
    thumbnail: '/images/collections/digital/feature-1.webp',
    thumbnailPos: 'object-[50%_20%]',
    videoType: 'mp4',
    videoSrc: '/images/home/hero/slide-1.mp4',
    relatedHref: '/digital/',
    relatedLabel: 'Explore Digital Collection',
  },
  {
    id: 'vid-motorized-height',
    title: 'Motorized Height Adjustment: 27″ to 40″ Smooth Travel',
    description:
      'A closer look at our whisper-quiet motorized lift columns, Bluetooth controller, and cantilevered wheelchair clearance.',
    category: 'product-videos',
    categoryLabel: 'Product Videos',
    duration: '1:52',
    thumbnail: '/images/collections/accessible/feature-2.webp',
    thumbnailPos: 'object-[50%_20%]',
    videoType: 'youtube',
    videoSrc: 'https://www.youtube.com/embed/eUMsq09wKyw?autoplay=1&rel=0',
    relatedHref: '/accessible/',
    relatedLabel: 'Explore Accessible Collection',
  },
  {
    id: 'vid-interchangeable-signage',
    title: 'How to Swap Magnetic & Acrylic Front Signage in Seconds',
    description:
      'Step-by-step demonstration of our tool-free magnetic sign panels and anti-glare acrylic pockets for multi-client venues.',
    category: 'assembly-how-to',
    categoryLabel: 'Assembly & How-To Videos',
    duration: '1:30',
    thumbnail: '/images/signage/vinyl-magnetic-sign-system.webp',
    thumbnailPos: 'object-center',
    videoType: 'mp4',
    videoSrc: '/images/home/about-banner.mp4',
    relatedHref: '/signage/',
    relatedLabel: 'Explore Signage & Branding',
  },
  {
    id: 'vid-av-prewiring',
    title: 'Connecting XLR Microphones, LED Lights & Power Drops',
    description:
      'See how Podium Pros pre-wires every lectern internally so AV technicians plug in once at the base and go live immediately.',
    category: 'assembly-how-to',
    categoryLabel: 'Assembly & How-To Videos',
    duration: '2:12',
    thumbnail: '/images/industries/audio-visual/gallery-1.webp',
    thumbnailPos: 'object-center',
    videoType: 'mp4',
    videoSrc: '/images/home/about-banner.mp4',
    relatedHref: '/accessories/',
    relatedLabel: 'Browse AV Accessories',
  },
  {
    id: 'vid-craftsmanship-wood',
    title: 'Hand-Finishing Solid Hardwood & Veneer Lecterns',
    description:
      'Inside our woodworking department: matching custom architectural stains, mitred trim, and hand-rubbed protective topcoats.',
    category: 'behind-the-scenes',
    categoryLabel: 'Behind the Scenes',
    duration: '2:34',
    thumbnail: '/images/collections/wood/feature-1.webp',
    thumbnailPos: 'object-[50%_20%]',
    videoType: 'mp4',
    videoSrc: '/images/home/about-banner.mp4',
    relatedHref: '/wood/',
    relatedLabel: 'Explore Wood Collection',
  },
  {
    id: 'vid-road-case-unboxing',
    title: 'Stage-Ready Delivery, Tilt-Back Casters & Road Case Loading',
    description:
      'Learn best practices for rolling, protecting, and loading aluminum and acrylic lecterns into custom felt-lined ATA road cases.',
    category: 'assembly-how-to',
    categoryLabel: 'Assembly & How-To Videos',
    duration: '1:40',
    thumbnail: '/images/collections/accessories/split-protect-your-investment.webp',
    thumbnailPos: 'object-center',
    videoType: 'mp4',
    videoSrc: '/images/home/hero/slide-1.mp4',
    relatedHref: '/accessories/',
    relatedLabel: 'Explore Road Cases & Shrouds',
  },
];

/* ============================================================================
 * 5. CASE STUDIES (/case-studies/ & /case-studies/:slug/) — PDF Pages 18 & 19
 * ==========================================================================*/
export const CASE_STUDIES: CaseStudyItem[] = [
  {
    slug: 'toronto-international-film-festival',
    organization: 'Toronto International Film Festival',
    category: 'Entertainment & Media',
    title: 'Sustaining World-Class Events with Durable Canadian Design',
    heroTitle: 'Toronto International Film Festival (TIFF)',
    lead: 'Sustaining world-class events with durable Canadian design.',
    intro:
      'For more than a decade, Podium Pros has proudly supported the Toronto International Film Festival (TIFF) with VH1 Standard podiums designed to meet the demands of high profile, media-driven events. These podiums have been used across numerous TIFF events, press conferences, and public appearances, demonstrating long-term performance, adaptability, and durability of our most popular product.',
    cardImage: '/assets/aistudio/image_6b9313f7.jpg',
    cardImagePos: 'object-[50%_14%]',
    heroImage: '/assets/aistudio/AV-TIFF-KateWinsletIdrisElbaTIFF20172_aa1272f0.jpg',
    heroImagePos: 'object-[50%_20%]',
    logo: '/assets/aistudio/Toronto_International_Film_Festival_logo.svg_4667eb11.png',
    challenge:
      'TIFF needed to accommodate changing event branding and AV requirements while protecting its existing investment and supporting its sustainability goals.',
    solutionIntro:
      'Podium Pros originally designed and manufactured the VH1 podiums in Canada with longevity and flexibility in mind. Key features include:',
    solutionFeatures: [
      {
        title: 'Modular Design',
        text: 'Interchangeable branding panels for different sponsors and events.',
      },
      {
        title: 'Integrated Technology',
        text: 'Built-in features supporting professional AV production.',
      },
      {
        title: 'Durable Construction',
        text: 'Designed for frequent use in demanding environments.',
      },
    ],
    results: [
      'Extended lifespan of existing podiums',
      'Reduced costs compared to purchasing new units',
      'Maintained consistency in event presentation and AV performance',
      "Supported TIFF's commitment to sustainability by minimizing waste",
    ],
    impact:
      "This project highlights both the durability of Podium Pros products and TIFF's dedication to sustainable event practices. By choosing repair over replacement, TIFF reinforced its environmental values while continuing to deliver world-class event experiences.",
    takeaways: [
      'Thoughtful design enables long-term flexibility and reuse',
      'Repair and refurbishment can be a powerful sustainability strategy',
      'High-quality Canadian manufacturing delivers lasting value',
    ],
    gallery: [
      {
        src: '/assets/aistudio/image-2_4b4253d2.jpg',
        alt: 'TIFF presenters on stage behind orange-branded VH1 lectern',
        pos: 'object-[50%_18%]',
      },
      {
        src: '/assets/aistudio/image-1_db685b34.jpg',
        alt: 'TIFF 50th anniversary keynote speaker at custom VH1 lectern',
        pos: 'object-[50%_15%]',
      },
      {
        src: '/assets/aistudio/image_6b9313f7.jpg',
        alt: 'Kate Winslet and Idris Elba at TIFF VH1 Standard Lectern',
        pos: 'object-[50%_12%]',
      },
    ],
    featuredProductName: 'VH1 Standard Lectern',
    featuredProductHighlights: ['Lightweight & Durable', 'Modern Design', 'Easy to Move'],
    featuredProductSummary:
      'The VH1 Standard Lectern combines sleek, modern design with lightweight durability, making it an ideal choice for single presenters in any professional setting.',
  },
  {
    slug: 'soundbox',
    organization: 'Soundbox',
    category: 'Audio-Visual (AV)',
    title: 'Transforming Events with Digital Display Technology',
    heroTitle: 'Soundbox Productions',
    lead: 'Transforming live events with dynamic digital display technology.',
    intro:
      'As a full-service live event production company, Soundbox needed a flagship lectern capable of adapting instantaneously from corporate keynotes to sponsor-heavy gala stages without printed signage delays.',
    cardImage: '/assets/aistudio/Digital_Lecterns_for_Hotels___Event_Venues_e2f0fae8.jpg',
    cardImagePos: 'object-center scale-[1.06]',
    heroImage: '/assets/aistudio/Digital_Lecterns_for_Hotels___Event_Venues_e2f0fae8.jpg',
    heroImagePos: 'object-[50%_28%] scale-[1.06]',
    logo: '/assets/aistudio/SB-Revised-Logo-White_40698ea9.png',
    logoDarkSurface: true,
    challenge:
      'Frequent last-minute sponsor logo updates and multi-client show schedules made single-use printed foam boards costly, wasteful, and slow to turn around between sessions.',
    solutionIntro:
      'Podium Pros outfitted Soundbox with integrated CS2 Digital Display Lecterns engineered specifically for live AV production workflows:',
    solutionFeatures: [
      {
        title: 'Commercial HD Front Screen',
        text: 'Crisp, glare-controlled display switches sponsor loops and speaker cards in seconds.',
      },
      {
        title: 'Clean Broadcast Cabling',
        text: 'Concealed HDMI, AC, and dual XLR routing keeps camera shots spotless.',
      },
      {
        title: 'Tour-Ready Mobility',
        text: 'Lightweight anodized aluminum chassis paired with custom ATA road cases.',
      },
    ],
    results: [
      'Eliminated rush signage printing costs across multi-day corporate shows',
      'Unlocked a high-margin digital branding rental upsell for clients',
      'Cut stage changeover time between keynote sessions to under 60 seconds',
      'Delivered glare-free visual consistency on broadcast and IMAG cameras',
    ],
    impact:
      'By standardizing on digital display lecterns, Soundbox elevated stage production value for clients while streamlining back-of-house logistics across their touring inventory.',
    takeaways: [
      'Digital screens turn the lectern into an active revenue-generating rental asset',
      'Integrated AV wiring reduces setup friction for touring technical directors',
      'Commercial matte panels maintain camera clarity under concert and stage lighting',
    ],
    gallery: [
      {
        src: '/assets/aistudio/Digital_Lecterns_for_Hotels___Event_Venues_e2f0fae8.jpg',
        alt: 'Soundbox live stage production with digital lectern',
        pos: 'object-center scale-[1.06]',
      },
      {
        src: '/images/industries/audio-visual/gallery-1.webp',
        alt: 'CS2 Digital Display Lectern operating on stage',
      },
      {
        src: '/images/collections/digital/feature-1.webp',
        alt: 'High-brightness front display showing sponsor graphics',
      },
    ],
    featuredProductName: 'CS2 Digital Display Lectern',
    featuredProductHighlights: ['Instant Digital Branding', 'Broadcast-Ready AV', 'Touring Durability'],
  },
  {
    slug: 'st-jude-childrens-research-hospital',
    organization: "St. Jude Children's Research Hospital",
    category: 'Hospitals',
    title: "Powering Presentations for St. Jude Children's Research Hospital",
    heroTitle: "St. Jude Children's Research Hospital",
    lead: "Powering mission-critical presentations for St. Jude Children's Research Hospital.",
    intro:
      "St. Jude Children's Research Hospital hosts international medical symposiums, donor galas, and leadership briefings where clear communication and dignified brand presence are paramount.",
    cardImage: '/assets/aistudio/image-33_bb14d2ed.jpg',
    cardImagePos: 'object-[50%_15%] scale-[1.06]',
    heroImage: '/assets/aistudio/image-33_bb14d2ed.jpg',
    heroImagePos: 'object-[50%_18%] scale-[1.06]',
    logo: '/images/home/trusted/st-jude-childrens-research-hospital-logo.webp',
    challenge:
      'The hospital required refined, dependable lecterns that showcased the iconic St. Jude emblem cleanly on camera while rolling smoothly between auditoriums and fundraising venues.',
    solutionIntro:
      'Podium Pros delivered custom-branded VH1 Deluxe aluminum lecterns pre-configured for effortless multi-room presentation reliability:',
    solutionFeatures: [
      {
        title: 'Precision Crest Reproduction',
        text: 'Custom front signage matched exact institutional brand standards with glare-free legibility.',
      },
      {
        title: 'Pre-Wired Audio Readiness',
        text: 'Integrated shock-mounted gooseneck microphones and concealed internal cable routing.',
      },
      {
        title: 'Effortless Multi-Room Mobility',
        text: 'Balanced anodized frame with tilt-back casters moves easily between symposium spaces.',
      },
    ],
    results: [
      'Consistent, recognizable branding across medical conferences and donor events',
      'Zero AV setup delays thanks to factory-installed microphone wiring',
      'Long-term structural durability under frequent institutional scheduling',
      'Positive feedback from visiting physicians, researchers, and event organizers',
    ],
    impact:
      "Every medical breakthrough and fundraising milestone shared from the St. Jude stage is supported by a polished, dependable presentation platform built to serve for years.",
    takeaways: [
      'Precision logo craftsmanship reinforces institutional trust on stage and on camera',
      'Pre-wired microphone setups empower small campus AV teams to run flawless events',
      'Lightweight aluminum construction simplifies daily room-to-room transitions',
    ],
    gallery: [
      {
        src: '/assets/aistudio/image-33_bb14d2ed.jpg',
        alt: "Speaker presenting at St. Jude Children's Research Hospital branded lectern",
        pos: 'object-[50%_15%] scale-[1.06]',
      },
      {
        src: '/images/industries/healthcare-emergency-services/gallery-1.webp',
        alt: 'Healthcare conference auditorium lectern setup',
      },
      {
        src: '/images/collections/aluminum/feature-3.webp',
        alt: 'Custom institutional branding detail on anodized aluminum panel',
      },
    ],
    featuredProductName: 'VH1 Deluxe Lectern',
    featuredProductHighlights: ['Custom Crest Signage', 'Pre-Wired AV Ready', 'Effortless Mobility'],
  },
  {
    slug: 'q-productions',
    organization: 'Q Productions',
    category: 'Audio-Visual (AV)',
    title: 'Transforming Events with Branded Lecterns',
    heroTitle: 'Q Productions',
    lead: 'Transforming corporate and gala events with custom-branded lecterns.',
    intro:
      'Q Productions delivers high-impact audio-visual staging for corporate conferences and live galas across Canada. They partnered with Podium Pros to standardize their lectern fleet for fast, clean brand customization.',
    cardImage: '/assets/aistudio/Podium_Pros_Column_Flare_Acrylic_Lectern_on_stage_virtual_meeting_06871e67.jpg',
    cardImagePos: 'object-[30%_20%] scale-[1.06]',
    heroImage: '/assets/aistudio/Podium_Pros_Column_Flare_Acrylic_Lectern_on_stage_virtual_meeting_06871e67.jpg',
    heroImagePos: 'object-[30%_20%] scale-[1.06]',
    logo: '/assets/aistudio/Q-Productions-Logo-1_5a939139.png',
    logoDarkSurface: true,
    challenge:
      'Clients expected sleek, bespoke stage furniture with flawless logo alignment—yet tight load-in windows left zero time for complex on-site assembly or tape-mounted signage.',
    solutionIntro:
      'Podium Pros supplied a coordinated fleet of aluminum and digital-ready lecterns built for rapid AV deployment:',
    solutionFeatures: [
      {
        title: 'Tool-Free Branding Swaps',
        text: 'Magnetic panels and digital front screens refresh event identities in moments.',
      },
      {
        title: 'Stage-Ready Architecture',
        text: 'Dual microphone mounts, LED reading lights, and internal cable channels built in.',
      },
      {
        title: 'Protective Transit Gear',
        text: 'Custom-fitted padded shrouds and ATA flight cases protect finishes between gigs.',
      },
    ],
    results: [
      'Faster crew load-in and strike across busy conference calendars',
      'Crisper stage visuals that impressed agency producers and executive speakers',
      'Eliminated surface scuffing during transport with tailored protective cases',
      'Standardized cable terminations across the entire rental fleet',
    ],
    impact:
      'Q Productions now treats the podium as a signature focal point of their staging packages—combining Canadian durability with rapid creative flexibility.',
    takeaways: [
      'Standardizing on one modular lectern family simplifies AV crew training',
      'Tool-free signage systems eliminate unsightly adhesives and crooked logos',
      'Dedicated road cases preserve showroom finish over hundreds of load-ins',
    ],
    gallery: [
      {
        src: '/assets/aistudio/Podium_Pros_Column_Flare_Acrylic_Lectern_on_stage_virtual_meeting_06871e67.jpg',
        alt: 'Q Productions live production stage with Column Flare Acrylic Lectern',
        pos: 'object-[30%_20%] scale-[1.06]',
      },
      {
        src: '/images/industries/audio-visual/gallery-3.webp',
        alt: 'Aluminum lectern ready for keynote presentation',
      },
      {
        src: '/images/industries/audio-visual/gallery-7.webp',
        alt: 'Acrylic lectern in hybrid broadcast studio',
      },
    ],
    featuredProductName: 'CS2 Digital Display Lectern',
    featuredProductHighlights: ['Fast Client Rebranding', 'Integrated XLR & Power', 'Road-Case Ready'],
  },
  {
    slug: 'encore',
    organization: 'Encore',
    category: 'Audio-Visual (AV)',
    title: 'Creating a Stage for AV Success',
    heroTitle: 'Encore Global Event Production',
    lead: 'Creating a versatile stage foundation for high-volume AV event success.',
    intro:
      'Supporting thousands of hotel ballroom conferences, trade shows, and executive summits, Encore required durable, dual-ready lecterns that pair seamlessly with professional production rigs.',
    cardImage: '/assets/aistudio/image-3_432001d9.jpg',
    cardImagePos: 'object-center scale-[1.06]',
    heroImage: '/assets/aistudio/image-3_432001d9.jpg',
    heroImagePos: 'object-center scale-[1.06]',
    logo: '/assets/aistudio/encore-logo_9c5c78c3.png',
    logoDarkSurface: false,
    challenge:
      'In-house hotel AV teams manage simultaneous rooms and frequent speaker changeovers, needing rugged lecterns that look upscale in five-star ballrooms while standing up to constant daily movement.',
    solutionIntro:
      'Podium Pros engineered wide-profile H2W and VH-series aluminum lecterns tailored to Encore property standards:',
    solutionFeatures: [
      {
        title: 'Expanded Reading Deck',
        text: 'Accommodates confidence monitors, cue lights, scripts, and dual microphones.',
      },
      {
        title: 'Quick-Swap Front Inserts',
        text: 'Clear anti-glare sign pockets let hotel teams swap corporate logos between breakout sessions.',
      },
      {
        title: 'Commercial Longevity',
        text: 'Heavy-gauge anodized aluminum resists dents, scratches, and edge wear.',
      },
    ],
    results: [
      'Reduced maintenance and replacement frequency across high-turnover ballrooms',
      'Uniform, refined visual aesthetic that complements luxury hotel interiors',
      'Streamlined technician setup with concealed internal cable raceways',
      'Dependable Canadian parts and support network for multi-property rollouts',
    ],
    impact:
      'Encore teams deliver faster turnovers and a higher caliber of stage presentation across partner hotels—backed by hardware engineered specifically for AV professionals.',
    takeaways: [
      'Wide reading tops keep cue lights, tablets, and notes neatly organized',
      'Anodized aluminum outlasts laminate furniture in heavy hospitality use',
      'Anti-glare sign pockets simplify back-to-back corporate client branding',
    ],
    gallery: [
      {
        src: '/assets/aistudio/image-3_432001d9.jpg',
        alt: 'Encore large-scale conference hall stage with Podium Pros lectern',
        pos: 'object-center scale-[1.06]',
      },
      {
        src: '/images/industries/audio-visual/gallery-5.webp',
        alt: 'Stage-ready aluminum lectern under production lighting',
      },
      {
        src: '/images/industries/audio-visual/gallery-2.webp',
        alt: 'Clean AV cable management and microphone integration',
      },
    ],
    featuredProductName: 'H2W Deluxe Lectern',
    featuredProductHighlights: ['Generous AV Workspace', 'Anti-Glare Sign Pocket', 'Ballroom Durability'],
  },
  {
    slug: 'stagevision',
    organization: 'Stagevision',
    category: 'Audio-Visual (AV)',
    title: 'Partnering for Event Excellence',
    heroTitle: 'Stagevision',
    lead: 'Partnering for seamless, camera-ready event excellence across North America.',
    intro:
      'Stagevision produces corporate conferences, award nights, and live broadcasts where lighting, scenic design, and speaker comfort must work in complete harmony.',
    cardImage: '/assets/aistudio/image-4_5ea891aa.jpg',
    cardImagePos: 'object-center scale-[1.06]',
    heroImage: '/assets/aistudio/image-4_5ea891aa.jpg',
    heroImagePos: 'object-[50%_25%] scale-[1.06]',
    challenge:
      'Scenic designers wanted sleek podium silhouettes that reacted cleanly to theatrical uplighting without distracting glare, bulky bases, or exposed cables.',
    solutionIntro:
      'Working closely with Stagevision production leads, Podium Pros delivered custom-finished aluminum and acrylic podiums tuned for dramatic stage environments:',
    solutionFeatures: [
      {
        title: 'Scenic-Friendly Finishes',
        text: 'Satin anodized metals and crisp white/black panels complement theatrical lighting cues.',
      },
      {
        title: 'Discreet Base & Cable Path',
        text: 'Low-profile weighted bases stay rock-solid while hiding power and audio feeds.',
      },
      {
        title: 'Rapid Branding Adaptability',
        text: 'Supports dimensional logos, backlit accents, and interchangeable front panels.',
      },
    ],
    results: [
      'Elevated stage aesthetics across corporate keynotes and gala productions',
      'Zero visible microphone or lighting cabling in close-up IMAG shots',
      'High speaker satisfaction with ergonomic reading angle and LED lighting',
      'Long-term partnership for custom project fabrication on tight timelines',
    ],
    impact:
      'Stagevision continues to rely on Podium Pros as a collaborative Canadian manufacturing partner whenever shows demand refined design and rock-solid AV engineering.',
    takeaways: [
      'Satin finishes photograph cleanly under intense theatrical uplighting',
      'Collaborative engineering speeds custom scenic builds without compromising lead time',
      'Ergonomic lighting and mic angles directly improve presenter confidence',
    ],
    gallery: [
      {
        src: '/assets/aistudio/image-4_5ea891aa.jpg',
        alt: 'Stagevision illuminated stage presentation with Podium Pros lectern',
        pos: 'object-center scale-[1.06]',
      },
      {
        src: '/images/industries/audio-visual/gallery-3.webp',
        alt: 'Keynote stage lectern with concealed microphone wiring',
      },
      {
        src: '/images/signage/brand-showcase.webp',
        alt: 'Custom dimensional stage branding options',
      },
    ],
    featuredProductName: 'VH1 Standard Lectern',
    featuredProductHighlights: ['Camera-Clean Silhouette', 'Concealed Cabling', 'Scenic Versatility'],
  },
  {
    slug: 'bb-blanc',
    organization: 'bb Blanc',
    category: 'Audio-Visual (AV)',
    title: 'How Podium Pros Helps bb Blanc Create Event Magic',
    heroTitle: 'bb Blanc',
    lead: 'How Podium Pros helps bb Blanc create unforgettable event magic.',
    intro:
      'Known across the Greater Toronto Area for high-touch event production and entertainment, bb Blanc partners with luxury venues and corporate planners who expect every detail on stage to shine.',
    cardImage: '/assets/aistudio/image-3_432001d9.jpg',
    cardImagePos: 'object-center scale-[1.06]',
    heroImage: '/assets/aistudio/image-3_432001d9.jpg',
    heroImagePos: 'object-center scale-[1.06]',
    challenge:
      'Managing simultaneous conventions, weddings, and gala dinners meant bb Blanc needed podiums that looked tailored to every venue style while standing up to intense weekly transport.',
    solutionIntro:
      'Podium Pros provided versatile CS-series aluminum and crystal-clear acrylic lecterns built for rapid transport and effortless styling:',
    solutionFeatures: [
      {
        title: 'Versatile Visual Range',
        text: 'Curved aluminum profiles for corporate stages and clear acrylic for luxury galas.',
      },
      {
        title: 'Instant Brand Personalization',
        text: 'Interchangeable front panels adapt seamlessly to event themes and sponsor identities.',
      },
      {
        title: 'Engineered for Weekly Transport',
        text: 'Scratch-resistant materials and custom shrouds keep every unit looking brand new.',
      },
    ],
    results: [
      'Elevated stage polish across hundreds of corporate and social events annually',
      'Faster truck-to-stage setup for production crews during peak event season',
      'Consistent presenter comfort with integrated gooseneck microphones and shelf space',
      'Strong client compliments on custom event branding quality',
    ],
    impact:
      'With dependable, Canadian-made podiums ready for every floor plan, bb Blanc delivers cohesive, memorable experiences from intimate galas to 1,000-guest conventions.',
    takeaways: [
      'Pairing aluminum and acrylic models covers both corporate and luxury gala aesthetics',
      'Protective shrouds and rugged extrusions maximize multi-season ROI',
      'Local Canadian manufacturing ensures responsive turnaround during peak event months',
    ],
    gallery: [
      {
        src: '/assets/aistudio/image-3_432001d9.jpg',
        alt: 'bb Blanc large-scale ballroom conference setup',
        pos: 'object-center scale-[1.06]',
      },
      {
        src: '/images/industries/banquet-halls-event-centers/gallery-1.webp',
        alt: 'Elegant gala stage setup with custom lectern',
      },
      {
        src: '/images/collections/aluminum/feature-1.webp',
        alt: 'Precision anodized aluminum lectern craftsmanship',
      },
    ],
    featuredProductName: 'CS2 Lectern',
    featuredProductHighlights: ['Sculptural Curved Profile', 'Fast Brand Swaps', 'Built for Transport'],
  },
  {
    slug: 'anaheim-convention-center',
    organization: 'Anaheim Convention Center',
    category: 'Convention Centers',
    title: 'Easy Branding with a Versatile Lectern',
    heroTitle: 'Anaheim Convention Center',
    lead: 'Easy, rapid branding with a versatile lectern built for major conventions.',
    intro:
      'As the largest exhibit facility on the West Coast, the Anaheim Convention Center hosts back-to-back international conventions, trade shows, and civic events—requiring podiums that adapt quickly without compromising executive polish.',
    cardImage: '/assets/aistudio/Podium-Pros-CS2-Aluminum-lectern-Anaheim-California_7fd81a3a.jpg',
    cardImagePos: 'object-[50%_14%]',
    heroImage: '/assets/aistudio/Podium-Pros-CS2-Aluminum-lectern-Anaheim-California_7fd81a3a.jpg',
    heroImagePos: 'object-[50%_16%]',
    challenge:
      'With dozens of concurrent ballrooms and meeting halls turning over every day, staff needed lightweight, ultra-durable lecterns that could swap client logos cleanly in seconds.',
    solutionIntro:
      'Podium Pros supplied customizable VH1 aluminum lecterns equipped with tool-free interchangeable signage and built-in AV readiness:',
    solutionFeatures: [
      {
        title: 'Effortless Signage Transitions',
        text: 'Front branding updates cleanly between conventions without damaging the lectern face.',
      },
      {
        title: 'Lightweight Campus Mobility',
        text: 'Integrated tilt-back wheels glide smoothly across expansive convention corridors.',
      },
      {
        title: 'Built for High-Volume Duty',
        text: 'Anodized aluminum construction handles thousands of hours of event operations.',
      },
    ],
    results: [
      'Dramatically faster room turnovers across concurrent convention tracks',
      'Consistent, upscale appearance across keynote halls and breakout rooms',
      'Lower lifecycle cost compared to laminate podiums that chip in transit',
      'Seamless cross-border North American fulfillment directly from Barrie, ON',
    ],
    impact:
      'Anaheim Convention Center teams deliver effortless client branding and dependable presentation performance at massive scale—proving why major venues trust Podium Pros.',
    takeaways: [
      'Interchangeable signage turns a single lectern fleet into a canvas for every exhibitor',
      'Tilt-back casters save valuable labor minutes across large venue footprints',
      'Heavy-duty aluminum thrives in high-frequency convention center environments',
    ],
    gallery: [
      {
        src: '/assets/aistudio/Podium-Pros-CS2-Aluminum-lectern-Anaheim-California_7fd81a3a.jpg',
        alt: 'Speaker presenting at Anaheim Convention Center branded lectern',
        pos: 'object-[50%_12%]',
      },
      {
        src: '/images/industries/conference-convention-centers/gallery-7.webp',
        alt: 'Convention center aluminum lectern on stage',
      },
      {
        src: '/images/signage/vinyl-acrylic-sign-holder.webp',
        alt: 'Quick-change anti-glare sign pocket detail',
      },
    ],
    featuredProductName: 'VH1 Standard Lectern',
    featuredProductHighlights: ['Quick-Swap Branding', 'Tilt-Back Mobility', 'High-Volume Durability'],
  },
  {
    slug: 'hilton',
    organization: 'Hilton',
    category: 'Hotels',
    title: 'Timeless Elegance Meets Modern Functionality at Hilton Philadelphia',
    heroTitle: 'Hilton Philadelphia',
    lead: 'Timeless elegance meets modern hospitality functionality at Hilton Philadelphia.',
    intro:
      'Luxury hospitality properties balance refined architectural aesthetics with practical ballroom operations. Hilton Philadelphia turned to Podium Pros for custom-finished lecterns that look right at home in newly renovated event spaces.',
    cardImage: '/assets/aistudio/911553047_1781358770662066_8364727203553493204_n_75568fa9.jpg',
    cardImagePos: 'object-[50%_30%] scale-[1.06]',
    heroImage: '/images/industries/hotels/hero.webp',
    heroImagePos: 'object-[50%_30%]',
    logo: '/images/industries/hotels/logo-3.webp',
    challenge:
      'Traditional bulky wooden pulpits clashed with the hotel’s contemporary interior palette and required two staff members to move between ballrooms and executive suites.',
    solutionIntro:
      'Podium Pros crafted custom-branded, crisp white and brushed aluminum VH1 lecterns tailored to Hilton’s refined hospitality identity:',
    solutionFeatures: [
      {
        title: 'Tailored Interior Palette',
        text: 'Custom front panel finish and precision Hilton branding integrate with modern ballroom décor.',
      },
      {
        title: 'Single-Staff Mobility',
        text: 'Lightweight aluminum frame rolls effortlessly from storage to stage.',
      },
      {
        title: 'Guest-Ready AV Ergonomics',
        text: 'Pre-wired microphone mount, discreet reading light, and clean water-glass shelf.',
      },
    ],
    results: [
      'Elevated ballroom presentation aesthetic matching renovated hotel interiors',
      'Cut ballroom setup labor with single-person tilt-back mobility',
      'Seamless transitions between corporate meetings, galas, and private celebrations',
      'Durable wipe-clean surfaces that maintain a spotless finish event after event',
    ],
    impact:
      'Hilton Philadelphia demonstrates how thoughtful lectern design quietly elevates every guest touchpoint—from morning executive summits to black-tie evening receptions.',
    takeaways: [
      'Custom panel colours let aluminum lecterns blend effortlessly into luxury interiors',
      'Single-person rolling mobility boosts banquet team efficiency',
      'Cleanable commercial finishes keep white and light-toned lecterns pristine',
    ],
    gallery: [
      {
        src: '/assets/aistudio/911553047_1781358770662066_8364727203553493204_n_75568fa9.jpg',
        alt: 'Custom brushed aluminum Hilton-branded Podium Pros lectern',
        pos: 'object-[50%_30%] scale-[1.06]',
      },
      {
        src: '/images/industries/hotels/banner.webp',
        alt: 'Luxury hotel ballroom lectern installation',
      },
      {
        src: '/images/industries/hotels/gallery-7.webp',
        alt: 'Hospitality conference room podium setup',
      },
    ],
    featuredProductName: 'VH1 Silver Lectern',
    featuredProductHighlights: ['Refined Hospitality Finish', 'Single-Person Mobility', 'Custom Hotel Branding'],
  },
  {
    slug: 'holland-bloorview-kids-rehabilitation-hospital',
    organization: 'Holland Bloorview Kids Rehabilitation Hospital',
    category: 'Hospitals',
    title: 'Promoting Inclusivity with an Accessible Lectern',
    heroTitle: 'Holland Bloorview Kids Rehabilitation Hospital',
    lead: 'Promoting true inclusivity on stage with a motorized wheelchair-accessible lectern.',
    intro:
      "As Canada's largest pediatric rehabilitation hospital, Holland Bloorview champions a world of no boundaries. Their auditorium needed a lectern that welcomes every child, family advocate, clinician, and keynote speaker equally.",
    cardImage: '/assets/aistudio/Holland_Bloorview_Presentation_Podiums-1_3b730a4a.png',
    cardImagePos: 'object-center',
    heroImage: '/assets/aistudio/Holland_Bloorview_Twin_Podiums-2_27c431e1.png',
    heroImagePos: 'object-center',
    challenge:
      'Standard fixed-height podiums forced wheelchair users and younger speakers to present from the side of the lectern rather than commanding center stage with full comfort and visibility.',
    solutionIntro:
      'Podium Pros engineered a motorized Aluminum Accessible Lectern designed specifically around dignified, effortless speaker inclusion:',
    solutionFeatures: [
      {
        title: '27″ to 40″ Motorized Range',
        text: 'Whisper-quiet lift smoothly adapts for seated children, wheelchair users, and tall adults.',
      },
      {
        title: 'Unobstructed Knee Clearance',
        text: 'Open cantilevered front lets wheelchair users roll comfortably right up to the microphone.',
      },
      {
        title: 'Effortless Push-Button & Bluetooth Control',
        text: 'Height adjusts in seconds between speakers without disrupting ceremony flow.',
      },
    ],
    results: [
      'Every speaker—seated or standing—now commands center stage with dignity',
      'Smooth, quiet height transitions between diverse speakers during assemblies',
      'Full AODA and ADA accessibility compliance with integrated AV connections',
      'Featured across hospital community events, donor showcases, and media briefings',
    ],
    impact:
      'Holland Bloorview’s accessible lectern proves that inclusive engineering does not compromise elegance—it makes every stage stronger, warmer, and more welcoming.',
    takeaways: [
      'True accessibility requires both motorized height travel and open knee clearance',
      'Quiet lift actuators keep speaker transitions seamless and dignified',
      'Inclusive stage furniture visibly demonstrates an organization’s core values',
    ],
    gallery: [
      {
        src: '/assets/aistudio/Holland_Bloorview_Presentation_Podiums-1_3b730a4a.png',
        alt: 'Pair of custom Holland Bloorview accessible presentation podiums',
      },
      {
        src: '/assets/aistudio/Holland_Bloorview_Twin_Podiums-2_27c431e1.png',
        alt: 'Holland Bloorview twin motorized accessible lecterns',
      },
      {
        src: '/assets/aistudio/Podium-Pros-Aluminum-Accessible-lectern-Holland-Bloorview_7054fede.jpg',
        alt: 'Holland Bloorview Kids Rehabilitation Hospital podium installation',
      },
    ],
    featuredProductName: 'Aluminum Motorized Accessible Lectern',
    featuredProductHighlights: ['27″–40″ Motorized Lift', 'Open Knee Clearance', 'AODA / ADA Compliant'],
  },
  {
    slug: 'the-ritz-carlton-toronto',
    organization: 'The Ritz-Carlton, Toronto',
    category: 'Hotels',
    title: 'Enhancing Elegance with the Column Flare Lectern',
    heroTitle: 'The Ritz-Carlton, Toronto',
    lead: 'Enhancing five-star ballroom elegance with the Column Flare acrylic lectern.',
    intro:
      'At The Ritz-Carlton, Toronto, every chandelier, architectural line, and table setting is curated for timeless luxury. Their events team selected the Podium Pros Column Flare Lectern to bring sculptural clarity to their flagship ballroom.',
    cardImage: '/assets/aistudio/Ritz_Carlton_1_4cfd920b.jpg',
    cardImagePos: 'object-[50%_20%] scale-[1.06]',
    heroImage: '/assets/aistudio/Ritz-Carlton-1_0c650225.jpg',
    heroImagePos: 'object-[50%_38%]',
    logo: '/images/industries/hotels/logo-2.webp',
    challenge:
      'The hotel wanted a showpiece lectern for high-profile galas, weddings, and TIFF VIP events that would never visually block floral backdrops or stage décor while still concealing professional audio wiring.',
    solutionIntro:
      'Podium Pros crafted the Column Flare Acrylic Lectern with integrated AV connections and refined Ritz-Carlton detailing:',
    solutionFeatures: [
      {
        title: 'Optical-Grade Flared Acrylic',
        text: 'Hand-polished North American acrylic catches ballroom lighting like crystal glass.',
      },
      {
        title: 'Discreet Integrated AV',
        text: 'Built-in shock-mounted microphone connection keeps visual lines clean and uncluttered.',
      },
      {
        title: 'Custom Crest & Protective Shroud',
        text: 'Subtle branded plaque paired with a padded shroud preserves optical clarity in storage.',
      },
    ],
    results: [
      'Seamless visual harmony with luxury wedding florals and corporate gala staging',
      'Frequently requested by luxury event planners and VIP celebrity hosts',
      'Eliminated unsightly microphone cables dangling down transparent acrylic panels',
      'Enduring crystal clarity thanks to commercial-grade thick acrylic and care kit',
    ],
    impact:
      'The Column Flare Lectern has become a signature fixture of The Ritz-Carlton, Toronto’s event program—balancing ethereal beauty with five-star technical dependability.',
    takeaways: [
      'Thick optical-grade acrylic delivers unmatched transparency and stage presence',
      'Integrated AV wiring preserves the clean minimalist aesthetic of clear lecterns',
      'Custom padded shrouds keep polished acrylic pristine across years of events',
    ],
    gallery: [
      {
        src: '/assets/aistudio/Ritz_Carlton_1_4cfd920b.jpg',
        alt: 'Column Flare Lectern on stage at The Ritz-Carlton, Toronto',
        pos: 'object-[50%_20%] scale-[1.06]',
      },
      {
        src: '/assets/aistudio/Ritz-Carlton-1_0c650225.jpg',
        alt: 'The Ritz-Carlton Toronto custom branded Column Flare Acrylic Lectern',
      },
      {
        src: '/images/collections/acrylic/feature-2.webp',
        alt: 'Hand-polished acrylic edge and reading deck detail',
      },
    ],
    featuredProductName: 'Column Flare Lectern With AV Connections',
    featuredProductHighlights: ['Optical-Grade Acrylic', 'Integrated AV Wiring', 'Five-Star Stage Presence'],
  },
];

/* ============================================================================
 * 6. BLOG CONTENT HUB (/blog/ & /blog/:slug/) — Cozey-inspired 3-Col Hub
 * Preserves existing Podium Pros articles + the 10 Buying Guide articles from PDF p.15
 * ==========================================================================*/
export const BLOG_CATEGORIES: Array<{ key: BlogCategory; label: string }> = [
  { key: 'all', label: 'All Articles' },
  { key: 'buying-guides', label: 'Buying Guides' },
  { key: 'events-venues', label: 'Events & Venues' },
  { key: 'digital-av', label: 'Digital & AV' },
  { key: 'accessibility', label: 'Accessibility' },
  { key: 'design-branding', label: 'Design & Branding' },
];

export const BLOG_POSTS: BlogPostItem[] = [
  {
    slug: 'why-acrylic-lecterns-are-the-top-choice-for-hotels-and-event-spaces',
    title: 'Why Acrylic Lecterns Are the Top Choice for Hotels & Event Spaces in the U.S.',
    excerpt:
      'Hotels and event venues across the U.S. are evolving. From corporate conferences and weddings to media events and panel discussions, presentation spaces are becoming more design-conscious and technology-driven.',
    category: 'events-venues',
    categoryLabel: 'Events & Venues',
    date: 'April 2026',
    readTime: '5 min read',
    author: 'Podium Pros Editorial Team',
    image: '/images/articles/blog-acrylic-hotels.webp',
    imagePos: 'object-center',
    featured: true,
    relatedProductHref: '/acrylic/',
    relatedProductLabel: 'Explore Acrylic Lecterns',
    sections: [
      {
        heading: 'Visual Lightness That Complements Any Ballroom Décor',
        paragraphs: [
          'Modern hospitality properties host an extraordinary variety of events under one roof—a morning financial conference, an afternoon press briefing, and an evening wedding reception all in the same ballroom. Heavy traditional wooden podiums can clash with contemporary lighting, floral installations, and minimalist stage backdrops.',
          'Optical-grade clear acrylic lecterns solve that challenge effortlessly. By letting light and venue architecture flow straight through the lectern body, models like our Column Flare and Evening Gala frame the speaker without dominating the room.',
        ],
      },
      {
        heading: 'Integrated AV Without Visual Clutter',
        paragraphs: [
          'One historical drawback of generic clear podiums was exposed black microphone cables hanging visibly down the center column. Podium Pros engineers discreet internal wire paths and integrated shock-mounted XLR sockets directly into our acrylic columns so stages look spotless both in person and on camera.',
        ],
        bullets: [
          'Hand-polished North American cast acrylic resists yellowing and hazing.',
          'Optional frosted panels and custom dimensional plaques add crisp brand presence.',
          'Tailored padded shrouds and ATA road cases keep acrylic crystal-clear between events.',
        ],
      },
      {
        heading: 'Designed for Five-Star Operations',
        paragraphs: [
          'Whether deployed in a luxury hotel atrium or rolled onto a ballroom riser for a keynote gala, a well-crafted acrylic lectern delivers unmistakable sophistication with effortless day-to-day maintenance.',
        ],
      },
    ],
  },
  {
    slug: 'best-podiums-for-spring-events-2026-aluminum-and-acrylic',
    title: 'Best Podiums for Spring Events in 2026: Why Aluminum & Acrylic Lead the Way',
    excerpt:
      'Spring is one of the busiest seasons for event planners, municipalities, universities, and corporate teams. From outdoor ceremonies and garden fundraisers to conference kickoffs and spring galas, venues need podiums that are durable, lightweight, stylish, and functional.',
    category: 'events-venues',
    categoryLabel: 'Events & Venues',
    date: 'March 2026',
    readTime: '6 min read',
    author: 'Podium Pros Editorial Team',
    image: '/images/articles/blog-spring-events.webp',
    imagePos: 'object-[50%_20%]',
    relatedProductHref: '/aluminum/',
    relatedProductLabel: 'Explore Aluminum Lecterns',
    sections: [
      {
        heading: 'Why Mobility Matters During Peak Spring Season',
        paragraphs: [
          'From ribbon-cuttings and university convocations to outdoor charity lunches and corporate town halls, spring event calendars rarely stay inside a single room. Facilities teams need podiums that move smoothly from indoor halls to sunlit patios without requiring a two-person crew.',
          'Anodized aluminum lecterns like the VH1 Standard and CS2 weigh a fraction of traditional millwork podiums while offering integrated tilt-back casters and commercial durability.',
        ],
      },
      {
        heading: 'Sunlit Clarity & Weather-Smart Finishes',
        paragraphs: [
          'Outdoors and in glass-walled atriums, glare and weather exposure test lower-grade finishes quickly. Brushed anodized aluminum and UV-stable acrylic maintain crisp, camera-friendly beauty under bright daylight.',
        ],
        bullets: [
          'Pair aluminum frames with anti-glare acrylic sign pockets for rapid sponsor swaps.',
          'Add dual shock-mounted gooseneck microphones with windscreens for outdoor clarity.',
          'Protect your finish between venues with a tailored padded shroud.',
        ],
      },
    ],
  },
  {
    slug: 'a-guide-to-choosing-the-right-lectern',
    title: 'A Complete Guide to Choosing the Right Lectern for Your Space',
    excerpt:
      'Explore expert advice, practical considerations, and side-by-side material comparisons to select a podium that elevates every speaker and stands the test of time.',
    category: 'buying-guides',
    categoryLabel: 'Buying Guides',
    date: 'March 2026',
    readTime: '8 min read',
    author: 'Tony Montes, Founder',
    image: '/assets/aistudio/Lobby_Conversation_Beside_the_Interior_Podium_d6bc2c4f.jpg',
    imagePos: 'object-[50%_20%] scale-[1.05]',
    relatedGuideSlug: 'choosing-the-right-podium',
    relatedProductHref: '/find-your-podium/',
    relatedProductLabel: 'Try the Product Finder',
    sections: [
      {
        heading: 'Start With How Your Space Actually Operates',
        paragraphs: [
          'Before falling in love with a finish, map out the day-to-day reality of your venue. Will the podium stay anchored on one auditorium stage for ten years, or roll through four different conference rooms every week? Answering that single question narrows down the ideal material and frame architecture immediately.',
        ],
      },
      {
        heading: 'Comparing the Four Core Podium Families',
        paragraphs: [
          'Every material brings distinct operational strengths to the stage:',
        ],
        bullets: [
          'Anodized Aluminum — The benchmark for mobility, clean modern lines, and multi-room durability.',
          'Canadian Hardwood — Warm architectural permanence for council chambers, sanctuaries, and boardrooms.',
          'Optical Acrylic — Airy transparency for luxury hotels, weddings, and broadcast studios.',
          'Digital & Accessible — High-impact HD branding screens and motorized 27″–40″ inclusive height travel.',
        ],
      },
      {
        heading: 'Always Plan Branding & AV Before Production',
        paragraphs: [
          'Factory pre-wiring for XLR microphones, LED reading lights, and power outlets ensures your lectern arrives truly stage-ready—while interchangeable signage systems keep your investment flexible as your brand evolves.',
        ],
      },
    ],
  },
  {
    slug: 'why-hotels-and-conference-centres-are-upgrading-to-digital-display-lecterns',
    title: 'Why Hotels and Conference Centres Are Upgrading to Digital Display Lecterns',
    excerpt:
      'Discover how front-facing commercial HD displays eliminate rush signage printing, streamline ballroom turnovers, and unlock high-margin sponsor branding.',
    category: 'digital-av',
    categoryLabel: 'Digital & AV',
    date: 'February 2026',
    readTime: '6 min read',
    author: 'Podium Pros AV Team',
    image: '/assets/aistudio/Digital_Lecterns_for_Hotels___Event_Venues_99e95872.png',
    imagePos: 'object-[50%_20%]',
    relatedGuideSlug: 'digital-lecterns-for-hotels-events',
    relatedProductHref: '/digital/',
    relatedProductLabel: 'Explore Digital Podiums',
    sections: [
      {
        heading: 'From Print Turnaround Bottlenecks to Instant Branding',
        paragraphs: [
          'Event planners frequently submit final sponsor logos 24 hours before a keynote—leaving venues scrambling for local print shops and double-sided tape. Digital display lecterns like the CS2 Digital and H2W Digital replace physical prints with a vivid commercial front screen that updates in seconds via USB or HDMI.',
        ],
      },
      {
        heading: 'A Built-In Revenue Stream for Hospitality & AV Teams',
        paragraphs: [
          'Properties that add digital lecterns to their AV packages routinely recover the upgrade investment within a single conference season through client branding upgrades, dynamic sponsor loops, and custom wedding monograms.',
        ],
        bullets: [
          'Anti-glare commercial panels photograph cleanly under ballroom spotlights.',
          'Full concealed cabling maintains a refined front-of-house silhouette.',
          'Display rotating sponsor slides, speaker titles, or session countdowns effortlessly.',
        ],
      },
    ],
  },
  {
    slug: 'what-makes-a-lectern-wheelchair-accessible-a-practical-guide-to-accessible-podiums',
    title: 'What Makes a Lectern Wheelchair Accessible? A Practical Guide',
    excerpt:
      'True stage inclusivity requires more than lowering a shelf. Learn the key clearance dimensions, motorized travel ranges, and ergonomic details behind accessible podium design.',
    category: 'accessibility',
    categoryLabel: 'Accessibility',
    date: 'February 2026',
    readTime: '7 min read',
    author: 'Podium Pros Engineering',
    image: '/assets/aistudio/accessible-podiums_d9f8efd4.png',
    imagePos: 'object-[50%_20%]',
    relatedGuideSlug: 'accessible-podium-buying-guide',
    relatedProductHref: '/accessible/',
    relatedProductLabel: 'Explore Accessible Lecterns',
    sections: [
      {
        heading: 'Cantilevered Knee Clearance Is Non-Negotiable',
        paragraphs: [
          'Many so-called adjustable podiums only shorten a central pedestal—leaving a solid base plate that prevents wheelchair users from pulling close enough to read notes or reach the microphone comfortably. True wheelchair-accessible lecterns feature an open cantilevered lower profile that provides generous knee and footrest clearance.',
        ],
      },
      {
        heading: 'Whisper-Quiet Motorized Adjustment (27″ to 40″)',
        paragraphs: [
          'An inclusive lectern serves every speaker on the roster—from seated presenters and youth speakers to 6′4″ keynote hosts—with smooth vertical travel controlled via integrated buttons or Bluetooth remote.',
        ],
        bullets: [
          'Supports AODA and ADA stage accessibility initiatives across municipalities, schools, and hospitals.',
          'Preserves full front branding space and integrated microphone wiring.',
          'Adjusts smoothly in seconds between presenters without interrupting event pacing.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-future-proof-your-presentation-space-7-features-every-modern-lectern-should-have',
    title: 'How to Future-Proof Your Presentation Space: 7 Features Every Modern Lectern Should Have',
    excerpt:
      'From concealed XLR channels and modular front panels to commercial tilt-back casters, here are the seven engineering features that protect your podium investment for decades.',
    category: 'digital-av',
    categoryLabel: 'Digital & AV',
    date: 'January 2026',
    readTime: '7 min read',
    author: 'Tony Montes, Founder',
    image: '/assets/aistudio/Modern_Lecterns_7_Essential_Features_80a6582e.png',
    imagePos: 'object-center',
    relatedGuideSlug: 'modern-lecterns-7-essential-features',
    relatedProductHref: '/configure/',
    relatedProductLabel: 'Launch 3D Configurator',
    sections: [
      {
        heading: 'Why Engineering Details Outlast Trends',
        paragraphs: [
          'Audio-visual technology evolves rapidly, yet the core mechanics of a great stage lectern remain rooted in smart structural design. A modular podium built from precision aluminum extrusions can accept new microphones, updated brand panels, and refreshed accessories for more than a decade—just like the fleet serving TIFF year after year.',
        ],
      },
      {
        heading: 'The 7 Essential Modern Lectern Features',
        paragraphs: [
          'When evaluating lecterns for a corporate auditorium, school, or event fleet, verify these seven essentials:',
        ],
        bullets: [
          '1. Internal concealed cable raceways for microphones, HDMI, and AC power.',
          '2. Dual shock-mounted XLR microphone readiness for primary and backup audio.',
          '3. Glare-free dimmable LED reading light that stays invisible to the audience.',
          '4. Interchangeable front signage system (magnetic, acrylic pocket, or digital).',
          '5. Integrated tilt-back wheels that never show on stage.',
          '6. Angled reading deck with lip stop and laptop/tablet shelf stability.',
          '7. Replaceable modular panels backed by North American manufacturing.',
        ],
      },
    ],
  },
  {
    slug: 'what-to-measure-before-buying-a-lectern',
    title: 'What to Measure Before Buying a Lectern: The Essential Sizing Guide',
    excerpt:
      'Avoid doorway bottlenecks and cramped reading decks. Use these quick measurements for speaking height, reading top width, stage proportion, and storage clearance.',
    category: 'buying-guides',
    categoryLabel: 'Buying Guides',
    date: 'January 2026',
    readTime: '5 min read',
    author: 'Podium Pros Editorial Team',
    image: '/assets/aistudio/Lectern_Sizing___Measurement_Guide_43846836.png',
    imagePos: 'object-center',
    relatedGuideSlug: 'lectern-sizing-measurement-guide',
    relatedProductHref: '/products/',
    relatedProductLabel: 'Compare Lectern Models',
    sections: [
      {
        heading: 'Reading Surface Width & Presenter Ergonomics',
        paragraphs: [
          'A comfortable lectern fits both the speaker and their materials. Single-presenter venues typically love a 24″–27″ reading surface, while panel moderators, award co-hosts, and AV-heavy conferences benefit from 34″+ wide-format models like our H2W line.',
        ],
      },
      {
        heading: 'Doorways, Freight Elevators & Back-of-House Storage',
        paragraphs: [
          'Before finalizing a wide-format lectern or ATA road case, double-check the clear opening of every door, ramp, and storage closet along your venue’s transit path.',
        ],
      },
    ],
  },
  {
    slug: 'digital-podium-vs-traditional-lectern-which-is-right-for-your-organization',
    title: 'Digital Podium vs. Traditional Lectern: Which Is Right for Your Organization?',
    excerpt:
      'Should you invest in a commercial front-facing digital screen or timeless physical signage? Compare total cost, setup speed, and visual impact side by side.',
    category: 'digital-av',
    categoryLabel: 'Digital & AV',
    date: 'December 2025',
    readTime: '6 min read',
    author: 'Podium Pros AV Team',
    image: '/assets/aistudio/digital_podium_ddd00200.png',
    imagePos: 'object-[50%_20%]',
    relatedGuideSlug: 'digital-vs-traditional-podium',
    relatedProductHref: '/digital/',
    relatedProductLabel: 'Compare Digital Models',
    sections: [
      {
        heading: 'When Traditional Custom Signage Wins',
        paragraphs: [
          'If your venue represents a single enduring identity—such as a city council chamber, corporate headquarters, university chapel, or private boardroom—a dimensional acrylic logo or custom wood seal requires zero power, zero setup, and delivers classic architectural permanence.',
        ],
      },
      {
        heading: 'When a Digital Display Pays for Itself',
        paragraphs: [
          'If you host dozens of outside corporate groups, sponsors, or wedding clients each year, a digital podium removes recurring print costs and lets your team deliver custom stage visuals on demand.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-choose-a-lectern-for-a-boardroom-a-complete-buyers-guide',
    title: "How to Choose a Lectern for a Boardroom: A Complete Buyer's Guide",
    excerpt:
      'From hand-rubbed Canadian hardwood stains to compact aluminum silhouettes, learn how to select an executive lectern that harmonizes with boardroom architecture.',
    category: 'design-branding',
    categoryLabel: 'Design & Branding',
    date: 'December 2025',
    readTime: '6 min read',
    author: 'Podium Pros Design Team',
    image: '/assets/aistudio/North_Albion_Collegiate_Podium_Presentation_decab475.jpg',
    imagePos: 'object-[50%_20%] scale-[1.05]',
    relatedGuideSlug: 'boardroom-lectern-buying-guide',
    relatedProductHref: '/wood/',
    relatedProductLabel: 'Explore Wood Lecterns',
    sections: [
      {
        heading: 'Harmonizing With Architectural Finishes',
        paragraphs: [
          'Executive boardrooms are carefully composed environments of millwork, glass, and acoustic stone. Choosing a lectern with custom wood stain matching or subtle anodized aluminum lets the piece feel built into the room rather than wheeled in as an afterthought.',
        ],
      },
      {
        heading: 'Quiet Power & Hybrid Readiness',
        paragraphs: [
          'Discreet power and USB connections on the inner shelf keep executive tablets and laptops charged during board meetings and investor webcasts without trailing cords across the carpet.',
        ],
      },
    ],
  },
  {
    slug: 'choosing-the-right-lectern-for-colleges-universities',
    title: 'Choosing the Right Lectern for Colleges & Universities',
    excerpt:
      'How campus facilities and AV teams select durable, accessible, crest-ready lecterns for lecture halls, student centers, and annual convocations.',
    category: 'accessibility',
    categoryLabel: 'Accessibility',
    date: 'November 2025',
    readTime: '7 min read',
    author: 'Podium Pros Editorial Team',
    image: '/assets/aistudio/Lectern_Buying_Guide_for_Education_434d8079.jpg',
    imagePos: 'object-[50%_18%]',
    relatedGuideSlug: 'lectern-buying-guide-for-education',
    relatedProductHref: '/industries/schools/',
    relatedProductLabel: 'Explore School Solutions',
    sections: [
      {
        heading: 'Balancing Daily Classroom Duty With Convocation Prestige',
        paragraphs: [
          'Higher education spaces work hard—supporting back-to-back lectures Monday through Friday and formal donor or graduation ceremonies on weekends. Interchangeable faculty signage lets a single fleet serve every department seamlessly.',
        ],
      },
      {
        heading: 'Building Inclusive Lecture Stages',
        paragraphs: [
          'Standardizing on motorized height-adjustable accessible lecterns across new auditoriums guarantees every faculty member, guest scholar, and graduating student can present comfortably.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-choose-the-right-podium-for-awards-ceremonies-year-end-events',
    title: 'How to Choose the Right Podium for Awards Ceremonies & Year-End Events',
    excerpt:
      'Make every trophy presentation and acceptance speech camera-ready with the right podium width, glare-free branding, and dual-microphone spacing.',
    category: 'design-branding',
    categoryLabel: 'Design & Branding',
    date: 'November 2025',
    readTime: '5 min read',
    author: 'Podium Pros Editorial Team',
    image: '/assets/aistudio/Award_Ceremonies_6b74cbb8.png',
    imagePos: 'object-[50%_20%]',
    relatedGuideSlug: 'podiums-for-award-ceremonies',
    relatedProductHref: '/signage/',
    relatedProductLabel: 'Explore Custom Signage',
    sections: [
      {
        heading: 'Designing for Press Cameras & Highlight Reels',
        paragraphs: [
          'At awards galas, the podium sits center frame in nearly every photograph shared online the next morning. Dimensional raised acrylic logos, matte anti-glare finishes, and clean stage proportions ensure your event identity looks razor-sharp under flash photography.',
        ],
      },
      {
        heading: 'Dual Presenters & Smooth Transitions',
        paragraphs: [
          'When co-hosts present awards together, dual gooseneck microphones and an uncluttered reading top keep scripts, envelopes, and water glasses neatly out of camera view.',
        ],
      },
    ],
  },
  {
    slug: 'what-information-should-you-have-before-requesting-a-lectern-quote',
    title: 'What Information Should You Have Before Requesting a Lectern Quote?',
    excerpt:
      'A quick five-point checklist to help your team receive an accurate quote, branding proof, and delivery schedule on the very first call.',
    category: 'buying-guides',
    categoryLabel: 'Buying Guides',
    date: 'October 2025',
    readTime: '4 min read',
    author: 'Podium Pros Sales Team',
    image: '/assets/aistudio/Your_Lectern_Purchasing_Checklist_f7639df4.jpg',
    imagePos: 'object-[50%_18%]',
    relatedGuideSlug: 'your-lectern-purchasing-checklist',
    relatedProductHref: '/contact-us/',
    relatedProductLabel: 'Request a Custom Quote',
    sections: [
      {
        heading: 'Five Details That Fast-Track Your Custom Proof',
        paragraphs: [
          'Our Barrie, Ontario team can turn around formal quotes and custom branding mockups rapidly when you share five straightforward details upfront:',
        ],
        bullets: [
          'Preferred material or model style (or let our team recommend options for your room).',
          'Target event or installation date so we align Canadian production and freight.',
          'Vector logo artwork (.AI, .EPS, or vector .PDF) plus brand Pantone or hex colours.',
          'Required AV add-ons: single or dual gooseneck microphones, LED light, power/USB.',
          'Delivery address and whether loading dock or liftgate service is required.',
        ],
      },
    ],
  },
];

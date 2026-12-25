import type { CustomItemType, Product, StitchStyle, YarnSwatch } from '../types/shop';

export const HERO_IMAGE = '/src/assets/images/hero_crochet_collection_1798120922758.jpg';

// Neutral-friendly Buttercream, Peach, and Warm Cocoa swatch palette
export const YARN_PALETTE: YarnSwatch[] = [
  {
    id: 'buttercream',
    name: 'Buttercream',
    hex: '#F5E8C8',
    accentHex: '#FFF6E3',
    tintHex: '#F7E7BE',
    tintOpacity: 0.16,
  },
  {
    id: 'peach',
    name: 'Soft Peach',
    hex: '#F0B99E',
    accentHex: '#FCECE4',
    tintHex: '#F0A888',
    tintOpacity: 0.24,
  },
  {
    id: 'apricot',
    name: 'Warm Apricot',
    hex: '#E49A74',
    accentHex: '#FBE7DC',
    tintHex: '#DC865B',
    tintOpacity: 0.28,
  },
  {
    id: 'oat',
    name: 'Oat Linen',
    hex: '#E2D4C0',
    accentHex: '#F6EFE4',
    tintHex: '#D8C5AA',
    tintOpacity: 0.14,
  },
  {
    id: 'cocoa',
    name: 'Mocha Cocoa',
    hex: '#8C6650',
    accentHex: '#EFE6DF',
    tintHex: '#7A543E',
    tintOpacity: 0.34,
  },
  {
    id: 'rose',
    name: 'Dust Rose',
    hex: '#D9AEB0',
    accentHex: '#F5E8E9',
    tintHex: '#CD989B',
    tintOpacity: 0.24,
  },
];

export const CARE_GUIDE_CARDS = [
  {
    index: '01.',
    title: 'Cold hand-wash only',
    body: 'Soak gently in cool water with mild cotton soap for 5 minutes. Never twist or wring delicate daisy petals or scalloped rims.',
  },
  {
    index: '02.',
    title: 'Press & dry flat',
    body: 'Lift onto a clean cotton towel, press softly to absorb excess water, reshape edges to match your device, and air dry flat away from direct heat.',
  },
  {
    index: '03.',
    title: 'Built for everyday bags',
    body: 'Dense combed organic cotton holds its cushioned loft through years of travel. Lightly steam from 15 cm away to refresh stitches.',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'cloud-waffle-laptop-sleeve',
    slug: 'cloud-waffle-laptop-sleeve',
    name: 'Cloud Waffle Laptop Sleeve',
    category: 'laptop',
    categoryLabel: 'Laptop Covers',
    price: 1899,
    image: '/src/assets/images/product_laptop_sleeve_1798120919839.jpg',
    imageAlt: 'Handmade waffle-stitch crochet laptop sleeve with matte beechwood button clasp',
    tagline: 'Cushioned cotton knit built to hug modern slim laptops.',
    description:
      'Hand-looped in a dense three-dimensional waffle stitch using 100% combed organic cotton yarn. The raised cellular weave absorbs desk taps and bag drops without synthetic foam bulk, finished with a smooth matte beechwood button clasp.',
    material: '100% Combed Organic Cotton · Beechwood Clasp',
    care: 'Hand wash cool, reshape gently, dry flat.',
    leadTime: 'Ships in 2–3 business days',
    availability: 'In Stock',
    sizes: ['MacBook Air 13"', 'MacBook Pro 14"', 'MacBook Air 15"', 'MacBook Pro 16"'],
    sizeOptions: [
      { id: 'mba-13', label: 'MacBook Air 13"', dimensions: '30.4 × 21.5 cm · up to 1.4 cm thick', priceDelta: 0 },
      { id: 'mbp-14', label: 'MacBook Pro 14"', dimensions: '31.3 × 22.1 cm · up to 1.6 cm thick', priceDelta: 100 },
      { id: 'mba-15', label: 'MacBook Air 15"', dimensions: '34.0 × 23.8 cm · up to 1.5 cm thick', priceDelta: 150 },
      { id: 'mbp-16', label: 'MacBook Pro 16"', dimensions: '35.6 × 24.8 cm · up to 1.8 cm thick', priceDelta: 250 },
    ],
    swatches: YARN_PALETTE,
    dimensions: 'Tailored to fit slim laptops with zero loose slip inside backpacks.',
    tags: ['laptop', 'cover', 'sleeve', 'macbook', '13', '14', '15', '16', 'waffle', 'cotton'],
  },
  {
    id: 'petal-earphone-case',
    slug: 'petal-earphone-case',
    name: 'Petal Earphone Case Cover',
    category: 'earphone',
    categoryLabel: 'Earphone Cases',
    price: 699,
    image: '/src/assets/images/product_earphone_cover_1798120923609.jpg',
    imageAlt: 'Macro photo of handmade crochet earphone charging case cover with scalloped trim and knotted bow',
    tagline: 'Scalloped knit protection with a dainty knotted bow.',
    description:
      'Tailored for a snug, snap-free fit around your wireless earbuds charging case. Designed with an accessible bottom charging port opening, delicate scalloped lid edging, and a soft hand-tied yarn bow that doubles as a tactile latch.',
    material: 'Mercerized Combed Cotton Yarn',
    care: 'Spot clean or gentle cool soak, air dry.',
    leadTime: 'Ships in 2 business days',
    availability: 'In Stock',
    sizes: ['AirPods Pro 2', 'AirPods 4', 'Sony WF-1000XM5', 'Galaxy Buds 3'],
    sizeOptions: [
      { id: 'app2', label: 'AirPods Pro 2', dimensions: '60.6 × 45.2 × 21.7 mm', priceDelta: 0 },
      { id: 'ap4', label: 'AirPods 4', dimensions: '50.1 × 46.2 × 21.2 mm', priceDelta: 0 },
      { id: 'sony-xm5', label: 'Sony WF-1000XM5', dimensions: '64.6 × 40.0 × 26.5 mm', priceDelta: 100 },
      { id: 'buds3', label: 'Galaxy Buds 3', dimensions: '58.9 × 48.7 × 24.4 mm', priceDelta: 50 },
    ],
    swatches: [YARN_PALETTE[1], YARN_PALETTE[0], YARN_PALETTE[2], YARN_PALETTE[3], YARN_PALETTE[4], YARN_PALETTE[5]],
    dimensions: 'Slim 3.5 mm cushion thickness; supports wireless charging pads.',
    tags: ['earphone', 'earbuds', 'airpods', 'airpods 4', 'sony', 'galaxy', 'cover', 'case', 'bow', 'scallop'],
  },
  {
    id: 'meadow-hair-clip-set',
    slug: 'meadow-hair-clip-set',
    name: 'Meadow Crochet Hair Clip Set',
    category: 'hairclip',
    categoryLabel: 'Hair Clips & Ties',
    price: 799,
    image: '/src/assets/images/product_hair_clips_1798120923928.jpg',
    imageAlt: 'Set of four handmade crochet hair clips: daisy, tulip, puff bow, and pearl snap clip',
    tagline: 'Four botanical & pearl clips wrapped on snag-free clasps.',
    description:
      'A curated quartet of featherlight crochet hair clips: one daisy with leafy trim, one soft tulip, one puff bow, and one scalloped snap clip accented with tiny pearls. Fully ribbon-wrapped underside keeps fine hair comfortable all day.',
    material: 'Soft Fine Cotton · Linen-Wrapped Clasps',
    care: 'Spot clean lightly; store flat.',
    leadTime: 'Ships in 1–2 business days',
    availability: 'In Stock',
    sizes: ['Set of 4 Clips', 'Pair (Daisy + Bow)', 'Gift Box (Set of 4)'],
    sizeOptions: [
      { id: 'set-4', label: 'Set of 4 Clips', dimensions: '5.0–6.5 cm clasp length', priceDelta: 0 },
      { id: 'pair', label: 'Pair (Daisy + Bow)', dimensions: '2 curated clips · 5.5 cm', priceDelta: -250 },
      { id: 'gift-4', label: 'Gift Box (Set of 4)', dimensions: 'Includes linen keepsake box', priceDelta: 150 },
    ],
    swatches: [YARN_PALETTE[0], YARN_PALETTE[1], YARN_PALETTE[5], YARN_PALETTE[3], YARN_PALETTE[2]],
    dimensions: 'Each clasp measures 5.0–6.5 cm for effortless everyday styling.',
    tags: ['hairclip', 'hair clip', 'hairpin', 'ties', 'daisy', 'tulip', 'bow', 'pearl'],
  },
  {
    id: 'striped-tablet-phone-duo',
    slug: 'striped-tablet-phone-duo',
    name: 'Linen & Cocoa Tablet Sleeve',
    category: 'tablet',
    categoryLabel: 'Tablet Sleeves',
    price: 1499,
    image: '/src/assets/images/product_tablet_pouch_1798120924766.jpg',
    imageAlt: 'Striped crochet tablet sleeve paired with matching knit crossbody phone pouch',
    tagline: 'Crisp double-strand stripes with a thumb-notch cutout.',
    description:
      'Structured enough to slide cleanly into a weekend tote while staying pillow-soft to hold. Features alternating tonal yarn bands with a gentle curved top notch so you can slip your tablet or e-reader out with one hand.',
    material: 'Double-Strand Combed Cotton',
    care: 'Hand wash cool and lay flat to dry.',
    leadTime: 'Ships in 2–3 business days',
    availability: 'Limited Run',
    sizes: ['iPad 11-inch', 'iPad Air / Pro 13"', 'Duo (+ Phone Pouch)'],
    sizeOptions: [
      { id: 'tab-11', label: 'iPad 11-inch', dimensions: '25.5 × 18.5 cm', priceDelta: 0 },
      { id: 'tab-13', label: 'iPad Air / Pro 13"', dimensions: '29.0 × 22.0 cm', priceDelta: 200 },
      { id: 'tab-duo', label: 'Duo (+ Phone Pouch)', dimensions: 'Tablet sleeve + knit crossbody pouch', priceDelta: 650 },
    ],
    swatches: [YARN_PALETTE[3], YARN_PALETTE[4], YARN_PALETTE[1], YARN_PALETTE[0], YARN_PALETTE[5]],
    dimensions: 'Padded interior depth fits tablets wearing a slim magnetic cover.',
    tags: ['tablet', 'ipad', 'sleeve', 'phone', 'pouch', 'striped', 'linen', 'cocoa'],
  },
  {
    id: 'cloud-scrunchie-bow-trio',
    slug: 'cloud-scrunchie-bow-trio',
    name: 'Buttercream Scrunchie & Bow Trio',
    category: 'hairclip',
    categoryLabel: 'Hair Clips & Ties',
    price: 649,
    image: '/src/assets/images/product_scrunchie_trio_1798120925596.jpg',
    imageAlt: 'Trio of plush handmade crochet scrunchies paired with a buttercream knit hair bow',
    tagline: 'Ruffled cotton hair ties and a soft long-tail knit bow.',
    description:
      'Two plush ruffled crochet scrunchies paired with a long-tail buttercream knit hair bow. Crafted around gentle, no-crease elastic cores so your hair stays softly gathered without tension or breakage.',
    material: 'Breathable Baby-Soft Cotton · Soft Elastic Core',
    care: 'Hand wash cool with mild soap; air dry.',
    leadTime: 'Ships in 1–2 business days',
    availability: 'In Stock',
    sizes: ['Trio Set (2 Scrunchies + Bow)', 'Scrunchie Pair Only'],
    sizeOptions: [
      { id: 'trio', label: 'Trio Set (2 Scrunchies + Bow)', dimensions: '11 cm outer diameter · 14 cm bow tails', priceDelta: 0 },
      { id: 'pair-only', label: 'Scrunchie Pair Only', dimensions: '11 cm outer diameter', priceDelta: -180 },
    ],
    swatches: [YARN_PALETTE[0], YARN_PALETTE[1], YARN_PALETTE[2], YARN_PALETTE[3], YARN_PALETTE[5]],
    dimensions: 'Outer diameter approx. 11 cm; bow tails measure 14 cm.',
    tags: ['hairclip', 'hair', 'ties', 'scrunchie', 'bow', 'ribbon', 'buttercream'],
  },
  {
    id: 'pastel-atelier-gift-set',
    slug: 'pastel-atelier-gift-set',
    name: 'Matching Tech Set Gift Bundle',
    category: 'bundle',
    categoryLabel: 'Bundles',
    price: 2499,
    image: HERO_IMAGE,
    imageAlt: 'Curated Loop & Linen matching crochet gift set with laptop sleeve, earphone cover, and daisy hair clip',
    tagline: 'Our signature laptop sleeve, earphone case, and daisy clip.',
    description:
      'Everything that defines Loop & Linen in one coordinated linen-wrapped keepsake box: the Cloud Waffle Laptop Sleeve, Petal Earphone Case Cover, and a single Daisy Hair Clip. Saves nearly ₹400 compared to purchasing separately.',
    material: '100% Combed Cotton · Recycled Linen Gift Box',
    care: 'Hand wash gently in cool water; dry flat.',
    leadTime: 'Ships in 3–4 business days',
    availability: 'In Stock',
    sizes: ['MacBook Air 13" Set', 'MacBook Pro 14" Set', 'MacBook Air 15" Set'],
    sizeOptions: [
      { id: 'b-13', label: 'MacBook Air 13" Set', dimensions: '13" sleeve + AirPods case + clip', priceDelta: 0 },
      { id: 'b-14', label: 'MacBook Pro 14" Set', dimensions: '14" sleeve + AirPods case + clip', priceDelta: 100 },
      { id: 'b-15', label: 'MacBook Air 15" Set', dimensions: '15" sleeve + AirPods case + clip', priceDelta: 150 },
    ],
    swatches: YARN_PALETTE,
    dimensions: 'Includes handwritten cotton gift note card upon request.',
    tags: ['laptop', 'earphone', 'hairclip', 'bundle', 'gift', 'set', 'matching'],
  },
];

export const CATEGORIES: { id: 'all' | 'laptop' | 'earphone' | 'hairclip' | 'tablet' | 'bundle'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'laptop', label: 'Laptop Covers' },
  { id: 'earphone', label: 'Earphone Cases' },
  { id: 'hairclip', label: 'Hair Clips & Ties' },
  { id: 'tablet', label: 'Tablet Sleeves' },
  { id: 'bundle', label: 'Bundles' },
];

export const CUSTOM_ITEM_TYPES: CustomItemType[] = [
  'Laptop Cover',
  'Earphone Case',
  'Hair Clip Set',
  'Tablet Sleeve',
  'Phone Pouch',
  'Gift Bundle',
];

export const STITCH_STYLES: StitchStyle[] = [
  'Waffle Knit',
  'Puffy Daisy',
  'Scallop Shell',
  'Minimal Rib',
];

export const FAQ_ITEMS = [
  {
    question: 'How do I choose the right laptop sleeve or earphone case size?',
    answer:
      'Pick your exact device model (such as MacBook Air 13", MacBook Pro 14", AirPods Pro 2, AirPods 4, or Sony WF-1000XM5) inside the product customizer. Every cover is steam-blocked to precise millimetre dimensions so it fits snugly without stretching.',
  },
  {
    question: 'How does the Matching Tech Set Bundle discount work?',
    answer:
      'Inside our Bundle Builder, pair any laptop sleeve, earphone case, and hair clip or scrunchie set. An automatic 15% studio discount applies immediately, and you can match one yarn colorway across all three pieces or mix and match.',
  },
  {
    question: 'Can I attach an inspiration photo to a custom crochet order?',
    answer:
      'Yes. Use our Custom Order Request Studio to upload a reference image alongside your yarn swatches, stitch pattern, target budget, and device measurements. Your thumbnail saves safely in your browser so it stays visible under Profile → Custom Requests.',
  },
  {
    question: 'How long do handmade crochet orders take to ship?',
    answer:
      'Ready-to-ship pieces dispatch in 2–3 business days. Bespoke custom orders take 5–7 business days before tracked shipping. Orders ₹1,499 and above ship free with Standard Studio Mail, or upgrade to Express Gift Box delivery at checkout.',
  },
  {
    question: 'Is checkout secure, and what payment options do you accept?',
    answer:
      'Our storefront uses a clearly labeled Demo Checkout mode alongside Cash on Delivery (COD) — no real card is charged and raw card numbers or CVVs are never stored. Every order creates a tracked confirmation receipt with a 4-stage shipping timeline.',
  },
];

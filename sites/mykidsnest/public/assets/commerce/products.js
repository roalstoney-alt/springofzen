export const products = [
  {
    id: 'L1',
    name: 'Room Inspiration Kit',
    status: 'LISTING_REVIEW',
    price: { currency: 'USD', amount: 12.50, kind: 'proposed' },
    listingUrl: 'https://www.etsy.com/listing/4623671163/custom-vintage-circus-kids-bedroom',
    listingCheckedOn: '2026-12-11',
    verifiedOn: null,
    observedPrice: { currency: 'USD', sale: 12.47, original: 22.68 },
    format: 'Five ready-made PNG concept illustrations, delivered by instant digital download when available.',
    included: ['Five ready-made PNG concept illustrations', 'Instant digital access via Etsy when available'],
    excluded: 'Room-specific customization, revisions, furniture and installation.',
    availability: 'Purchase paused while we confirm the Etsy listing details.',
    cta: 'unavailable',
  },
  {
    id: 'L2',
    name: 'Personalized Room Concept',
    status: 'PENDING',
    price: { currency: 'USD', amount: 49, kind: 'proposed' },
    listingUrl: null,
    verifiedOn: null,
    included: ['Proposed: digital concept artwork tailored to one room'],
    excluded: 'Installation, certified plans and fabrication drawings.',
    availability: 'Availability and delivery terms are pending.',
    cta: 'unavailable',
  },
  {
    id: 'L3',
    name: 'Room Design & Handover Pack',
    status: 'HOLD',
    price: { currency: 'USD', amount: 149, kind: 'proposed' },
    listingUrl: null,
    verifiedOn: null,
    included: ['Proposed: room concept and a handover brief for a local maker'],
    excluded: 'Certified construction documents, engineering, fabrication and installation.',
    availability: 'On hold.',
    cta: 'unavailable',
  },
];

export function isPurchasable(product) {
  return product?.status === 'VERIFIED_AVAILABLE' && product.cta === 'etsy' &&
    Boolean(product.verifiedOn) && /^https:\/\/www\.etsy\.com\/listing\/\d+(?:\/|$)/.test(product.listingUrl ?? '');
}

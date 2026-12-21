import siteConfig from '../content/site.json';
import collectedReviews from '../content/reviews.json';

export interface ServiceArea {
  name: string;
  shortName?: string;
  locations?: { city: string; state?: string }[];
  services: string[];
}

export interface Review {
  author: string;
  date: string;
  text: string | null;
  rating: number;
}

interface SiteReviews {
  rating: number;
  count: number;
  googleUrl: string;
  facebookUrl: string;
  yelpUrl: string;
  entries: Review[];
}

const reviewEntries: Review[] = collectedReviews.map(review => ({
  author: review.name,
  date: review.review_date,
  text: review.review,
  rating: review.rating,
}));
const reviewAverage = reviewEntries.reduce((total, review) => total + review.rating, 0) / reviewEntries.length;
const reviewRating = Math.floor(reviewAverage * 10) / 10;

export const site = {
  ...siteConfig,
  reviews: {
    ...siteConfig.reviews,
    rating: reviewRating,
    count: reviewEntries.length,
    entries: reviewEntries,
  } as SiteReviews,
  serviceAreas: siteConfig.serviceAreas as ServiceArea[],
};
export const preview = !site.url || site.coverageProvisional;
export const disclosureVersion = 'estimate-intake-v2';
export const priorEstimateDisclosureVersion = 'estimate-intake-v1';
export const disclosure = `By submitting this form, you authorize ${site.businessName} to contact you by phone or email about your cleaning estimate.`;
export const contactDisclosureVersion = 'contact-message-intake-v2';
export const priorContactDisclosureVersion = 'contact-message-intake-v1';
export const contactDisclosure = `By submitting this form, you authorize ${site.businessName} to contact you by phone or email about your message.`;
export const marketingConsentVersion = 'marketing-email-v1';
export const marketingConsentText = `I agree to receive marketing emails from ${site.businessName}`;
export const cleaningEyebrow = 'Commercial & Residential Cleaning Across Montgomery County';

export const photos = {
  standard: { id: 'standard-cleaning', alt: 'Professional cleaner wiping a bright residential kitchen counter' },
  deep: { id: 'deep-cleaning', alt: 'Professional cleaner carefully detailing a modern bathroom' },
  recurring: { id: 'recurring-cleaning', alt: 'Cleaner maintaining a bright and comfortable living room' },
  vacationRental: { id: 'vacation-rental-cleaning', alt: 'Professional cleaner refreshing a bright furnished vacation rental bedroom between guest stays' },
  move: { id: 'move-cleaning', alt: 'Professional cleaner preparing an empty home for move-in' },
  specialty: { id: 'specialty-cleaning', alt: 'Detailed residential cleaning supplies beside a polished kitchen appliance' },
};

export const commercialServicePhotos = {
  standard: { id: 'commercial-standard-cleaning', alt: 'Cleaner wiping a table in an office conference room' },
  deep: { id: 'commercial-deep-cleaning', alt: 'Cleaner scrubbing tile grout in a commercial washroom' },
  recurring: { id: 'commercial-recurring-cleaning', alt: 'Cleaner vacuuming carpet between office workstations' },
};

export const cleaningCategories = [
  {
    id: 'standard',
    name: 'Standard Cleaning',
    description: 'Routine cleaning for homes and businesses, including everyday care for the rooms and surfaces you use most.',
    photo: commercialServicePhotos.standard,
    prices: [{ label: 'Property Size & Condition', amount: '$179+' }],
    heroPricing: { emphasis: 'Starting at $179+.', note: '' },
  },
  {
    id: 'deep',
    name: 'Deep Cleaning',
    description: 'A detailed clean for buildup and overlooked surfaces in homes and commercial spaces.',
    photo: commercialServicePhotos.deep,
    prices: [{ label: 'Level of Buildup', amount: '$259+' }],
    heroPricing: { emphasis: 'Starting at $259+.', note: '' },
  },
  {
    id: 'recurring',
    name: 'Recurring Cleaning',
    description: 'Regular cleaning for homes and businesses on a schedule tailored to how your property is used.',
    photo: commercialServicePhotos.recurring,
    prices: [{ label: 'Cleaning Frequency', amount: '$149+–$169+' }],
    heroPricing: { emphasis: 'Starting at $149+.', note: 'Pricing varies by frequency.' },
  },
  {
    id: 'vacation-rental',
    name: 'Airbnb & Vacation Rental Cleaning',
    description: 'Between-stay cleaning for individually hosted homes and professionally managed vacation rentals.',
    photo: photos.vacationRental,
    prices: [{ label: 'Rental Size & Turnover Timing', amount: '$169+' }],
    heroPricing: { emphasis: 'Starting at $169+.', note: '' },
  },
  {
    id: 'move',
    name: 'Move-In & Move-Out Cleaning',
    description: 'Detailed cleaning for empty or nearly empty homes and business spaces before keys change hands.',
    photo: photos.move,
    prices: [{ label: 'Move-In / Move-Out', amount: '$289+ / $319+' }],
    heroPricing: { emphasis: 'Move-In starts at $289+; Move-Out starts at $319+.', note: '' },
  },
  {
    id: 'specialty',
    name: 'Specialty Cleaning',
    description: 'Quote-based cleaning add-ons for homes and businesses, with each task confirmed in advance.',
    photo: photos.specialty,
    prices: [{ label: 'Type of Cleaning', amount: 'Varies' }],
    heroPricing: null,
  },
] as const;

const enabledServices = new Set(site.serviceAreas.flatMap(area => area.services));
export const displayedCategories = cleaningCategories.filter(category => enabledServices.has(category.id));

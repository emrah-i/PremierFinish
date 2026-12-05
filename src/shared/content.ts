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
export const disclosureVersion = 'estimate-intake-v1';
export const disclosure = `By submitting this form, you authorize ${site.businessName} to contact you by phone or email about your cleaning estimate.`;
export const contactDisclosureVersion = 'contact-message-intake-v1';
export const contactDisclosure = `By submitting this form, you authorize ${site.businessName} to contact you by phone or email about your message.`;
export const marketingConsentVersion = 'marketing-email-v1';
export const marketingConsentText = `I agree to receive marketing emails from ${site.businessName}`;

export const photos = {
  standard: { id: 'standard-cleaning', alt: 'Professional cleaner wiping a bright residential kitchen counter' },
  deep: { id: 'deep-cleaning', alt: 'Professional cleaner carefully detailing a modern bathroom' },
  recurring: { id: 'recurring-cleaning', alt: 'Cleaner maintaining a bright and comfortable living room' },
  vacationRental: { id: 'vacation-rental-cleaning', alt: 'Professional cleaner refreshing a bright furnished vacation rental bedroom between guest stays' },
  move: { id: 'move-cleaning', alt: 'Professional cleaner preparing an empty home for move-in' },
  specialty: { id: 'specialty-cleaning', alt: 'Detailed residential cleaning supplies beside a polished kitchen appliance' },
};

export const cleaningCategories = [
  {
    id: 'standard',
    name: 'Standard Cleaning',
    description: 'Routine residential cleaning that keeps kitchens, bathrooms, bedrooms, and living areas comfortably maintained.',
    photo: photos.standard,
    prices: [{ label: 'Standard Cleaning', amount: '$179+' }],
    heroPricing: { emphasis: 'Starting at $179+.', note: '' },
  },
  {
    id: 'deep',
    name: 'Deep Cleaning',
    description: 'A more detailed top-to-bottom reset for buildup, overlooked surfaces, and homes that need extra attention.',
    photo: photos.deep,
    prices: [{ label: 'Deep Cleaning', amount: '$259+' }],
    heroPricing: { emphasis: 'Starting at $259+.', note: '' },
  },
  {
    id: 'recurring',
    name: 'Recurring Cleaning',
    description: 'Weekly, bi-weekly, or monthly visits built around your household and the rhythm of everyday life.',
    photo: photos.recurring,
    prices: [{ label: 'Weekly / Biweekly / Monthly', amount: '$149+–$169+' }],
    heroPricing: { emphasis: 'Starting at $149+.', note: 'Pricing varies by frequency.' },
  },
  {
    id: 'vacation-rental',
    name: 'Airbnb & Vacation Rental Cleaning',
    description: 'Between-stay cleaning that helps hosts prepare furnished rentals for arriving guests.',
    photo: photos.vacationRental,
    prices: [{ label: 'Airbnb / Rental Turnover', amount: '$169+' }],
    heroPricing: { emphasis: 'Starting at $169+.', note: '' },
  },
  {
    id: 'move',
    name: 'Move-In & Move-Out Cleaning',
    description: 'Detailed cleaning for empty or nearly empty homes before keys change hands.',
    photo: photos.move,
    prices: [{ label: 'Move-In / Move-Out', amount: '$289+ / $319+' }],
    heroPricing: { emphasis: 'Move-In starts at $289+; Move-Out starts at $319+.', note: '' },
  },
  {
    id: 'specialty',
    name: 'Specialty Cleaning',
    description: 'Quote-dependent extras for the tasks that fall outside a standard visit.',
    photo: photos.specialty,
    prices: [],
    heroPricing: null,
  },
] as const;

const enabledServices = new Set(site.serviceAreas.flatMap(area => area.services));
export const displayedCategories = cleaningCategories.filter(category => enabledServices.has(category.id));

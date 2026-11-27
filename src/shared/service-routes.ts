import { displayedCategories } from './content';

const routeSlugs = {
  standard: 'standard-cleaning',
  deep: 'deep-cleaning',
  recurring: 'recurring-cleaning',
  move: 'move-in-move-out-cleaning',
  specialty: 'specialty-cleaning-add-ons',
} as const;

export function serviceHref(id: keyof typeof routeSlugs) {
  return `/services/${routeSlugs[id]}` as const;
}

const serviceDetails = {
  standard: {
    navLabel: 'Standard Cleaning',
    pageTitle: 'Standard House Cleaning in Montgomery County, MD',
    metaDescription: 'Request routine residential cleaning in Montgomery County, Maryland, for kitchens, bathrooms, bedrooms, floors, and everyday living areas.',
    summary: 'A dependable routine clean for the rooms and surfaces your household uses most.',
    highlights: [
      { title: 'Kitchen Care', description: 'Wipe accessible counters and appliance exteriors, clean the sink, and finish the floor so the kitchen feels ready for daily life.' },
      { title: 'Bathroom Refresh', description: 'Clean sinks, counters, mirrors, toilets, tubs, and showers with attention to frequently touched surfaces.' },
      { title: 'Bedrooms and Living Areas', description: 'Dust accessible surfaces, tidy the room presentation, and vacuum or mop appropriate floors.' },
      { title: 'Floors Throughout the Home', description: 'Vacuum carpet and rugs and mop hard flooring with methods suited to the visible surface.' },
      { title: 'High-Touch Details', description: 'Give routine attention to common touchpoints such as handles, switches, and reachable fixtures.' },
      { title: 'A Plan That Fits the Home', description: 'Tell us which rooms matter most so the booking request reflects your priorities before a visit is confirmed.' },
    ],
    faqs: [
      ['What is included in a standard cleaning?', 'A standard visit focuses on routine dusting, wiping, bathroom and kitchen surfaces, vacuuming, and mopping in the agreed areas. We confirm the exact checklist before scheduling.'],
      ['Is standard cleaning right for a first visit?', 'It can be when a home has been maintained regularly. If there is significant buildup or many detail tasks, a deep cleaning may be the better starting point.'],
      ['Do I need to be home?', 'Not necessarily. Access arrangements are confirmed directly with you before the visit.'],
      ['Do you clean every room?', 'Your request can include the whole home or selected rooms. Share any rooms to exclude or prioritize when we follow up.'],
      ['How is pricing determined?', 'Pricing depends on the home’s size, current condition, requested rooms, and any add-ons. We review those details before confirming a quote.'],
    ],
  },
  deep: {
    navLabel: 'Deep Cleaning',
    pageTitle: 'Deep House Cleaning in Montgomery County, MD',
    metaDescription: 'Request detailed deep cleaning in Montgomery County, Maryland, for buildup, overlooked surfaces, kitchens, bathrooms, trim, and fixtures.',
    summary: 'A detailed reset for homes that need more time and attention than a routine visit.',
    highlights: [
      { title: 'Detailed Kitchen Cleaning', description: 'Spend additional time on buildup around fixtures, appliance exteriors, cabinet fronts, backsplashes, and reachable edges.' },
      { title: 'Bathroom Detail Work', description: 'Address soap residue, fixtures, shower and tub surfaces, toilets, mirrors, and frequently missed corners.' },
      { title: 'Baseboards and Trim', description: 'Clean reachable baseboards, trim, doors, and frames where dust and marks tend to collect.' },
      { title: 'Fixtures and Reachable Details', description: 'Dust accessible light fixtures, vents, ledges, and other surfaces that are often skipped during routine upkeep.' },
      { title: 'Built-Up Dust and Debris', description: 'Give extra attention to edges, corners, and accessible areas around furniture where dust settles.' },
      { title: 'Room-by-Room Priorities', description: 'Use the follow-up conversation to identify the rooms and details that need the most attention.' },
    ],
    faqs: [
      ['How is deep cleaning different from standard cleaning?', 'Deep cleaning allows more time for buildup, trim, edges, fixtures, and other detail work. Standard cleaning is designed for ongoing maintenance.'],
      ['Should I book a deep clean before recurring service?', 'A deep clean is often helpful when the home has not been professionally cleaned recently, but the right starting service depends on its current condition.'],
      ['Are inside appliances included?', 'Inside-oven and inside-refrigerator cleaning are add-ons and should be requested in advance.'],
      ['Can I choose specific rooms for a deep clean?', 'Yes. Tell us which rooms or problem areas matter most and we will review the scope before confirming the visit.'],
      ['How long will a deep cleaning take?', 'Timing depends on size, condition, access, and requested detail work. We discuss the expected scope after reviewing your request.'],
    ],
  },
  recurring: {
    navLabel: 'Recurring Cleaning',
    pageTitle: 'Recurring House Cleaning in Montgomery County, MD',
    metaDescription: 'Request weekly, bi-weekly, or monthly residential cleaning in Montgomery County, Maryland, with a consistent plan for your household.',
    summary: 'Keep home care manageable with weekly, bi-weekly, or monthly visits.',
    highlights: [
      { title: 'Weekly Cleaning', description: 'Frequent maintenance for active homes, busy schedules, and households that prefer a consistently refreshed space.' },
      { title: 'Bi-Weekly Cleaning', description: 'A popular rhythm for keeping routine dust, kitchen use, bathrooms, and floors under control.' },
      { title: 'Monthly Cleaning', description: 'Periodic professional maintenance for homes that need support with larger routine tasks.' },
      { title: 'Consistent Priorities', description: 'Set the core rooms and tasks that should receive attention at each scheduled visit.' },
      { title: 'Evolving Household Needs', description: 'Let us know when an upcoming visit needs a different emphasis or a quote-dependent add-on.' },
      { title: 'Simpler Home Maintenance', description: 'Use a regular cadence to prevent everyday cleaning tasks from becoming a larger reset.' },
    ],
    faqs: [
      ['Which frequency should I choose?', 'Weekly service suits higher-use homes, bi-weekly service balances consistency and flexibility, and monthly service provides periodic support. We can discuss the best fit.'],
      ['Will every visit have the same checklist?', 'Recurring service begins with an agreed core plan. Priorities can be discussed when household needs change.'],
      ['Do recurring visits include deep-cleaning tasks?', 'Recurring service is routine maintenance. Detail tasks or add-ons may require more time and should be requested before the visit.'],
      ['Can I change my frequency later?', 'Frequency changes depend on availability and can be discussed with the team.'],
      ['Is a first deep clean required?', 'Not automatically. We review the home’s condition and your goals before recommending the best starting service.'],
    ],
  },
  move: {
    navLabel: 'Move-In & Move-Out',
    pageTitle: 'Move-In & Move-Out Cleaning in Montgomery County, MD',
    metaDescription: 'Request move-in or move-out cleaning for empty and nearly empty homes throughout Montgomery County, Maryland.',
    summary: 'Prepare an empty or nearly empty home for the next set of keys.',
    highlights: [
      { title: 'Empty-Home Surface Cleaning', description: 'Clean accessible counters, shelves, fixtures, and surfaces without everyday belongings in the way.' },
      { title: 'Kitchen Reset', description: 'Address counters, sink, backsplash, appliance exteriors, cabinet fronts, and floors before move day.' },
      { title: 'Bathroom Cleaning', description: 'Clean toilets, tubs, showers, sinks, counters, mirrors, fixtures, and bathroom floors.' },
      { title: 'Closets and Storage Areas', description: 'Wipe reachable shelving and vacuum or mop accessible closet and storage floors when included in the scope.' },
      { title: 'Floors and Final Details', description: 'Vacuum and mop the agreed rooms, with attention to edges and visible debris left after moving.' },
      { title: 'Optional Interior Add-Ons', description: 'Request inside cabinets, oven, refrigerator, or interior windows so they can be included in the quote.' },
    ],
    faqs: [
      ['Does the home need to be empty?', 'The service works best when the property is empty or nearly empty. Tell us what furniture or belongings will remain.'],
      ['Are inside cabinets included?', 'Inside-cabinet cleaning is an add-on and must be included in the confirmed scope.'],
      ['Can I request inside appliance cleaning?', 'Yes. Inside-oven and inside-refrigerator cleaning are quote-dependent add-ons.'],
      ['Can cleaning happen on the same day as the move?', 'Possibly, depending on availability and when movers finish. Share your timing so we can discuss a realistic window.'],
      ['Does a booking request guarantee my date?', 'No. The request starts the conversation. The date and scope are confirmed directly with you after availability is reviewed.'],
    ],
  },
  specialty: {
    navLabel: 'Specialty & Add-Ons',
    pageTitle: 'Specialty Cleaning and Add-Ons in Montgomery County, MD',
    metaDescription: 'Request residential cleaning add-ons in Montgomery County, including inside appliances, interior windows, cabinets, blinds, baseboards, and linen changes.',
    summary: 'Add focused tasks to a cleaning visit when the usual checklist is not enough.',
    highlights: [
      { title: 'Inside Oven', description: 'Request additional time for accessible interior oven surfaces and racks.' },
      { title: 'Inside Refrigerator', description: 'Arrange interior refrigerator cleaning after food and personal items have been removed as discussed.' },
      { title: 'Interior Windows', description: 'Request accessible interior glass, sills, and frames, subject to window type and safe reach.' },
      { title: 'Inside Cabinets', description: 'Add empty or cleared cabinet interiors to a deep or move-related cleaning scope.' },
      { title: 'Blinds and Detailed Baseboards', description: 'Request extra detail time for accessible blinds, baseboards, doors, and trim.' },
      { title: 'Linen Changes', description: 'Add bed-linen changes when clean replacement linens are left ready for the visit.' },
    ],
    faqs: [
      ['Can I book an add-on by itself?', 'Some tasks may be available on their own while others are best paired with a cleaning visit. Send the request and we will review the scope.'],
      ['Are add-ons included in standard cleaning?', 'No. Add-ons require additional time and must be listed in the confirmed quote.'],
      ['Do I need to prepare appliances or cabinets?', 'Yes. Food, dishes, shelf liners, and personal items should be removed as agreed before interior cleaning begins.'],
      ['Do you clean exterior windows?', 'This page covers accessible interior windows. Describe any other window request so we can confirm whether it fits the available service.'],
      ['Are specialty services priced online?', 'No. Pricing is quote-dependent because access, size, condition, and the requested task can vary substantially.'],
    ],
  },
} as const;

export const serviceRoutes = displayedCategories.map(category => ({
  ...category,
  ...serviceDetails[category.id],
  href: serviceHref(category.id),
}));

export type ServiceRoute = (typeof serviceRoutes)[number];

export function findServiceRoute(path: string) {
  return serviceRoutes.find(service => service.href === path);
}

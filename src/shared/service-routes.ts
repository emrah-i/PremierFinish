import { displayedCategories } from './content';

const routeSlugs = {
  standard: 'standard-cleaning',
  deep: 'deep-cleaning',
  recurring: 'recurring-cleaning',
  'vacation-rental': 'airbnb-vacation-rental-cleaning',
  move: 'move-in-move-out-cleaning',
  specialty: 'specialty-cleaning',
} as const;

export function serviceHref(id: keyof typeof routeSlugs) {
  return `/services/${routeSlugs[id]}` as const;
}

const serviceDetails = {
  standard: {
    navLabel: 'Standard Cleaning',
    pageTitle: 'Standard House Cleaning in Montgomery County, MD',
    metaDescription: 'Request routine residential cleaning in Montgomery County, MD, for kitchens, bathrooms, bedrooms, floors, and everyday living areas.',
    summary: 'A dependable routine clean for the rooms and surfaces your household uses most.',
    introduction: [
      'Standard cleaning is a professional house cleaning service that focuses on maintaining the cleanliness of your everyday living spaces. It addresses common household dust, dirt, and mess throughout kitchens, bathrooms, bedrooms, and living areas. From dusting furniture and wiping countertops to cleaning bathroom fixtures, vacuuming carpets, and mopping floors, standard cleaning covers the essential tasks that keep your home clean, comfortable, and presentable.',
      "Our standard house cleaning services in Montgomery County, MD, are ideal for homes that are regularly maintained but could benefit from professional attention. Whether you live in a single-family home, apartment, or condominium, standard cleaning is a practical option for keeping up with household chores. It's also a great choice if you're looking for a one-time house cleaning before welcoming guests or simply want to spend less of your free time cleaning.",
    ],
    audience: ['Busy professionals', 'Working families', 'Apartment and condo residents', 'Well-maintained homes', 'Households expecting guests'],
    relatedServices: [
      { question: 'Need a more thorough clean?', description: 'Address stubborn dirt and accumulated buildup.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Want regularly scheduled cleaning?', description: 'Maintain a clean home with ongoing visits.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Managing a vacation rental?', description: 'Prepare your property for incoming guests.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Moving into or out of a home?', description: 'Prepare your property for its next occupants.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
      { question: 'Need help with specific tasks?', description: 'Get extra attention for appliances, interior windows, and more.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
    highlights: [
      { title: 'Kitchen Care', description: 'Wipe accessible counters and appliance exteriors, clean the sink, and finish the floor so the kitchen feels ready for daily life.' },
      { title: 'Bathroom Refresh', description: 'Clean sinks, counters, mirrors, toilets, tubs, and showers with attention to frequently touched surfaces.' },
      { title: 'Bedrooms and Living Areas', description: 'Dust accessible surfaces, tidy the room presentation, and vacuum or mop appropriate floors.' },
      { title: 'Basement Cleaning', description: 'Request cleaning for accessible basement areas when you book or ask for an estimate.' },
      { title: 'High-Touch Details', description: 'Give routine attention to common touchpoints such as handles, switches, and reachable fixtures.' },
      { title: 'A Plan That Fits the Home', description: 'Tell us which rooms matter most when you book online or request an estimate.' },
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
    metaDescription: 'Request detailed deep cleaning in Montgomery County, MD, for buildup, overlooked surfaces, kitchens, bathrooms, trim, and fixtures.',
    summary: 'A detailed reset for homes that need more time and attention than a routine visit.',
    introduction: [
      'Deep cleaning is a more thorough house cleaning service that goes beyond routine maintenance to tackle accumulated dust, grease, dirt, and grime. While standard cleaning focuses on frequently used surfaces, deep cleaning provides additional attention to areas that are often overlooked, such as baseboards, corners, bathroom fixtures, and hard-to-reach surfaces. It helps address stubborn buildup that develops over time and requires more detailed cleaning.',
      "Our deep house cleaning services in Montgomery County, MD, are ideal for homes that haven't been professionally cleaned in a while, need a seasonal refresh, or require extra attention before a special occasion. Deep cleaning is also a great starting point for customers looking to establish a recurring cleaning schedule. By addressing existing buildup first, subsequent cleaning visits can focus on maintaining your home's cleanliness rather than catching up on neglected areas.",
    ],
    audience: ['First-time cleaning customers', 'Homes with accumulated grime', 'Households preparing for events', 'Homes needing seasonal cleaning', 'Customers starting recurring service'],
    relatedServices: [
      { question: 'Only need everyday cleaning?', description: "Maintain your home's regularly used spaces.", label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Want to maintain your freshly cleaned home?', description: 'Keep dirt and dust manageable with regular visits.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Preparing for incoming guests?', description: 'Refresh your short-term rental between stays.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Planning an upcoming move?', description: 'Get your property ready for a change in occupancy.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
      { question: 'Need specific areas cleaned?', description: 'Focus on individual appliances and household tasks.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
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
    pageTitle: 'Recurring Cleaning for Homes in Montgomery County, MD',
    metaDescription: 'Request weekly, bi-weekly, or monthly residential cleaning in Montgomery County, MD, with a consistent plan for your household.',
    summary: 'Keep home care manageable with weekly, bi-weekly, or monthly visits.',
    introduction: [
      'Recurring cleaning is a residential cleaning service that keeps your home consistently clean through regularly scheduled professional visits. Rather than waiting until dust, dirt, and household mess accumulate, recurring cleaning establishes a reliable routine for maintaining your kitchen, bathrooms, bedrooms, floors, and living areas. Regular cleaning helps keep everyday household chores manageable while reducing the need for more intensive cleaning over time.',
      "Our recurring house cleaning services in Montgomery County, MD, are designed around your household's lifestyle, cleaning needs, and preferred frequency. Whether you're balancing work and family responsibilities, managing a household with children or pets, or simply prefer a professionally maintained home, scheduled cleaning takes one more responsibility off your plate. It's a convenient solution for homeowners and renters who want consistent home cleanliness without having to arrange a separate appointment every time.",
    ],
    audience: ['Families with children', 'Working professionals', 'Households with pets', 'Individuals needing cleaning assistance', 'Homeowners seeking consistent upkeep'],
    relatedServices: [
      { question: 'Only need a one-time cleaning?', description: 'Refresh your home without an ongoing schedule.', label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Does your home need a fresh start?', description: 'Address existing buildup before starting regular visits.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Managing frequent guest turnovers?', description: 'Keep your rental property ready for each reservation.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Planning to relocate?', description: 'Prepare your current or future home for moving day.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
      { question: 'Need additional cleaning tasks?', description: 'Customize your cleaning with targeted services.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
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
  'vacation-rental': {
    navLabel: 'Airbnb & Vacation Rentals',
    pageTitle: 'Airbnb & Vacation Rental Cleaning in Montgomery County, MD',
    metaDescription: 'Request between-stay Airbnb and vacation rental cleaning in Montgomery County, MD, for kitchens, bathrooms, bedrooms, living areas, and floors.',
    summary: 'Prepare a furnished short-term rental for the next arrival with a clear between-stay cleaning plan.',
    introduction: [
      'Airbnb and vacation rental cleaning is a professional turnover cleaning service designed to prepare short-term rental properties for incoming guests. Unlike traditional house cleaning, vacation rental cleaning focuses on restoring the property to a clean, presentable, and welcoming condition between reservations. This includes refreshing bedrooms, cleaning kitchens and bathrooms, removing everyday dirt and mess left by previous guests, and paying attention to the details that contribute to a positive guest experience.',
      'Our Airbnb and vacation rental cleaning services in Montgomery County, MD, help Airbnb hosts, Vrbo property owners, and short-term rental property managers maintain consistent cleaning standards across guest stays. Whether you manage a single rental property or multiple accommodations, professional turnover cleaning helps simplify property management and reduce the workload between check-outs and check-ins. Cleaning can be coordinated around your reservation schedule and property requirements to help ensure your rental is ready for its next guests.',
    ],
    audience: ['Airbnb and Vrbo hosts', 'Vacation rental owners', 'Short-term rental property managers', 'Hosts with frequent guest turnovers'],
    relatedServices: [
      { question: 'Need cleaning for your own home?', description: 'Keep your personal living space fresh and comfortable.', label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Does your rental need a thorough refresh?', description: 'Address accumulated grime and overlooked areas.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Need regularly scheduled house cleaning?', description: 'Maintain your residence with ongoing cleaning visits.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Preparing for long-term tenants?', description: 'Get your rental ready for a change in occupancy.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
      { question: 'Need extra attention between stays?', description: 'Address refrigerators, interior windows, and specific cleaning tasks.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
    highlights: [
      { title: 'Between-Stay Reset', description: 'Refresh agreed rooms and surfaces after one reservation and before the next guest arrives.' },
      { title: 'Kitchen Cleaning', description: 'Clean accessible counters, sink, backsplash, appliance exteriors, cabinet fronts, and the kitchen floor.' },
      { title: 'Bathroom Refresh', description: 'Clean toilets, tubs, showers, sinks, counters, mirrors, fixtures, and bathroom floors.' },
      { title: 'Bedrooms and Living Areas', description: 'Dust accessible surfaces and tidy bedrooms and living areas. Ask about including a basement in your cleaning plan.' },
      { title: 'High-Touch Details', description: 'Give attention to common touchpoints such as handles, switches, and reachable fixtures in the agreed scope.' },
      { title: 'Optional Linen Changes', description: 'Request bed-linen changes in advance when clean replacement linens will be left ready at the property.' },
    ],
    faqs: [
      ['What is included in vacation rental cleaning?', 'The agreed plan can cover routine cleaning of kitchens, bathrooms, bedrooms, living areas, floors, and high-touch surfaces between stays. We confirm the exact checklist before scheduling.'],
      ['Do you provide laundry or restocking?', 'Laundry, supply restocking, inventory checks, and damage reporting are not included in the standard cleaning scope. Describe any additional request so we can confirm whether it is available.'],
      ['Can you change the bed linens?', 'Linen changes can be requested when clean replacement linens are left ready at the property. Include the number of beds and instructions when requesting an estimate.'],
      ['Can you clean on the same day guests leave?', 'Possibly, depending on availability, property access, the confirmed scope, and the time between reservations. Share the checkout and arrival windows when you contact us.'],
      ['How is vacation rental cleaning priced?', 'Pricing depends on the property size, condition, requested rooms, timing, and any approved add-ons. We review those details before confirming a quote.'],
    ],
  },
  move: {
    navLabel: 'Move-In & Move-Out',
    pageTitle: 'Move-In & Move-Out Cleaning in Montgomery County, MD',
    metaDescription: 'Request move-in or move-out cleaning for empty and nearly empty homes throughout Montgomery County, MD.',
    summary: 'Prepare an empty or nearly empty home for the next set of keys.',
    introduction: [
      'Move-in and move-out cleaning is a comprehensive residential cleaning service designed to prepare a property before or after a change in occupancy. Unlike everyday house cleaning, this service focuses on removing dirt, dust, grime, and residue left behind by previous occupants or the moving process. With furniture and personal belongings often removed, additional attention can be given to accessible surfaces, floors, kitchens, bathrooms, and areas that are normally difficult to reach.',
      "Our move-in and move-out cleaning services in Montgomery County, MD, are designed for homeowners, renters, landlords, and property managers preparing for a property transition. Whether you're moving into a newly purchased home, vacating an apartment, preparing a house for sale, or getting a rental property ready for new tenants, professional moving cleaning helps simplify the process. It allows you to focus on packing, unpacking, and settling into your new home without the added responsibility of thoroughly cleaning the property yourself.",
    ],
    audience: ['Renters moving out', 'New homeowners', 'Homeowners preparing to sell', 'Landlords welcoming new tenants', 'Property managers'],
    relatedServices: [
      { question: 'Already settled into your home?', description: 'Maintain your living space with everyday cleaning.', label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Need a thorough clean without moving?', description: 'Refresh your home by addressing accumulated buildup.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Want to keep your new home clean?', description: 'Establish a regular cleaning routine.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Preparing a short-term rental?', description: 'Keep your property guest-ready between reservations.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Need specific tasks completed?', description: 'Arrange targeted cleaning for appliances and other areas.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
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
      ['How do I confirm my cleaning date?', 'Use Book a Cleaning to check available dates and confirm through BookingKoala. An estimate request starts a conversation about the scope and quote.'],
    ],
  },
  specialty: {
    navLabel: 'Specialty Cleaning',
    pageTitle: 'Specialty Cleaning in Montgomery County, MD',
    metaDescription: 'Request residential cleaning add-ons in Montgomery County, including inside appliances, interior windows, cabinets, blinds, baseboards, and linen changes.',
    summary: 'Add focused tasks to a cleaning visit when the usual checklist is not enough.',
    introduction: [
      'Specialty cleaning is a targeted residential cleaning service that focuses on specific household tasks that may fall outside the scope of standard or recurring house cleaning. Rather than cleaning the entire home, specialty cleaning provides additional attention to individual areas and time-consuming chores, such as refrigerator and oven interior cleaning, interior window cleaning, and other designated household cleaning tasks. It offers a flexible way to address specific cleaning needs without necessarily requiring a more comprehensive whole-home cleaning service.',
      "Our specialty cleaning services in Montgomery County, MD, are ideal for homeowners and renters who need assistance with particular household chores or want to customize their professional cleaning experience. Whether your refrigerator or oven needs a thorough refresh, interior windows need attention, or certain areas of your home require additional cleaning, specialty cleaning helps address those priorities. Depending on your cleaning needs, specialty tasks can complement other residential cleaning services or provide focused assistance where it's needed most.",
    ],
    audience: ['Households needing appliance cleaning', 'Individuals needing interior appliance cleaning', 'Customers requesting cleaning add-ons', 'Homes with specific cleaning needs'],
    relatedServices: [
      { question: 'Need your entire home cleaned?', description: 'Address everyday mess throughout your living spaces.', label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Dealing with widespread dirt and buildup?', description: 'Get a more comprehensive, detailed house cleaning.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Need ongoing household cleaning?', description: 'Maintain your home through scheduled cleaning visits.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Managing a short-term rental?', description: 'Prepare your property for incoming guests.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Getting ready to move?', description: 'Prepare your home for a change in occupancy.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
    ],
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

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
    pageTitle: 'Standard House & Office Cleaning in Montgomery County, MD',
    metaDescription: 'Standard cleaning for homes and offices in Montgomery County, MD. Routine dusting, kitchens, bathrooms, and floors. Request a FREE estimate.',
    summary: 'Routine cleaning for homes and businesses, tailored to the spaces used most.',
    introduction: [
      'Standard cleaning keeps well-maintained homes and businesses in Montgomery County, MD, presentable between deeper cleans. At home, that can mean dusting, wiping kitchen surfaces, and cleaning bathrooms. At work, it can mean reception floors, breakroom counters, and shared restrooms.',
      'Tell us which areas need the most attention, such as a busy entrance, and which rooms we can skip. For offices, let us know when shared spaces like the breakroom are free.',
      'Before scheduling, note restricted rooms, delicate surfaces, or areas where people or pets will be during the visit. We’ll agree on where the cleaner can work and how to enter the property.',
      'Mention accumulated buildup or individual tasks such as the inside of an appliance. We can discuss whether a deep cleaning or an approved add-on is a better fit for those priorities.',
    ],
    audience: ['Households', 'Apartment and condo residents', 'Offices and professional spaces', 'Property managers', 'Regularly maintained spaces'],
    relatedServices: [
      { question: 'Need a more thorough clean?', description: 'Address stubborn dirt and accumulated buildup.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Want regularly scheduled cleaning?', description: 'Maintain a clean home with ongoing visits.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Managing a vacation rental?', description: 'Prepare your property for incoming guests.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Moving into or out of a home?', description: 'Prepare your property for its next occupants.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
      { question: 'Need help with specific tasks?', description: 'Get extra attention for appliances, interior windows, and more.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
    highlights: [
      { title: 'Kitchens and Breakrooms', description: 'Wipe accessible counters and appliance exteriors, clean the sinks, and finish agreed floors in home kitchens or workplace breakrooms.' },
      { title: 'Bathrooms and Restrooms', description: 'Clean approved sinks, counters, mirrors, and toilets. Tubs and showers can be included where they are part of the agreed scope.' },
      { title: 'Living Areas and Workspaces', description: 'Dust reachable surfaces and vacuum or mop agreed floors in bedrooms, family rooms, offices, or reception areas.' },
      { title: 'Basements and Lower Levels', description: 'Ask about cleaning accessible finished basements or lower-level rooms and halls at your property.' },
      { title: 'High-Touch Details', description: 'Give routine attention to agreed handles, switches, and other reachable touchpoints in homes and businesses.' },
      { title: 'A Plan That Fits the Property', description: 'Share the rooms, access instructions, and priorities that matter most so we can confirm the checklist before service.' },
    ],
    faqs: [
      ['What is included in a standard cleaning?', 'A standard visit focuses on routine dusting, wiping, bathroom and kitchen surfaces, vacuuming, and mopping in the agreed areas. We confirm the exact checklist before scheduling.'],
      ['Is standard cleaning right for a first visit?', 'It can be when a home has been maintained regularly. If there is significant buildup or many detail tasks, a deep cleaning may be the better starting point.'],
      ['Do I need to be home?', 'Not necessarily. Access arrangements are confirmed directly with you before the visit.'],
      ['Do you clean every room?', 'Your request can include the whole home or selected rooms. Share any rooms to exclude or prioritize when we follow up.'],
      ['How is pricing determined?', 'Pricing depends on the property’s size, current condition, requested areas, and any add-ons. We review those details before confirming a quote.'],
    ],
  },
  deep: {
    navLabel: 'Deep Cleaning',
    pageTitle: 'Home & Office Deep Cleaning in Montgomery County, MD',
    metaDescription: 'Deep cleaning for homes and businesses in Montgomery County, MD. We focus on buildup, baseboards, fixtures, and overlooked details. Request a FREE estimate.',
    summary: 'Extra time for buildup and areas that need more attention in homes or businesses.',
    introduction: [
      'Deep cleaning tackles buildup and reachable details that routine visits can miss in Montgomery County homes and businesses. Think baseboards and ledges at home, or floor edges and fixtures in a workplace breakroom.',
      'A deeper visit can make sense after a long gap between cleanings, before an event, or before starting a regular schedule. Show us where buildup is most noticeable and which areas you want done first.',
      'Tell us which spaces will be empty, which surfaces need special care, and what we can reach around furniture or fixtures. That helps us confirm the scope and allow enough time for your priorities.',
      'Individual tasks such as cleaning inside an oven or refrigerator can be discussed separately. We confirm those items and any access requirements in advance so you know which details the visit covers.',
    ],
    audience: ['First-time cleaning customers', 'Homes with accumulated grime', 'Businesses preparing for events', 'Properties needing detail work', 'Customers starting recurring service'],
    relatedServices: [
      { question: 'Only need everyday cleaning?', description: "Maintain your home's regularly used spaces.", label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Want to maintain your freshly cleaned home?', description: 'Keep dirt and dust manageable with regular visits.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Preparing for incoming guests?', description: 'Refresh your short-term rental between stays.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Planning an upcoming move?', description: 'Get your property ready for a change in occupancy.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
      { question: 'Need specific areas cleaned?', description: 'Focus on individual appliances and household tasks.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
    highlights: [
      { title: 'Kitchen and Breakroom Detail', description: 'Address buildup on agreed fixtures, appliance exteriors, cabinet fronts, backsplashes, and reachable edges in home kitchens or staff breakrooms.' },
      { title: 'Bathroom and Restroom Detail', description: 'Give extra attention to fixtures, mirrors, edges, and soap residue in agreed bathrooms and shared restrooms. Tubs and showers can be included where applicable.' },
      { title: 'Baseboards and Trim', description: 'Clean reachable baseboards, trim, doors, and frames where dust and marks collect in rooms and corridors.' },
      { title: 'Fixtures and Reachable Details', description: 'Dust accessible fixtures, vents, ledges, and other overlooked surfaces in homes and workplaces.' },
      { title: 'Built-Up Dust and Debris', description: 'Spend extra time on agreed floor edges, corners, and accessible areas around household or office furniture.' },
      { title: 'Room-by-Room Priorities', description: 'Identify the rooms or work areas that need the most attention and confirm which details or separately quoted add-ons belong in the visit.' },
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
    pageTitle: 'Recurring Home & Office Cleaning in Montgomery County, MD',
    metaDescription: 'Recurring cleaning for homes and businesses in Montgomery County, MD, with a visit schedule and checklist built around your property. Request a FREE estimate.',
    summary: 'Regular cleaning for homes and businesses on a schedule tailored to the property.',
    introduction: [
      'Recurring cleaning maintains your Montgomery County home or business on an agreed schedule. Start with the rooms and tasks you want covered every visit, such as kitchens, bathrooms, or staff breakrooms.',
      'Visit frequency depends on how the property is used and when it’s available. An entry that sees daily foot traffic may need more attention than a seldom-used room, and selected detail work can go on rotation.',
      'For commercial properties, request a FREE ASSESSMENT on site. We can discuss preliminary pricing at the walkthrough and agree on the price of an initial paid standard or deep cleaning before it takes place. After that visit, we send you a recurring proposal with the cleaning scope, schedule, and fixed monthly price.',
      'Before regular visits start, confirm entry and lockup instructions, room availability, and any areas we should leave alone. We can review the plan with you when occupancy or priorities change.',
    ],
    audience: ['Homeowners and renters', 'Offices and businesses', 'Property managers', 'Spaces with regular foot traffic', 'Customers who need consistent upkeep'],
    relatedServices: [
      { question: 'Only need a one-time cleaning?', description: 'Refresh your home without an ongoing schedule.', label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Does your home need a fresh start?', description: 'Address existing buildup before starting regular visits.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Managing frequent guest turnovers?', description: 'Keep your rental property ready for each reservation.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Planning to relocate?', description: 'Prepare your current or future home for moving day.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
      { question: 'Need additional cleaning tasks?', description: 'Customize your cleaning with targeted services.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
    highlights: [
      { title: 'Custom Visit Frequency', description: 'Set a cleaning schedule around household routines or how often staff, customers, and visitors use a business.' },
      { title: 'High-Traffic Areas', description: 'Prioritize busy rooms and surfaces, from home entryways and kitchens to reception floors and shared breakrooms.' },
      { title: 'Visits That Fit Your Schedule', description: 'Agree on access windows that fit household routines, property occupancy, or business hours.' },
      { title: 'Consistent Priorities', description: 'Identify the home or workplace areas that need attention every visit and which approved tasks can rotate.' },
      { title: 'Changing Property Needs', description: 'Review changing priorities, such as a room coming back into use or a higher-traffic shared area. Discuss quote-dependent add-ons separately.' },
      { title: 'Consistent Property Care', description: 'Maintain agreed floors and surfaces between visits so routine cleaning stays manageable in homes and workplaces.' },
    ],
    faqs: [
      ['Which frequency should I choose?', 'We recommend a custom frequency based on how often the property is used, which areas need care, and when the space is available.'],
      ['Will every visit have the same checklist?', 'Recurring service begins with an agreed core plan. Priorities can be discussed when the property’s needs change.'],
      ['Do recurring visits include deep-cleaning tasks?', 'Recurring service is routine maintenance. Detail tasks or add-ons may require more time and should be requested before the visit.'],
      ['Can I change my frequency later?', 'Frequency changes depend on availability and can be discussed with the team.'],
      ['Is a first deep clean required?', 'Not automatically. We review the home’s condition and your goals before recommending the best starting service.'],
    ],
  },
  'vacation-rental': {
    navLabel: 'Airbnb & Vacation Rentals',
    introductionSubject: 'Vacation Rental Turnover',
    pageTitle: 'Airbnb & Vacation Rental Cleaning in Montgomery County, MD',
    metaDescription: 'Airbnb and vacation rental turnover cleaning in Montgomery County, MD. Kitchens, bathrooms, bedrooms, and floors between stays. Request a FREE estimate.',
    summary: 'Between-stay cleaning for individual hosts and businesses managing furnished vacation rentals.',
    introduction: [
      'Airbnb and vacation rental cleaning prepares furnished Montgomery County properties for incoming guests. For hosts and property managers, the checklist can cover bedrooms, kitchens, bathrooms, floors, and living areas.',
      'Share checkout and arrival times for each unit. Flag tight turnovers, occupied rooms, and any owner’s closets or storage areas that should stay closed.',
      'Tell us in advance which beds to reset and leave clean replacement linens on site. Laundry, restocking, and inventory checks are outside the routine turnover checklist.',
      'Share entry and lockup instructions, including how to handle keys or access codes. For multiple units, confirm which are ready first and how access differs.',
      'Ask in advance if you need a deeper reset or specific detail work. We’ll confirm the scope and whether it fits before the next reservation.',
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
      { title: 'Between-Stay Reset', description: 'Refresh agreed rooms and surfaces between reservations for individually hosted rentals or professionally managed units.' },
      { title: 'Kitchen Cleaning', description: 'Clean accessible counters, sink, backsplash, appliance exteriors, cabinet fronts, and floors in rental kitchens or kitchenettes.' },
      { title: 'Bathroom Refresh', description: 'Clean agreed toilets, showers, tubs, vanities, mirrors, fixtures, and bathroom floors before the next guests arrive.' },
      { title: 'Bedrooms and Guest Areas', description: 'Dust accessible surfaces and vacuum or mop agreed guest rooms and living areas. Ask about including a basement when applicable.' },
      { title: 'High-Touch Details', description: 'Wipe agreed handles, switches, and reachable fixtures in guest rooms and shared areas included in the turnover.' },
      { title: 'Optional Linen Changes', description: 'Individual hosts and property managers can request bed-linen changes in advance and leave clean replacements ready in each unit.' },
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
    introductionSubject: 'Move-In or Move-Out Cleaning',
    pageTitle: 'Move-In & Move-Out Cleaning in Montgomery County, MD',
    metaDescription: 'Move-in and move-out cleaning in Montgomery County, MD, for homes, rentals, and vacant offices before the keys change hands. Request a FREE estimate.',
    summary: 'Prepare a vacant home or business space for its next occupants.',
    introduction: [
      'Move-in and move-out cleaning prepares a Montgomery County home, rental, or business space for its next occupants. An empty or nearly empty property gives the cleaner better access to trim, floors, fixtures, and corners.',
      'Share the handover date and specify whether you’re leaving a rental, moving into a home, or preparing an office for its next tenant. Flag high-priority spaces and anything the lease or walkthrough calls out.',
      'Before scheduling, confirm when movers will finish, when utilities will be available, and which belongings will remain. Let us know how to access the property and which rooms should be left alone.',
      'We’ll confirm the areas to clean and any separately quoted tasks, such as cabinet or appliance interiors, so the visit can fit between move day and handover.',
    ],
    audience: ['Renters moving out', 'New homeowners', 'Sellers and landlords', 'Businesses changing locations', 'Residential and commercial property managers'],
    relatedServices: [
      { question: 'Already settled into your home?', description: 'Maintain your living space with everyday cleaning.', label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Need a thorough clean without moving?', description: 'Refresh your home by addressing accumulated buildup.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Want to keep your new home clean?', description: 'Establish a regular cleaning routine.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Preparing a short-term rental?', description: 'Keep your property guest-ready between reservations.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Need specific tasks completed?', description: 'Arrange targeted cleaning for appliances and other areas.', label: 'Specialty Cleaning', href: serviceHref('specialty') },
    ],
    highlights: [
      { title: 'Vacant-Space Surface Cleaning', description: 'Clean accessible counters, shelves, and fixtures in vacant homes, rentals, and business spaces.' },
      { title: 'Kitchen and Breakroom Reset', description: 'Address agreed counters, sinks, backsplashes, appliance exteriors, cabinet fronts, and floors before turnover.' },
      { title: 'Bathrooms and Restrooms', description: 'Clean approved sinks, fixtures, mirrors, toilets, and floors. Include showers and tubs where they are part of the agreed scope.' },
      { title: 'Closets and Storage Areas', description: 'Wipe reachable shelving and vacuum or mop accessible closet and storage floors when included in the quote.' },
      { title: 'Floors and Final Details', description: 'Vacuum and mop agreed rooms in the home or workplace, with attention to reachable edges and visible debris left after moving.' },
      { title: 'Optional Interior Add-Ons', description: 'Request accessible interior glass or the insides of cabinets and approved appliances so those tasks can be included in the quote.' },
    ],
    faqs: [
      ['Does the property need to be empty?', 'The service works best when the property is empty or nearly empty. Tell us what furniture or belongings will remain.'],
      ['Are inside cabinets included?', 'Inside-cabinet cleaning is an add-on and must be included in the confirmed scope.'],
      ['Can I request inside appliance cleaning?', 'Yes. Inside-oven and inside-refrigerator cleaning are quote-dependent add-ons.'],
      ['Can cleaning happen on the same day as the move?', 'Possibly, depending on availability and when movers finish. Share your timing so we can discuss a realistic window.'],
      ['How do I confirm my cleaning date?', 'Use Book a Cleaning to check available dates and confirm through BookingKoala. An estimate request starts a conversation about the scope and quote.'],
    ],
  },
  specialty: {
    navLabel: 'Specialty Cleaning',
    pageTitle: 'Specialty Cleaning & Add-Ons in Montgomery County, MD',
    metaDescription: 'Specialty cleaning in Montgomery County, MD, for ovens, refrigerators, cabinets, blinds, and interior windows in homes and businesses. Request a FREE estimate.',
    summary: 'Add focused, quote-based tasks to cleaning for your home or business.',
    introduction: [
      'Specialty cleaning handles specific tasks in Montgomery County homes and businesses, such as reachable interior glass, cleared cabinet shelves, or appliance interiors. Each task is scoped and priced individually.',
      'Tell us how many items you want cleaned and where they are. An office might have several interior partitions, while a home might have only a few panes. Identify any film, coating, or delicate finish in advance.',
      'For refrigerator, oven, or cabinet interiors, tell us which items need attention and when they’ll be clear and accessible. We’ll confirm what to remove before the visit so we can reach the agreed surfaces.',
      'Let us know if fixtures are out of safe reach or inside a room with access restrictions. Those details help us decide what’s suitable and agree on a realistic scope.',
      'We’ll confirm whether your task can be booked on its own or should be paired with another visit, along with availability, preparation, and pricing.',
    ],
    audience: ['Households needing appliance cleaning', 'Businesses requesting targeted cleaning', 'Customers requesting cleaning add-ons', 'Property managers with specific cleaning needs'],
    relatedServices: [
      { question: 'Need your entire home cleaned?', description: 'Address everyday mess throughout your living spaces.', label: 'Standard Cleaning', href: serviceHref('standard') },
      { question: 'Dealing with widespread dirt and buildup?', description: 'Get a more comprehensive, detailed house cleaning.', label: 'Deep Cleaning', href: serviceHref('deep') },
      { question: 'Need ongoing household cleaning?', description: 'Maintain your home through scheduled cleaning visits.', label: 'Recurring Cleaning', href: serviceHref('recurring') },
      { question: 'Managing a short-term rental?', description: 'Prepare your property for incoming guests.', label: 'Airbnb & Vacation Rental Cleaning', href: serviceHref('vacation-rental') },
      { question: 'Getting ready to move?', description: 'Prepare your home for a change in occupancy.', label: 'Move-In & Move-Out Cleaning', href: serviceHref('move') },
    ],
    highlights: [
      { title: 'Inside Oven', description: 'Ask about extra time for accessible oven interiors and racks in a home kitchen or approved staff kitchen.' },
      { title: 'Inside Refrigerator', description: 'Request interior cleaning for a home or staff refrigerator after food and personal items have been removed as agreed.' },
      { title: 'Interior Windows and Glass', description: 'Request accessible interior glass, sills, and frames in homes or workplaces, subject to the window type and safe reach.' },
      { title: 'Inside Cabinets', description: 'Discuss cleaning cleared cabinet interiors in a home kitchen, office breakroom, or other approved area as part of an agreed scope.' },
      { title: 'Blinds and Detailed Baseboards', description: 'Request extra detail work on accessible blinds, doors, baseboards, and trim in living or work areas.' },
      { title: 'Linen Changes', description: 'Request bed-linen changes for a home or managed guest property. Leave clean replacements ready for the approved visit.' },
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

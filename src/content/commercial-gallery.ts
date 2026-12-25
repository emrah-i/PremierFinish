import type { IndustryRoute } from '../shared/industry-routes';
import type { ServiceRoute } from '../shared/service-routes';

function photo(slug: string, title: string, alt: string, width: number, height = 510) {
  return { title, src: `/images/gallery-commercial-${slug}.webp`, alt, width, height };
}

const offices = {
  workspace: photo('office-workspace', 'Open Office', 'Shared office with desks, lounge seating, and a wide wood-floor aisle', 382),
  reception: photo('office-reception', 'Reception Area', 'Carpeted waiting area with guest seating and a curved reception desk', 680, 502),
  breakroom: photo('office-breakroom', 'Staff Breakroom', 'Breakroom with dark cabinets, light counters, and a stainless steel refrigerator', 680),
  library: photo('office-library', 'Office Library', 'Carpeted office with desks and walls of bookshelves', 382),
};

const fitness = {
  cardio: photo('gym-cardio-area', 'Fitness Center', 'Open gym floor between weight equipment and rows of cardio machines', 680),
  studio: photo('fitness-studio', 'Fitness Studio', 'Workout room with treadmills, rubber flooring, and a strip of indoor turf', 680),
  turf: photo('gym-turf-area', 'Gym Turf Area', 'Exercise equipment and resistance bands beside a strip of green turf', 680, 453),
  training: photo('gym-training-floor', 'Gym Training Floor', 'Speckled gym flooring beneath a training rig and workout benches', 680),
  rowing: photo('gym-rowing-area', 'Gym Rowing Area', 'Rowing machines stored upright along the edge of a speckled gym floor', 382),
};

const education = {
  classroom: photo('classroom', 'Classroom', 'Classroom with child-height tables, colorful rugs, and a reading area', 680),
  playroom: photo('daycare-playroom', 'Daycare Playroom', 'Early learning playroom with toy shelves, play stations, and a wood-look floor', 680),
  activity: photo('school-activity-room', 'Activity Room', 'Round activity tables and cubbies in a room with a colorful wall mural', 680),
  learning: photo('early-learning-room', 'Early Learning Room', 'Child-height shelves and tables around two play rugs', 680, 383),
};

const medical = {
  dentalRoom: photo('dental-treatment-room', 'Dental Treatment Room', 'Dental chair and cabinetry beside a wood-look floor', 385),
  dentalFloor: photo('dental-room-floor', 'Dental Room Floor', 'Wood-look flooring between a dental chair and the room cabinetry', 382),
  dentalStation: photo('dental-station', 'Dental Station', 'Blue dental chair with an overhead monitor and instruments above a light floor', 382),
  examRoom: photo('exam-room', 'Exam Room', 'Reclining exam chair in a room lined with white cabinets and a sink', 382),
  clinicFloor: photo('clinic-floor', 'Clinic Floor', 'Glossy patterned flooring between rows of clinical bays', 382),
};

const automotive = {
  serviceBay: photo('automotive-service-bay', 'Automotive Service Bay', 'Wide gray floor beside rows of vehicles on service lifts', 382),
};

const salons = {
  stations: photo('salon-styling-stations', 'Salon Styling Stations', 'Row of salon chairs, mirrors, and marble-look counters', 680),
  interior: photo('salon-interior', 'Salon Interior', 'Styling chairs and round mirrors beside a polished floor', 382),
  floor: photo('salon-floor', 'Salon Floor', 'Polished dark floor between two rows of salon styling stations', 236),
};

const sharedSpaces = {
  lobby: photo('building-lobby', 'Building Lobby', 'Wood flooring alongside lobby seating and a glass entrance', 382),
  lounge: photo('recreation-lounge', 'Recreation Lounge', 'Shared lounge with an air hockey table and a blue sectional by the windows', 382),
  gameRoom: photo('shared-game-room', 'Shared Game Room', 'Table tennis and pool tables in a shared recreation room', 382),
  hallway: photo('building-hallway', 'Building Hallway', 'Wood-look flooring in a corridor lined with doors', 382),
};

const categories = { offices, fitness, education, medical, automotive, salons, sharedSpaces };

const leadingCategory = {
  'offices-professional-spaces': 'offices',
  'apartments-condominiums': 'sharedSpaces',
  'car-dealerships': 'automotive',
  'retail-showrooms': 'salons',
  'medical-dental-offices': 'medical',
  'gyms-fitness-centers': 'fitness',
  'churches-religious-facilities': 'sharedSpaces',
  'schools-daycares': 'education',
} as const satisfies Record<Exclude<IndustryRoute['id'], 'residential-cleaning'>, keyof typeof categories>;

export function commercialPhotosForIndustry(industry: keyof typeof leadingCategory) {
  const first = categories[leadingCategory[industry]];
  return [first, ...Object.values(categories).filter(category => category !== first)]
    .flatMap(category => Object.values(category));
}

const serviceHighlights = {
  standard: [offices.breakroom, offices.workspace, sharedSpaces.hallway, fitness.cardio],
  deep: [salons.interior, fitness.rowing, salons.floor, medical.clinicFloor],
  recurring: [offices.workspace, fitness.studio, education.playroom, offices.reception],
  'vacation-rental': [sharedSpaces.lounge, sharedSpaces.gameRoom, sharedSpaces.lobby, sharedSpaces.hallway],
  move: [sharedSpaces.hallway, sharedSpaces.lobby, offices.workspace, sharedSpaces.lounge],
  specialty: [salons.stations, offices.breakroom, sharedSpaces.lobby, fitness.training],
} satisfies Record<ServiceRoute['id'], ReturnType<typeof photo>[]>;

const homeHighlights = [
  offices.workspace, fitness.cardio, education.classroom, medical.dentalRoom,
  salons.stations, sharedSpaces.lobby, automotive.serviceBay,
];

export function commercialHighlights(service?: ServiceRoute['id']) {
  return service ? serviceHighlights[service] : homeHighlights;
}

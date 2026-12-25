import { commercialHighlights, commercialPhotosForIndustry } from '../content/commercial-gallery';
import type { IndustryRoute } from '../shared/industry-routes';
import type { ServiceRoute } from '../shared/service-routes';
import LoopingMediaCarousel from './LoopingMediaCarousel';
import SectionHeading from './SectionHeading';
import './before-after-gallery.css';

const residentialPhotos = [
  { title: 'Bathroom', src: '/images/gallery-bathroom-1.webp', alt: 'Bright bathroom with a double vanity and glass shower', width: 680, height: 510 },
  { title: 'Bedroom', src: '/images/gallery-bedroom-1.webp', alt: 'Spacious bedroom with a wood bed and sitting area', width: 408, height: 510 },
  { title: 'Kitchen', src: '/images/gallery-kitchen-1.webp', alt: 'White kitchen with an island, farmhouse sink, and stainless steel appliances', width: 608, height: 510 },
  { title: 'Living Area', src: '/images/gallery-living-1.webp', alt: 'Narrow living area with a sofa, rug, and sunny glass door', width: 382, height: 510 },
  { title: 'Move-In/Out', src: '/images/gallery-move-in-out-1.webp', alt: 'Empty living area with a fireplace, ceiling fan, and clean floors', width: 680, height: 383 },
  { title: 'Bathroom', src: '/images/gallery-bathroom-2.webp', alt: 'Modern bathroom with a white vanity, toilet, and glass shower', width: 608, height: 510 },
  { title: 'Bedroom', src: '/images/gallery-bedroom-2.webp', alt: 'Gray bedroom with a neatly made bed and dark window shades', width: 382, height: 510 },
  { title: 'Kitchen', src: '/images/gallery-kitchen-2.webp', alt: 'Bright white kitchen with a long island and pendant lights', width: 408, height: 510 },
  { title: 'Living Area', src: '/images/gallery-living-2.webp', alt: 'Carpeted living area with dark sofas and a bright window', width: 382, height: 510 },
  { title: 'Move-In/Out', src: '/images/gallery-move-in-out-2.webp', alt: 'Empty living area with wood floors, a ceiling fan, and tall windows', width: 382, height: 510 },
  { title: 'Bathroom', src: '/images/gallery-bathroom-3.webp', alt: 'Large bathroom with a wood vanity, long mirror, and glass shower', width: 608, height: 510 },
  { title: 'Bedroom', src: '/images/gallery-bedroom-3.webp', alt: 'Inviting bedroom with a wood bed, wall art, and gray curtains', width: 382, height: 510 },
  { title: 'Kitchen', src: '/images/gallery-kitchen-3.webp', alt: 'White kitchen with wood floors, stone counters, and built-in ovens', width: 680, height: 510 },
  { title: 'Living Area', src: '/images/gallery-living-3.webp', alt: 'Open living area with a sectional sofa and a large light rug', width: 680, height: 510 },
  { title: 'Move-In/Out', src: '/images/gallery-move-in-out-3.webp', alt: 'Empty carpeted room with wide windows and clean walls', width: 382, height: 510 },
  { title: 'Bedroom', src: '/images/gallery-bedroom-4.webp', alt: 'Bedroom with a black bunk bed and a sunlit window', width: 382, height: 510 },
  { title: 'Kitchen', src: '/images/gallery-kitchen-4.webp', alt: 'White kitchen with stone counters and an island', width: 680, height: 510 },
  { title: 'Living Area', src: '/images/gallery-living-4.webp', alt: 'Living area with wood floors, a sectional sofa, and entertainment center', width: 382, height: 510 },
  { title: 'Bedroom', src: '/images/gallery-bedroom-5.webp', alt: 'Neutral bedroom with a dark bed, bench, rug, and wall mirror', width: 382, height: 510 },
  { title: 'Bedroom', src: '/images/gallery-bedroom-6.webp', alt: 'Bright bedroom with a light bed, pink chair, and ceiling fan', width: 382, height: 510 },
];

function mixedPhotos(service?: ServiceRoute['id']) {
  const highlights = commercialHighlights(service);
  const photos = [...residentialPhotos];
  const spacing = Math.floor(residentialPhotos.length / highlights.length) + 1;
  highlights.forEach((photo, index) => photos.splice(1 + index * spacing, 0, photo));
  return photos;
}

export default function BeforeAfterGallery(props: { industry?: IndustryRoute['id']; service?: ServiceRoute['id'] }) {
  let photos = residentialPhotos;
  let label = 'Residential cleaning services photo gallery';
  if (!props.industry) {
    photos = mixedPhotos(props.service);
    label = 'Residential and commercial cleaning photo gallery';
  } else if (props.industry !== 'residential-cleaning') {
    photos = commercialPhotosForIndustry(props.industry);
    label = 'Commercial cleaning photo gallery';
  }

  return <div id="why-homeowners-return" class="cleaning-gallery"
    role="group" aria-labelledby="cleaning-gallery-title">
    <SectionHeading id="cleaning-gallery-title" title={<>Real Spaces, <span class="natural-underline">Real Cleaning Results</span></>}
      class="cleaning-gallery-heading" />
    <LoopingMediaCarousel variant="services" label={label}
      items={photos}
      renderImage={photo => <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
        class="rounded" loading="lazy" decoding="async" draggable={false} />} />
  </div>;
}

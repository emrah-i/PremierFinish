import { Show } from 'solid-js';
import { displayedCategories } from '../shared/content';
import type { ServiceRoute } from '../shared/service-routes';
import LoopingMediaCarousel, { serviceCarouselImageSizes } from './LoopingMediaCarousel';
import { Photo } from './Photo';
import SectionHeading from './SectionHeading';
import './before-after-gallery.css';

const photos = displayedCategories.map(item => ({
  id: item.id,
  title: item.name,
  src: `/images/${item.photo.id}.webp`,
  alt: item.photo.alt,
  image: item.photo,
}));

export default function BeforeAfterGallery(props: { service?: ServiceRoute['id']; placement?: 'estimate' }) {
  const inEstimate = !props.service || props.placement === 'estimate';
  const items = props.service ? photos.filter(photo => photo.id === props.service) : photos;

  return <div id={inEstimate ? 'cleaning-in-focus' : undefined} class={inEstimate ? 'remodel-gallery' : undefined}
    role={inEstimate ? 'group' : undefined} aria-labelledby={inEstimate ? 'remodel-gallery-title' : undefined}>
    <Show when={inEstimate}>
      <SectionHeading id="remodel-gallery-title" title="Cleaning in Focus"
        description="Illustrative scenes show the kinds of residential spaces and detail work each service can address."
        class="remodel-gallery-heading" />
    </Show>
    <LoopingMediaCarousel variant="services" label={props.service ? `${items[0]?.title ?? 'Cleaning'} illustration` : 'Residential cleaning services'}
      items={items}
      renderImage={photo => <Photo image={photo.image}
        sizes={inEstimate ? '(max-width: 900px) 92vw, 45vw' : serviceCarouselImageSizes}
        class="rounded" draggable={false} />} />
  </div>;
}

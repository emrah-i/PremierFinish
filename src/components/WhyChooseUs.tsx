import { For } from 'solid-js';
import { Photo } from './Photo';
import SectionHeading from './SectionHeading';
import './why-choose-us.css';

const standards = [
  { title: 'Exceptional Cleaning Quality', description: 'We deliver high-quality residential cleaning services with meticulous attention to detail, leaving your home fresh, spotless, and inviting.' },
  { title: 'Thorough & Detailed Cleaning', description: 'From kitchens and bathrooms to bedrooms and living areas, our house cleaning services focus on removing dirt, dust, and buildup throughout your home.' },
  { title: 'Safe & Responsible Cleaning', description: 'We use effective cleaning products and responsible cleaning methods while respecting your household, belongings, and surfaces.' },
  { title: 'Reliable & Consistent Service', description: 'Our professional house cleaning services prioritize punctuality, dependability, and consistent results with every scheduled cleaning.' },
  { title: 'Customized Home Cleaning', description: 'We tailor our residential cleaning services to your household’s unique needs, whether you require routine housekeeping, deep cleaning, or one-time cleaning services.' },
  { title: 'Customer Satisfaction', description: 'We are committed to providing exceptional home cleaning services through professional care, clear communication, and attention to your expectations.' },
] as const;

const detailPhoto = {
  id: 'standard-cleaning-detail',
  alt: 'Professional cleaner carefully wiping a residential kitchen surface',
};

export default function WhyChooseUs() {
  return <section id="why-choose-us" class="why-choose-us" aria-labelledby="why-title" tabindex="-1">
    <div class="shell standards-layout">
      <div class="standards-visual">
        <Photo image={detailPhoto} sizes="(max-width: 800px) 92vw, 44vw" class="rounded" />
        <span class="sparkle sparkle-one" aria-hidden="true" />
        <span class="sparkle sparkle-two" aria-hidden="true" />
        <span class="sparkle sparkle-three" aria-hidden="true" />
        <span class="sparkle sparkle-four" aria-hidden="true" />
      </div>
      <span class="section-sparkle section-sparkle-top" aria-hidden="true" />
      <span class="section-sparkle section-sparkle-middle" aria-hidden="true" />
      <span class="section-sparkle section-sparkle-bottom" aria-hidden="true" />
      <div>
        <SectionHeading id="why-title" title="Our Professional Cleaning Standards" />
        <div class="standards-grid" data-reveal-group="" data-reveal-children="">
          <For each={standards}>{standard => <article class="standard-card rounded">
            <h3>{standard.title}</h3>
            <p>{standard.description}</p>
          </article>}</For>
        </div>
      </div>
    </div>
  </section>;
}

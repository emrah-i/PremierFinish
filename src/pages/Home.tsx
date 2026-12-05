import { For, Show } from 'solid-js';
import { displayedCategories, photos, site } from '../shared/content';
import { findServiceRoute, serviceHref } from '../shared/service-routes';
import BookingLink from '../components/BookingLink';
import EstimateSection from '../components/estimate/EstimateSection';
import HeroEstimate from '../components/estimate/HeroEstimate';
import HeroActions from '../components/HeroActions';
import HeroGoogleRating from '../components/HeroGoogleRating';
import HeroTitle from '../components/HeroTitle';
import GoogleReviews from '../components/GoogleReviews';
import { Icon } from '../components/Icon';
import { Photo } from '../components/Photo';
import SectionHeading from '../components/SectionHeading';
import WhyChooseUs from '../components/WhyChooseUs';
import BeforeAfterGallery from '../components/BeforeAfterGallery';
import ProcessTimeline from '../components/ProcessTimeline';

export default function Home(props: { location?: string } = {}) {
  const location = () => props.location ?? site.serviceAreas[0]?.shortName ?? 'Montgomery County, MD';

  return <main id="main-content" class="home-page" tabindex="-1">
    <section id="home-hero" class="hero home-hero quote-form-hero hero-wide-copy" aria-labelledby="hero-title" data-reveal-group="" data-reveal-children="">
      <Photo image={photos.standard} priority sizes="100vw" class="hero-photo" />
      <div class="hero-copy">
        <p class="hero-eyebrow">Residential cleaning across Montgomery County</p>
        <HeroTitle id="hero-title" subject="Cleaning Services" location={location()} />
        <p>Book standard, deep, recurring, vacation rental, move-related, or specialty cleaning online, or tell us about your home for an estimate.</p>
        <HeroGoogleRating />
        <HeroActions workHref="#services" />
      </div>
      <HeroEstimate />
    </section>

    <section id="services" class="home-services" aria-labelledby="services-title">
      <div class="section shell">
        <SectionHeading id="services-title" title={<>Cleaning for <span class="natural-underline">the Way You Live</span></>}
          description="Choose the level of care that fits your home today." />
        <div class="service-grid">
          <For each={displayedCategories}>{item => <article id={item.id} class="service-card rounded" data-reveal-group="">
            <Photo image={item.photo} sizes="(max-width: 800px) 92vw, 31vw" />
            <div class="service-body">
              <h3>{item.name}</h3>
              <Show when={item.prices.length > 0}>
                <ul class="service-prices" aria-label={`${item.name} prices`}>
                  <For each={item.prices}>{price => <li><span>{price.label}</span><strong>{price.amount}</strong></li>}</For>
                </ul>
              </Show>
              <p>{item.description}</p>
              <div class="service-actions">
                <BookingLink>
                  <span>Book This Service<span class="sr-only">: {item.name}</span></span>
                </BookingLink>
                <Show when={findServiceRoute(serviceHref(item.id))}>{service =>
                  <a class="button button-secondary button-white rounded" href={service().href}>
                    <span>Learn More<span class="sr-only"> about {item.name.toLowerCase()}</span></span>
                    <Icon name="chevron-right" size={12} />
                  </a>
                }</Show>
              </div>
            </div>
          </article>}</For>
        </div>
        <p class="service-pricing-note">Starting prices; final pricing depends on home size, condition, and scope.</p>
      </div>
    </section>

    <WhyChooseUs />
    <ProcessTimeline />
    <GoogleReviews />
    <EstimateSection><BeforeAfterGallery /></EstimateSection>
  </main>;
}

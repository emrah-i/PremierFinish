import { For, Show } from 'solid-js';
import { cleaningEyebrow, displayedCategories, photos, site } from '../shared/content';
import { findServiceRoute, serviceHref } from '../shared/service-routes';
import BookingLink from '../components/BookingLink';
import EstimateSection from '../components/estimate/EstimateSection';
import HeroEstimate from '../components/estimate/HeroEstimate';
import HeroActions from '../components/HeroActions';
// import HeroGoogleRating from '../components/HeroGoogleRating';
import HeroTitle from '../components/HeroTitle';
// import GoogleReviews from '../components/GoogleReviews';
import FirstCleanCoupon, { type OpenFirstCleanOffer } from '../components/FirstCleanCoupon';
import { Icon } from '../components/Icon';
import { Photo } from '../components/Photo';
import SectionHeading from '../components/SectionHeading';
import WhoWeServe from '../components/WhoWeServe';
import BeforeAfterGallery from '../components/BeforeAfterGallery';
import ProcessTimeline from '../components/ProcessTimeline';

export default function Home(props: { location?: string; openFirstCleanOffer: OpenFirstCleanOffer }) {
  const location = () => props.location ?? site.serviceAreas[0]?.shortName ?? 'Montgomery County, MD';

  return <main id="main-content" class="home-page" tabindex="-1">
    <section id="home-hero" class="hero home-hero quote-form-hero hero-wide-copy" classList={{ 'community-hero': !!props.location }} aria-labelledby="hero-title" data-reveal-group="" data-reveal-children="">
      <Photo image={photos.standard} priority sizes="100vw" class="hero-photo" />
      <div class="hero-copy">
        <p class="hero-eyebrow">{cleaningEyebrow}</p>
        <HeroTitle id="hero-title" subject="Professional Cleaning Services" location={location()} />
        <p>{props.location
          ? 'Book professional cleaning online or request a FREE estimate.'
          : 'Book a home cleaning online or request an estimate for your home or business.'}</p>
        {/* <HeroGoogleRating /> */}
        <HeroActions workHref="#services" />
      </div>
      <HeroEstimate />
    </section>

    <section id="services" class="home-services" aria-labelledby="services-title">
      <div class="section shell">
        <SectionHeading id="services-title" title={<>Cleaning That Fits <span class="natural-underline">Your Needs</span></>} />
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
                  <a class="service-learn-more rounded" href={service().href}>
                    <span class="animated-underline">Learn More</span><span class="sr-only"> about {item.name.toLowerCase()}</span>
                    <Icon name="chevron-right" size={12} />
                  </a>
                }</Show>
              </div>
            </div>
          </article>}</For>
        </div>
        <p class="service-pricing-note">Starting prices vary by property size, condition, and scope. The amounts shown are residential starting prices. Request an estimate for commercial cleaning.</p>
      </div>
    </section>

    <WhoWeServe />
    <ProcessTimeline />
    {/* Reviews are hidden until the review data is updated. Uncomment to restore. */}
    {/* <GoogleReviews /> */}
    <FirstCleanCoupon openOffer={props.openFirstCleanOffer} />
    <EstimateSection><BeforeAfterGallery /></EstimateSection>
  </main>;
}

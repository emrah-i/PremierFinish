import { For, Show } from 'solid-js';
import BeforeAfterGallery from '../components/BeforeAfterGallery';
import BookingLink from '../components/BookingLink';
import EstimateSection from '../components/estimate/EstimateSection';
import HeroEstimate from '../components/estimate/HeroEstimate';
import HeroActions from '../components/HeroActions';
// import HeroGoogleRating from '../components/HeroGoogleRating';
import HeroTitle from '../components/HeroTitle';
// import GoogleReviews from '../components/GoogleReviews';
import FirstCleanCoupon, { type OpenFirstCleanOffer } from '../components/FirstCleanCoupon';
import FaqAccordion from '../components/FaqAccordion';
import { Photo } from '../components/Photo';
import SectionHeading from '../components/SectionHeading';
import ServiceIntroduction from '../components/ServiceIntroduction';
import { cleaningEyebrow } from '../shared/content';
import type { ServiceRoute } from '../shared/service-routes';
import './service-page.css';

export default function Service(props: { service: ServiceRoute; openFirstCleanOffer: OpenFirstCleanOffer }) {
  return <main id="main-content" tabindex="-1" class="service-page">
    <section class={`hero service-page-hero service-page-hero-${props.service.id} quote-form-hero hero-wide-copy`}
      aria-labelledby="service-page-title" data-reveal-group="" data-reveal-children="">
      <Photo image={props.service.photo} priority sizes="100vw" class="hero-photo" />
      <div class="hero-copy">
        <p class="hero-eyebrow">{cleaningEyebrow}</p>
        <HeroTitle id="service-page-title" subject={props.service.name} location="Montgomery County, MD" />
        <p class="service-hero-summary">{props.service.summary}<Show when={props.service.heroPricing}>{pricing => <>
          {' '}Residential pricing. <strong>{pricing().emphasis}<Show when={pricing().note}> {pricing().note}</Show></strong>
        </>}</Show></p>
        {/* <HeroGoogleRating /> */}
        <HeroActions workHref="#service-details" />
      </div>
      <HeroEstimate category={props.service.id} />
    </section>

    <ServiceIntroduction service={props.service} />

    <section id="service-details" class="section service-page-details" aria-labelledby="service-project-title">
      <div class="shell" data-reveal-group="" data-reveal-children="">
        <span class="section-sparkle section-sparkle-top" aria-hidden="true" />
        <span class="section-sparkle section-sparkle-middle" aria-hidden="true" />
        <span class="section-sparkle section-sparkle-bottom" aria-hidden="true" />
        <SectionHeading id="service-project-title" title={<>What's Included in <span class="natural-underline">Every Clean</span></>} />
        <ul class="service-grid" role="list">
          <For each={props.service.highlights}>{highlight => <li class="service-card rounded">
            <div class="service-body">
              <h3>{highlight.title}</h3>
              <p>{highlight.description}</p>
              <div class="service-actions">
                <BookingLink>
                  <span>Book This Service<span class="sr-only">: {highlight.title}</span></span>
                </BookingLink>
              </div>
            </div>
          </li>}</For>
        </ul>
      </div>
    </section>

    <section class="section shell service-faq" aria-labelledby="service-faq-title">
      <SectionHeading id="service-faq-title" title={<>What to Know <span class="natural-underline">Before You Book</span></>} />
      <FaqAccordion questions={props.service.faqs} />
    </section>

    {/* Reviews are hidden until the review data is updated. Uncomment to restore. */}
    {/* <GoogleReviews /> */}
    <FirstCleanCoupon openOffer={props.openFirstCleanOffer} />

    <EstimateSection category={props.service.id}><BeforeAfterGallery service={props.service.id} /></EstimateSection>
  </main>;
}


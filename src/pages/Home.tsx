import { For, Show } from 'solid-js';
import { displayedCategories, photos } from '../shared/content';
import { findServiceRoute, serviceHref } from '../shared/service-routes';
import { EstimateTrigger } from '../components/estimate/Estimate';
import EstimateSection from '../components/estimate/EstimateSection';
import HeroEstimate from '../components/estimate/HeroEstimate';
import HeroActions from '../components/HeroActions';
import { Photo } from '../components/Photo';
import SectionHeading from '../components/SectionHeading';
import WhyChooseUs from '../components/WhyChooseUs';
import BeforeAfterGallery from '../components/BeforeAfterGallery';
import ProcessTimeline from '../components/ProcessTimeline';

export default function Home() {
  return <main id="main-content" class="home-page" tabindex="-1">
    <section id="home-hero" class="hero home-hero quote-form-hero hero-wide-copy" aria-labelledby="hero-title" data-reveal-group="" data-reveal-children="">
      <Photo image={photos.standard} priority sizes="100vw" class="hero-photo" />
      <div class="hero-copy">
        <p class="hero-eyebrow">Residential cleaning across Montgomery County</p>
        <h1 id="hero-title">A polished home.<br /><span class="hero-city">A lighter week.</span></h1>
        <p>Tell us what your home needs and request standard, deep, recurring, move-related, or specialty cleaning.</p>
        <HeroActions workHref="#services" />
      </div>
      <HeroEstimate />
    </section>

    <section id="services" class="home-services" aria-labelledby="services-title">
      <div class="section shell">
        <SectionHeading id="services-title" title={<>Cleaning for <span class="pencil-underline">the way you live</span></>}
          description="Choose the level of care that fits your home today. We’ll review the scope, quote, and availability before confirming a visit." />
        <div class="service-grid">
          <For each={displayedCategories}>{item => <article id={item.id} class="service-card rounded" data-reveal-group="">
            <Photo image={item.photo} sizes="(max-width: 800px) 92vw, 31vw" />
            <div class="service-body">
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <div class="service-actions">
                <EstimateTrigger source="services" class="button button-primary" prefill={() => ({ category: item.id })}>
                  <span>Book This Service<span class="sr-only">: {item.name}</span></span>
                </EstimateTrigger>
                <Show when={findServiceRoute(serviceHref(item.id))}>{service =>
                  <a class="button button-secondary rounded" href={service().href}>
                    <span>Learn More<span class="sr-only"> about {item.name.toLowerCase()}</span></span>
                  </a>
                }</Show>
              </div>
            </div>
          </article>}</For>
        </div>
      </div>
    </section>

    <WhyChooseUs />
    <ProcessTimeline />
    <EstimateSection><BeforeAfterGallery /></EstimateSection>
  </main>;
}

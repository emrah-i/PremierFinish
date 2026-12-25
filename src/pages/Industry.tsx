import { For } from 'solid-js';
import BeforeAfterGallery from '../components/BeforeAfterGallery';
import EstimateSection from '../components/estimate/EstimateSection';
import HeroEstimate from '../components/estimate/HeroEstimate';
import GoogleReviews from '../components/GoogleReviews';
import HeroActions from '../components/HeroActions';
import HeroGoogleRating from '../components/HeroGoogleRating';
import HeroTitle from '../components/HeroTitle';
import { Icon } from '../components/Icon';
import { Photo } from '../components/Photo';
import ProcessTimeline from '../components/ProcessTimeline';
import SectionHeading from '../components/SectionHeading';
import ServiceIntroduction from '../components/ServiceIntroduction';
import { cleaningEyebrow, commercialServicePhotos, photos } from '../shared/content';
import type { IndustryRoute } from '../shared/industry-routes';
import './service-page.css';

const commercialSteps = [
  { title: 'Request a FREE Assessment', underlinedText: 'FREE', description: 'Tell us about your property. We’ll walk through the site at no charge, review the scope, and discuss preliminary pricing if helpful.' },
  { title: 'Schedule the First Cleaning', description: 'Agree on the scope and price of an initial paid standard or deep clean. You can also request either as a standalone visit.' },
  { title: 'Review and Accept Your Proposal', description: 'After the first clean, review the scope, visit frequency, and fixed monthly price before accepting the agreement.' },
  { title: 'Leave the Cleaning to Us', description: 'Confirm the start date and access. Qualified independent contractors follow the agreed cleaning checklist and schedule.' },
  { title: 'Relax and Enjoy', description: 'Premier Finish handles coordination and billing. Share feedback or request adjustments as your property’s needs change.' },
];

export default function Industry(props: { industry: IndustryRoute; openFirstCleanOffer: (trigger: HTMLButtonElement) => void }) {
  const residential = () => props.industry.id === 'residential-cleaning';
  const intro = () => ({
    name: props.industry.label,
    introduction: props.industry.introduction,
  });

  return <main id="main-content" tabindex="-1" class="service-page industry-page">
    <section class="hero service-page-hero industry-page-hero quote-form-hero hero-wide-copy"
      aria-labelledby="industry-title" data-commercial={residential() ? undefined : ''} data-reveal-group="" data-reveal-children="">
      <Photo image={residential() ? photos.standard : commercialServicePhotos.standard} priority sizes="100vw" class="hero-photo" />
      <div class="hero-copy">
        <p class="hero-eyebrow">{cleaningEyebrow}</p>
        <HeroTitle id="industry-title" subject={props.industry.subject} location="Montgomery County, MD" />
        <p class="service-hero-summary">{props.industry.description}</p>
        <HeroGoogleRating />
        <HeroActions workHref="#industry-services" showEstimate />
      </div>
      <HeroEstimate propertyType={props.industry.id} organizationPlaceholder={props.industry.organizationExample} />
    </section>

    <ServiceIntroduction service={intro()} industry
      afterDescription={<section id="industry-services" class="service-introduction-panel service-audience rounded" aria-labelledby="industry-services-title" tabindex="-1">
        <h3 id="industry-services-title" class="service-panel-heading" data-reveal-group="">What's Included in <span class="natural-underline">Every Clean</span></h3>
        <ul role="list">
          <For each={props.industry.checklist}>{task => <li><Icon name="circle-check" /><span>{task}</span></li>}</For>
        </ul>
      </section>}>
      <section id="industry-faq" class="service-introduction-panel industry-faq rounded" aria-labelledby="industry-faq-title">
        <h3 id="industry-faq-title" class="service-panel-heading" data-reveal-group="">What to Know <span class="natural-underline">Before You Book</span></h3>
        <ul role="list">
          <For each={props.industry.faqs}>{([question, answer]) => <li>
            <h4>{question}</h4>
            <p>{answer}</p>
          </li>}</For>
        </ul>
      </section>
    </ServiceIntroduction>

    <section id="industry-first-clean-offer" class="section service-page-details" aria-labelledby="industry-first-clean-offer-title">
      <div class="shell industry-offer-content" data-reveal-group="">
        <div class="industry-offer-stub" aria-hidden="true">
          <span class="industry-offer-amount">10%</span>
          <span class="industry-offer-off">OFF</span>
        </div>
        <div class="industry-offer-body">
          <div>
            <h2 id="industry-first-clean-offer-title"><span class="sr-only">Get 10% OFF </span>Your First Cleaning</h2>
            <p>Save on your first eligible commercial or residential cleaning when you book today</p>
          </div>
          <button type="button" class="button button-primary rounded" aria-haspopup="dialog" aria-controls="first-clean-offer"
            onClick={event => props.openFirstCleanOffer(event.currentTarget)}>
            Claim Offer <Icon name="chevron-right" size={12} />
          </button>
        </div>
      </div>
    </section>

    <ProcessTimeline
      title={residential() ? undefined : <>Commercial Cleaning <span class="natural-underline">Made Simple</span></>}
      steps={residential() ? undefined : commercialSteps}
    />

    <GoogleReviews />

    <EstimateSection propertyType={props.industry.id} organizationPlaceholder={props.industry.organizationExample}>
      <BeforeAfterGallery industry={props.industry.id} />
    </EstimateSection>
  </main>;
}

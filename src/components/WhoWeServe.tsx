import { createSignal, For, Show } from 'solid-js';
import { cancelModal, closeModal } from '../lib/modal';
import { industryRoutes, type IndustryRoute } from '../shared/industry-routes';
import { EstimateForm } from './estimate/Estimate';
import { Icon } from './Icon';
import { Photo } from './Photo';
import SectionHeading from './SectionHeading';
import './who-we-serve.css';

export default function WhoWeServe() {
  const [selected, selectIndustry] = createSignal<IndustryRoute>();
  let dialog!: HTMLDialogElement;
  let trigger: HTMLAnchorElement | undefined;

  function openEstimate(event: MouseEvent & { currentTarget: HTMLAnchorElement }, industry: IndustryRoute) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    trigger = event.currentTarget;
    selectIndustry(industry);
    dialog.showModal();
  }

  return <section id="why-choose-us" class="who-we-serve" aria-labelledby="who-we-serve-title" tabindex="-1">
    <div class="section shell">
      <SectionHeading id="who-we-serve-title" title={<>Professional Cleaning for <span class="natural-underline">Every Space</span></>} />
      <div class="service-grid" data-reveal-group="" data-reveal-children="">
        <For each={industryRoutes}>{industry => <article class="service-card rounded">
          <Photo image={{ id: `industry-${industry.id}`, alt: industry.imageAlt }}
            sizes="(max-width: 700px) 92vw, (max-width: 1000px) 46vw, 30vw" />
          <div class="service-body">
            <h3>{industry.label}</h3>
            <p>{industry.description}</p>
            <div class="service-actions">
              <a class="button button-primary rounded" href={`${industry.href}#bottom-estimate-form`}
                aria-haspopup="dialog" onClick={event => openEstimate(event, industry)}>
                <span>Book This Service<span class="sr-only"> for {industry.label}</span></span>
                <Icon name="chevron-right" size={12} />
              </a>
              <a class="service-learn-more rounded" href={industry.href}>
                <span class="animated-underline">Learn More</span><span class="sr-only"> about {industry.label}</span>
                <Icon name="chevron-right" size={12} />
              </a>
            </div>
          </div>
        </article>}</For>
      </div>
    </div>
    <dialog ref={dialog} class="property-estimate-dialog rounded" aria-labelledby="property-estimate-title"
      aria-describedby="property-estimate-type" onCancel={cancelModal}
      onClose={() => {
        selectIndustry(undefined);
        trigger?.focus({ preventScroll: true });
        trigger = undefined;
      }}>
      <div class="dialog-head">
        <h2 id="property-estimate-title">Request a <span class="natural-underline">FREE</span> Estimate</h2>
        <button type="button" class="dialog-close rounded" aria-label="Close estimate form" onClick={() => closeModal(dialog)}><Icon name="close" /></button>
      </div>
      <Show when={selected()} keyed>{industry => <>
        <p id="property-estimate-type">{industry.label}</p>
        <EstimateForm prefix="property-estimate" variant="modal" organizationPlaceholder={industry.organizationExample} propertyType={industry.id} />
      </>}</Show>
    </dialog>
  </section>;
}

import { For } from 'solid-js';
import { Photo } from './Photo';
import SectionHeading from './SectionHeading';
import './why-choose-us.css';

const standards = [
  { title: 'Clear Communication', description: 'We review the requested service, priorities, quote, and availability before a visit is confirmed.' },
  { title: 'Careful Attention', description: 'The agreed rooms and surfaces guide the visit, with extra detail work identified before scheduling.' },
  { title: 'Respect for Your Home', description: 'Every request starts with the practical details that help a cleaning visit fit the household.' },
  { title: 'A Consistent Plan', description: 'Recurring service keeps the core checklist clear while leaving room to discuss changing priorities.' },
];

const detailPhoto = {
  id: 'standard-cleaning-detail',
  alt: 'Professional cleaner carefully wiping a residential kitchen surface',
};

export default function WhyChooseUs() {
  return <section id="why-choose-us" class="why-choose-us" aria-labelledby="why-title" tabindex="-1">
    <div class="shell standards-layout">
      <div class="standards-visual">
        <Photo image={detailPhoto} sizes="(max-width: 800px) 92vw, 44vw" class="rounded" />
        <span class="sparkle sparkle-one" aria-hidden="true">✦</span>
        <span class="sparkle sparkle-two" aria-hidden="true">✦</span>
      </div>
      <div>
        <SectionHeading id="why-title" title="The Premier Finish Standard"
          description="A polished result starts with an agreed plan and straightforward follow-through." />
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

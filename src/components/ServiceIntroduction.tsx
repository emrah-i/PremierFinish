import { For } from 'solid-js';
import type { ServiceRoute } from '../shared/service-routes';
import { Icon } from './Icon';
import SectionHeading from './SectionHeading';

export default function ServiceIntroduction(props: { service: ServiceRoute }) {
  const headingSizeClass = () => props.service.id === 'deep'
    ? undefined
    : props.service.id === 'vacation-rental' || props.service.id === 'move'
      ? 'service-purpose-heading-compact'
      : 'service-purpose-heading-medium';

  return <section class="section shell service-purpose" aria-labelledby="service-purpose-title"
    data-reveal-group="" data-reveal-children="">
    <div class="service-introduction-main">
      <div class="service-purpose-copy">
        <SectionHeading id="service-purpose-title" ariaLabel={`What Is ${props.service.name}?`}
          class={headingSizeClass()}
          title={<>What Is <span class="natural-underline">{props.service.name}</span>?</>} />
        <For each={props.service.introduction}>{paragraph => <p>{paragraph}</p>}</For>
      </div>

      <aside class="service-introduction-panel service-audience rounded" aria-labelledby="service-audience-title">
        <h3 id="service-audience-title">Who Is This Service For?</h3>
        <ul role="list">
          <For each={props.service.audience}>{item => <li><Icon name="circle-check" /><span>{item}</span></li>}</For>
        </ul>
      </aside>
    </div>

    <nav class="service-introduction-panel service-related rounded" aria-labelledby="service-related-title">
      <h3 id="service-related-title">Looking for Something Else?</h3>
      <div class="service-related-list">
        <For each={props.service.relatedServices}>{related => <div class="service-related-row">
          <div>
            <p class="service-related-question">{related.question}</p>
            <p class="service-related-description">{related.description}</p>
          </div>
          <a href={related.href}><span>{related.label}</span><span aria-hidden="true">→</span></a>
        </div>}</For>
      </div>
    </nav>
  </section>;
}

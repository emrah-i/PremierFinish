import { For, Show, type JSX, type ParentProps } from 'solid-js';
import { Icon } from './Icon';
import SectionHeading from './SectionHeading';

export default function ServiceIntroduction(props: ParentProps<{
  service: {
    name: string;
    introductionSubject?: string;
    introduction: readonly string[];
    audience?: readonly string[];
    relatedServices?: readonly { question: string; description: string; label: string; href: string }[];
  };
  industry?: boolean;
  afterDescription?: JSX.Element;
}>) {
  const headingSubject = () => props.service.introductionSubject ?? props.service.name;
  const headingLabel = () => props.industry ? `Our Cleaning Process for ${props.service.name}` : `What Is a ${headingSubject()}?`;

  return <section class="section shell service-purpose" aria-labelledby="service-purpose-title"
    data-reveal-group="" data-reveal-children="">
    <SectionHeading id="service-purpose-title" ariaLabel={headingLabel()}
      title={props.industry ? <>Our Cleaning Process for <span class="natural-underline">{props.service.name}</span></>
        : <>What Is a <span class="natural-underline">{headingSubject()}</span>?</>} />
    <div class="service-introduction-main">
      <div class="service-purpose-copy">
        <For each={props.service.introduction}>{paragraph => <p>
          {paragraph.split('FREE ASSESSMENT').map((part, index) => <>{index > 0 && <strong class="natural-underline">FREE ASSESSMENT</strong>}{part}</>)}
        </p>}</For>
      </div>

      {props.afterDescription}
      <Show when={props.service.audience}>{audience => <aside class="service-introduction-panel service-audience rounded" aria-labelledby="service-audience-title">
        <h3 id="service-audience-title" class="service-panel-heading" data-reveal-group="">Is This Cleaning Service <span class="natural-underline">Right for You?</span></h3>
        <ul role="list">
          <For each={audience()}>{item => <li><Icon name="circle-check" /><span>{item}</span></li>}</For>
        </ul>
      </aside>}</Show>
    </div>

    <Show when={props.service.relatedServices} fallback={props.children}>{relatedServices =>
      <nav class="service-introduction-panel service-related rounded" aria-labelledby="service-related-title">
        <h3 id="service-related-title" class="service-panel-heading" data-reveal-group="">Find the Cleaning Service <span class="natural-underline">That Fits Your Needs</span></h3>
        <div class="service-related-list">
          <For each={relatedServices()}>{related => <div class="service-related-row">
            <div>
              <p class="service-related-question">{related.question}</p>
              <p class="service-related-description">{related.description}</p>
            </div>
            <a href={related.href}><span>{related.label}</span><span aria-hidden="true">→</span></a>
          </div>}</For>
        </div>
      </nav>
    }</Show>
  </section>;
}

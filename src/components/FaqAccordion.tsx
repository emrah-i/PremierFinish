import { createSignal, For } from 'solid-js';
import { Icon } from './Icon';

export default function FaqAccordion(props: { questions: readonly (readonly [string, string])[] }) {
  const [open, setOpen] = createSignal<number>();

  return <div class="service-faq-list" data-reveal-group="">
    <For each={props.questions}>{([question, answer], index) => {
      const expanded = () => open() === index();
      const panelId = `service-faq-answer-${index() + 1}`;
      return <div class="service-faq-item">
        <h3><button type="button" aria-expanded={expanded()} aria-controls={panelId}
          onClick={() => setOpen(expanded() ? undefined : index())}>
          {question}<Icon name="plus" />
        </button></h3>
        <div class="service-faq-panel" id={panelId} inert={!expanded()}>
          <div><p>{answer}</p></div>
        </div>
      </div>;
    }}</For>
  </div>;
}

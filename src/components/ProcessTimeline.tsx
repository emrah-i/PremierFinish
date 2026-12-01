import { createSignal, For, onCleanup, onMount } from 'solid-js';
import SectionHeading from './SectionHeading';
import './process-timeline.css';

const steps = [
  { title: 'Choose Your Service', description: 'Find the cleaning that fits your home. Request an estimate if you’d like to discuss the details first.' },
  { title: 'Book Your Service', description: 'Use “Book a Cleaning” to check availability and confirm your appointment.' },
  { title: 'Leave the Cleaning to Us', description: 'Sit back while our dedicated cleaning professionals transform your space with care, precision, and attention to detail.' },
  { title: 'Relax and Enjoy', description: 'Experience the comfort of a spotless home, the freedom of more free time, and the joy of less stress.' },
];

export default function ProcessTimeline() {
  const [active, setActive] = createSignal(0);
  let timeline!: HTMLOListElement;
  let timer: number | undefined;
  let selectedManually = false;

  function select(index: number) {
    selectedManually = true;
    window.clearTimeout(timer);
    setActive(index);
  }

  onMount(() => {
    if (!('IntersectionObserver' in window)) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;

    function schedule() {
      window.clearTimeout(timer);
      if (!visible || document.hidden || reducedMotion.matches || selectedManually || active() === steps.length - 1) return;
      timer = window.setTimeout(() => {
        setActive(index => index + 1);
        schedule();
      }, 2000);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(timeline);
    document.addEventListener('visibilitychange', schedule);
    reducedMotion.addEventListener('change', schedule);
    onCleanup(() => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      reducedMotion.removeEventListener('change', schedule);
      window.clearTimeout(timer);
    });
  });

  return <section id="process" class="process" aria-labelledby="process-title">
    <div class="section shell">
      <SectionHeading id="process-title" title="From Booking to Refresh"
        description="A simple process keeps expectations clear before cleaning day." />
      <ol ref={timeline} class="process-grid" role="list" data-reveal-group="">
        <For each={steps}>{(step, index) => <li class="process-step" classList={{ 'process-step-complete': index() < active() }}>
          <button type="button" class="process-step-number" aria-label={`Step ${index() + 1}, ${step.title}`}
            aria-current={index() === active() ? 'step' : undefined} onClick={() => select(index())}>{index() + 1}</button>
          <div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        </li>}</For>
      </ol>
    </div>
  </section>;
}


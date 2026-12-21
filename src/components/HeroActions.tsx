import { For, Show } from 'solid-js';
import BookingLink from './BookingLink';
import { estimateRequestLabel } from './estimate/form-fields';
import { Icon } from './Icon';

const trustPoints = [
  { label: 'Detail-Oriented Cleaning', icon: 'circle-check' },
  { label: 'Upfront & Transparent Pricing', icon: 'dollar-sign' },
  { label: 'Locally Owned & Operated', icon: 'house' },
  { label: 'Flexible Cleaning Schedules', icon: 'calendar-days' },
] as const;

export default function HeroActions(props: { workHref: string; showEstimate?: boolean }) {
  function scrollToWork(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = document.getElementById(props.workHref.slice(1));
    if (!target) return;

    event.preventDefault();
    if (location.hash !== props.workHref) history.pushState(null, '', props.workHref);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'smooth' });
  }

  return <div class="hero-actions">
    <div class="hero-cta-buttons">
      <Show when={props.showEstimate} fallback={<BookingLink />}>
        <a class="button button-primary rounded industry-estimate-action" href="#estimate-section">{estimateRequestLabel} <Icon name="chevron-right" size={12} /></a>
      </Show>
      <a class="button button-secondary button-white rounded" href={props.workHref} onClick={scrollToWork}>
        Explore Services <Icon name="chevron-right" size={12} />
      </a>
    </div>
    <ul class="hero-trust-points" role="list">
      <For each={trustPoints}>{point => (
        <li>
          <Icon name={point.icon} size={24} />
          <span>{point.label}</span>
        </li>
      )}</For>
    </ul>
  </div>;
}

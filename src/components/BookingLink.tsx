import type { ParentProps } from 'solid-js';
import { bookingPath } from '../shared/booking';
import { Icon } from './Icon';

export default function BookingLink(props: ParentProps<{
  class?: string;
  current?: boolean;
  icon?: 'chevron-right' | 'calendar-check';
}>) {
  const icon = () => props.icon ?? 'chevron-right';
  return <a class={`button button-primary booking-action rounded ${props.class ?? ''}`} href={bookingPath}
    aria-current={props.current ? 'page' : undefined}>
    {props.children ?? <span>Book a Cleaning</span>}
    <Icon name={icon()} size={icon() === 'calendar-check' ? 16 : 12} />
  </a>;
}

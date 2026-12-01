import { faAward } from '@fortawesome/free-solid-svg-icons/faAward';
import { faBars } from '@fortawesome/free-solid-svg-icons/faBars';
import { faCalendarCheck } from '@fortawesome/free-solid-svg-icons/faCalendarCheck';
import { faCalendarDays } from '@fortawesome/free-regular-svg-icons/faCalendarDays';
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck';
import { faCircleCheck } from '@fortawesome/free-regular-svg-icons/faCircleCheck';
import { faClipboardCheck } from '@fortawesome/free-solid-svg-icons/faClipboardCheck';
import { faClock } from '@fortawesome/free-solid-svg-icons/faClock';
import { faDollarSign } from '@fortawesome/free-solid-svg-icons/faDollarSign';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons/faEnvelope';
import { faHouse } from '@fortawesome/free-regular-svg-icons/faHouse';
import { faLocationDot } from '@fortawesome/free-solid-svg-icons/faLocationDot';
import { faPhone } from '@fortawesome/free-solid-svg-icons/faPhone';
import { faPlus } from '@fortawesome/free-solid-svg-icons/faPlus';
import { faShieldHalved } from '@fortawesome/free-solid-svg-icons/faShieldHalved';
import { faStar } from '@fortawesome/free-solid-svg-icons/faStar';
import { faUserCheck } from '@fortawesome/free-solid-svg-icons/faUserCheck';
import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark';
import { For } from 'solid-js';

const icons = {
  menu: faBars,
  close: faXmark,
  'calendar-check': faCalendarCheck,
  'calendar-days': faCalendarDays,
  clock: faClock,
  check: faCheck,
  'circle-check': faCircleCheck,
  house: faHouse,
  pin: faLocationDot,
  mail: faEnvelope,
  'dollar-sign': faDollarSign,
  phone: faPhone,
  plus: faPlus,
  star: faStar,
  shield: faShieldHalved,
  'user-check': faUserCheck,
  'clipboard-check': faClipboardCheck,
  award: faAward,
  // Font Awesome Free Brands 7.3.1, CC BY 4.0.
  facebook: { iconName: 'facebook-f', icon: [320, 512, [], '', 'M80 299.3l0 212.7 116 0 0-212.7 86.5 0 18-97.8-104.5 0 0-34.6c0-51.7 20.3-71.5 72.7-71.5 16.3 0 29.4 .4 37 1.2l0-88.7C291.4 4 256.4 0 236.2 0 129.3 0 80 50.5 80 159.4l0 42.1-66 0 0 97.8 66 0z'] },
  instagram: { iconName: 'instagram', icon: [448, 512, [], '', 'M224.3 141a115 115 0 1 0 -.6 230 115 115 0 1 0 .6-230zm-.6 40.4a74.6 74.6 0 1 1 .6 149.2 74.6 74.6 0 1 1 -.6-149.2zm93.4-45.1a26.8 26.8 0 1 1 53.6 0 26.8 26.8 0 1 1 -53.6 0zm129.7 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM399 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z'] },
} as const;

const viewBoxes: Partial<Record<keyof typeof icons, string>> = {
  instagram: '-1 31 450 450',
};

export function Icon(props: { name: keyof typeof icons | 'chevron-right'; size?: number }) {
  const size = () => props.size ?? 18;
  if (props.name === 'chevron-right') {
    return <svg aria-hidden="true" data-icon="chevron-right" width={size()} height={size()} viewBox="0 0 20 20"
      fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="m7 3 7 7-7 7" />
    </svg>;
  }

  const icon = () => icons[props.name as keyof typeof icons];
  const dimensions = () => icon().icon;
  const prefix = () => {
    const definition = icon();
    return 'prefix' in definition ? definition.prefix : undefined;
  };
  return <svg aria-hidden="true" data-icon={icon().iconName} width={size()} height={size()}
    data-prefix={prefix()} viewBox={viewBoxes[props.name as keyof typeof icons] ?? `0 0 ${dimensions()[0]} ${dimensions()[1]}`} fill="currentColor">
    <For each={[dimensions()[4]].flat()}>{path => <path d={path} />}</For>
  </svg>;
}


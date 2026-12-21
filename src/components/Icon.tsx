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
import { faTag } from '@fortawesome/free-solid-svg-icons/faTag';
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
  tag: faTag,
  shield: faShieldHalved,
  'user-check': faUserCheck,
  'clipboard-check': faClipboardCheck,
  award: faAward,
  // Font Awesome Free Brands 7.3.1, CC BY 4.0.
  linkedin: { iconName: 'linkedin-in', icon: [448, 512, [], '', 'M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.4-79.2-48.4 0-55.8 37.7-55.8 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.7-48.3 88-48.3 94.4 0 111.7 62.1 111.7 142.8V448z'] },
  facebook: { iconName: 'facebook-f', icon: [320, 512, [], '', 'M80 299.3l0 212.7 116 0 0-212.7 86.5 0 18-97.8-104.5 0 0-34.6c0-51.7 20.3-71.5 72.7-71.5 16.3 0 29.4 .4 37 1.2l0-88.7C291.4 4 256.4 0 236.2 0 129.3 0 80 50.5 80 159.4l0 42.1-66 0 0 97.8 66 0z'] },
} as const;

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
    data-prefix={prefix()} viewBox={`0 0 ${dimensions()[0]} ${dimensions()[1]}`} fill="currentColor">
    <For each={[dimensions()[4]].flat()}>{path => <path d={path} />}</For>
  </svg>;
}


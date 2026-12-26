import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { site } from '../shared/content';
import { bookingKoala, bookingPath, myBookingsPath } from '../shared/booking';
import { communityRoutes } from '../shared/service-areas';
import { industryRoutes } from '../shared/industry-routes';
import { serviceRoutes } from '../shared/service-routes';
import { privacyPolicyPath, smsConsentPath, termsPath } from '../shared/sms-consent';
import BookingLink from './BookingLink';
import FooterOffers from './FooterOffers';
import { Icon } from './Icon';

const footerNavigation = [
  { label: 'Available Services', href: '/#services' },
  { label: 'Who We Serve', href: '/#why-choose-us' },
  { label: 'Our Process', href: '/#process' },
  { label: 'Reviews', href: '/#customer-reviews' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
];

const socialLinks = [
  { name: 'Facebook', icon: 'facebook', href: site.reviews.facebookUrl },
  { name: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/company/premier-finish-cleaning/home/?viewAsMember=true' },
] as const;

const shortAddress = `${site.address.street}, ${site.address.city}, ${site.address.state}`;
const fullAddress = `${shortAddress} ${site.address.postalCode}`;
const companyPhoneHref = site.phone && !site.phonePlaceholder ? `tel:${site.phone.replace(/[^+\d]/g, '')}` : undefined;

export function ServiceAreaList() {
  return <ul role="list"><For each={communityRoutes}>{community =>
    <li><a class="animated-underline" href={community.href}>{community.label}</a></li>
  }</For></ul>;
}

function Wordmark(props: { inverse?: boolean }) {
  return <a class="wordmark" href="/" aria-label={site.businessName + ' home'}>
    <img src={props.inverse ? '/images/premier-finish-logo-white.png' : '/images/premier-finish-logo.png'}
      width={1600} height={533} alt={site.businessName}
      loading={props.inverse ? 'lazy' : 'eager'} decoding={props.inverse ? 'async' : undefined} />
    <span class="sr-only">{site.businessName}</span>
  </a>;
}

function CompanyPhone(props: { class?: string }) {
  return <Show when={companyPhoneHref}>
    {href => <a class={props.class} href={href()}><Icon name="phone" /><span class="animated-underline">{site.phone.replace(/^\+1\s*/, '')}</span></a>}
  </Show>;
}

function HeaderLocation() {
  return <span class="header-location"><Icon name="pin" /><span>{shortAddress}</span></span>;
}

function HeaderHours(props: { timeZone: string }) {
  return <span class="header-hours">
    <Icon name="clock" size={16} />
    <span>
      <span>{`Mon-Sat ${site.businessHours['Monday-Saturday']}`}</span>{' '}
      <span>{props.timeZone}</span>
      <span class="compact-hours">{`Mon–Sat ${site.businessHours['Monday-Saturday'].replaceAll(' ', '')} ET`}</span>
    </span>
  </span>;
}

export function ContactLinks() {
  const domainStart = site.email.indexOf('@') + 1;
  return <div class="contact-links">
    <CompanyPhone />
    <Show when={site.email}>
      <a class="contact-email" href={`mailto:${site.email}`} aria-label={site.email}>
        <Icon name="mail" /><span class="animated-underline">{site.email.slice(0, domainStart)}<wbr />{site.email.slice(domainStart)}</span>
      </a>
    </Show>
    <span><Icon name="pin" />{fullAddress}</span>
  </div>;
}

export function useBusinessHoursTimeZone(timeZoneName: 'short' | 'long' = 'short') {
  const [timeZoneLabel, setTimeZoneLabel] = createSignal(site.businessHoursTimeZone);
  onMount(() => {
    const formatter = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName });
    const name = formatter.formatToParts(new Date()).find(part => part.type === 'timeZoneName');
    if (name) setTimeZoneLabel(name.value);
  });
  return timeZoneLabel;
}

type NavigationItem = { href: string; label: string };
type DropdownId = 'services' | 'industries' | 'service-areas';
const servicesDropdown = { id: 'services', label: 'Services', links: serviceRoutes.map(service => ({ href: service.href, label: service.navLabel })) } as const;
const industriesDropdown = { id: 'industries', label: 'Who We Serve', links: industryRoutes } as const;
const serviceAreasDropdown = { id: 'service-areas', label: 'Service Areas', links: communityRoutes.map(community => ({ href: community.href, label: community.label })) } as const;

function HeaderLinks(props: { path: string; variant: 'desktop' | 'mobile'; visible?: boolean }) {
  const [open, setOpen] = createSignal<DropdownId>();
  const accountHref = bookingKoala.customerLoginUrl ?? myBookingsPath;
  const lastDropdownActivation: Record<DropdownId, number> = { services: -Infinity, industries: -Infinity, 'service-areas': -Infinity };

  createEffect(() => {
    if (props.variant === 'mobile' && !props.visible) {
      setOpen(undefined);
      lastDropdownActivation.services = -Infinity;
      lastDropdownActivation.industries = -Infinity;
      lastDropdownActivation['service-areas'] = -Infinity;
    }
  });

  function NavLink(link: NavigationItem & { currentPath?: string }) {
    return <a class="navigation-link" href={link.href} aria-current={props.path === (link.currentPath ?? link.href) ? 'page' : undefined}><span class="animated-underline">{link.label}</span></a>;
  }

  function toggleDropdown(id: DropdownId) {
    const now = performance.now();
    if (now - lastDropdownActivation[id] < 300) return;
    lastDropdownActivation[id] = now;
    setOpen(current => {
      if (current && current !== id) lastDropdownActivation[current] = -Infinity;
      return current === id ? undefined : id;
    });
  }

  function Dropdown(dropdown: { id: DropdownId; label: string; links: readonly NavigationItem[] }) {
    let root!: HTMLDivElement;
    let trigger!: HTMLButtonElement;
    let panel!: HTMLDivElement;
    const expanded = () => open() === dropdown.id;
    const panelId = `${props.variant}-${dropdown.id}-menu`;

    onMount(() => {
      function closeOutside(event: PointerEvent | FocusEvent) {
        if (expanded() && event.target instanceof Node && !root.contains(event.target)) {
          lastDropdownActivation[dropdown.id] = -Infinity;
          setOpen(undefined);
        }
      }
      document.addEventListener('pointerdown', closeOutside);
      document.addEventListener('focusin', closeOutside);
      onCleanup(() => {
        document.removeEventListener('pointerdown', closeOutside);
        document.removeEventListener('focusin', closeOutside);
      });
    });

    return <div ref={root} class="nav-dropdown" data-dropdown={dropdown.id} onKeyDown={event => {
      if (event.key !== 'Escape' || !expanded()) return;
      event.stopPropagation();
      lastDropdownActivation[dropdown.id] = -Infinity;
      setOpen(undefined);
      trigger.focus({ preventScroll: true });
    }}>
      <button ref={trigger} class="navigation-link nav-dropdown-toggle" type="button" aria-expanded={expanded()}
        aria-controls={panelId} data-current={dropdown.links.some(link => link.href === props.path) ? '' : undefined}
        onClick={() => toggleDropdown(dropdown.id)}
        onKeyDown={event => {
          if (event.key !== 'ArrowDown') return;
          event.preventDefault();
          setOpen(current => {
            if (current && current !== dropdown.id) lastDropdownActivation[current] = -Infinity;
            return dropdown.id;
          });
          queueMicrotask(() => panel.querySelector<HTMLAnchorElement>('a')?.focus());
        }}>
        <span class="animated-underline">{dropdown.label}</span><span class="services-chevron"><Icon name="chevron-right" size={12} /></span>
      </button>
      <div ref={panel} id={panelId} class="nav-dropdown-panel" hidden={!expanded()}>
        <For each={dropdown.links}>{link =>
          <a href={link.href} aria-current={props.path === link.href ? 'page' : undefined}>{link.label}</a>
        }</For>
      </div>
    </div>;
  }

  return <>
    <NavLink label="Home" href="/" />
    <Dropdown {...servicesDropdown} />
    <Dropdown {...industriesDropdown} />
    <Dropdown {...serviceAreasDropdown} />
    <NavLink label="My Bookings" href={accountHref} currentPath={myBookingsPath} />
    <NavLink label="About Us" href="/about" />
    <NavLink label="Contact Us" href="/contact" />
  </>;
}

export function Header(props: { path: string }) {
  const [menu, setMenu] = createSignal(false);
  const timeZoneLabel = useBusinessHoursTimeZone();
  let header!: HTMLElement;
  let menuButton!: HTMLButtonElement;
  let lastMenuActivation = -Infinity;

  function toggleMenu() {
    const now = performance.now();
    if (now - lastMenuActivation < 300) return;
    lastMenuActivation = now;
    setMenu(open => !open);
  }

  onMount(() => {
    const desktop = window.matchMedia('(min-width: 1280px)');
    const resetMobileMenu = () => {
      if (!desktop.matches || !menu()) return;
      const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const dropdown = focused?.closest<HTMLElement>('[data-dropdown]')?.dataset.dropdown;
      setMenu(false);
      const equivalent = dropdown
        ? header.querySelector<HTMLButtonElement>(`.desktop-nav [data-dropdown="${dropdown}"] button`)
        : Array.from(header.querySelectorAll<HTMLAnchorElement>('.desktop-nav a')).find(link => link.href === focused?.closest('a')?.href);
      (equivalent ?? header.querySelector<HTMLElement>('.wordmark'))?.focus({ preventScroll: true });
    };
    desktop.addEventListener('change', resetMobileMenu);
    onCleanup(() => desktop.removeEventListener('change', resetMobileMenu));
  });

  return <header ref={header} class="site-header" onKeyDown={event => {
    if (event.key !== 'Escape' || !menu()) return;
    setMenu(false);
    menuButton.focus({ preventScroll: true });
  }}>
    <div class="contact-strip">
      <div class="shell contact-strip-inner">
        <HeaderLocation />
        <HeaderHours timeZone={timeZoneLabel()} />
        <CompanyPhone class="header-phone" />
      </div>
    </div>
    <div class="shell header-inner">
      <Wordmark />
      <nav aria-label="Main navigation" class="desktop-nav">
        <HeaderLinks path={props.path} variant="desktop" />
      </nav>
      <BookingLink class="header-booking-action" current={props.path === bookingPath} />
      <button ref={menuButton} class="menu-toggle rounded" type="button" aria-label={menu() ? 'Close menu' : 'Open menu'}
        aria-expanded={menu()} aria-controls="mobile-navigation" onClick={toggleMenu}><Icon name={menu() ? 'close' : 'menu'} /></button>
    </div>
    <Show when={companyPhoneHref}>
      {href => <a class="call-fab button button-primary" href={href()} aria-label="Call Now">
        <Icon name="phone" size={20} />
      </a>}
    </Show>
    <nav id="mobile-navigation" class="mobile-nav shell" aria-label="Mobile navigation" data-open={menu() ? '' : undefined} inert={!menu()}>
      <HeaderLinks path={props.path} variant="mobile" visible={menu()} />
    </nav>
  </header>;
}

export function Footer(props: { registerOfferOpener: (open: (trigger: HTMLButtonElement) => void) => void }) {
  return <footer class="site-footer">
    <div class="shell" data-reveal-group="" data-reveal-children="">
      <div class="footer-main">
        <div class="footer-brand"><Wordmark inverse /><p>{site.tagline}</p><BookingLink /></div>
        <div class="footer-explore"><h2>Explore</h2><ul><For each={footerNavigation}>{item => <li><a class="animated-underline" href={item.href}>{item.label}</a></li>}</For></ul></div>
        <div class="footer-services"><h2>Services</h2><ul><For each={serviceRoutes}>{item => <li><a class="animated-underline" href={item.href}>{item.navLabel}</a></li>}</For></ul></div>
        <div class="footer-contact"><h2>Get in Touch</h2><ContactLinks /></div>
        <FooterOffers registerOpener={props.registerOfferOpener} />
      </div>
      <div class="footer-bottom">
        <span>© {new Date().getUTCFullYear()} {site.legalName || site.businessName}</span>
        <div class="footer-social">
          <For each={socialLinks}>{link => <a href={link.href} target="_blank" rel="noopener" aria-label={link.name}><Icon name={link.icon} /></a>}</For>
        </div>
        <div class="footer-legal"><a class="animated-underline" href={smsConsentPath}>Text Messages</a><a class="animated-underline" href={privacyPolicyPath}>Privacy Policy</a><a class="animated-underline" href={termsPath}>Terms and Conditions</a></div>
      </div>
    </div>
  </footer>;
}

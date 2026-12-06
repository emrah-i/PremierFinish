import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { site } from '../shared/content';
import { bookingKoala, bookingPath, myBookingsPath } from '../shared/booking';
import { communityRoutes } from '../shared/service-areas';
import { serviceRoutes } from '../shared/service-routes';
import BookingLink from './BookingLink';
import FooterOffers from './FooterOffers';
import { Icon } from './Icon';

const footerNavigation = [
  { label: 'Available Services', href: '/#services' },
  { label: 'Service Standards', href: '/#why-choose-us' },
  { label: 'Our Process', href: '/#process' },
  { label: 'Reviews', href: '/#customer-reviews' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
];

const socialLinks = [
  { name: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/' },
  { name: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/' },
] as const;

const primaryArea = site.serviceAreas[0];
// Restore the placeholder fallback only after replacing it with the real public number.
// const companyPhone = site.phone || (site.phonePlaceholder ? '(240) 555-0142' : '');
const companyPhone = site.phone;
const displayedPhoneHref = companyPhone ? `tel:${companyPhone.replace(/[^+\d]/g, '')}` : undefined;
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

function CompanyPhone(props: { class?: string; linkDisplayedNumber?: boolean }) {
  const href = () => companyPhoneHref ?? (props.linkDisplayedNumber ? displayedPhoneHref : undefined);
  return <Show when={href()} fallback={<Show when={companyPhone}>
    <span class={props.class}><Icon name="phone" /><span>{companyPhone}</span></span>
  </Show>}>
    {href => <a class={props.class} href={href()}><Icon name="phone" /><span class="animated-underline">{companyPhone}</span></a>}
  </Show>;
}

function HeaderLocation() {
  return <Show when={primaryArea}>
    <span class="header-location"><Icon name="pin" /><span>{site.address || primaryArea.shortName || primaryArea.name}</span></span>
  </Show>;
}

function HeaderHours(props: { timeZone: string }) {
  return <span class="header-hours">
    <Icon name="clock" size={16} />
    <span>
      <span>{`Mon-Sat ${site.businessHours['Monday-Saturday']}`}</span>{' '}
      <span>{props.timeZone}</span>
    </span>
  </span>;
}

export function ContactLinks(props: { linkEmail?: boolean; linkPhone?: boolean } = {}) {
  const domainStart = site.email.indexOf('@') + 1;
  const emailText = () => <><span>{site.email.slice(0, domainStart)}<wbr />{site.email.slice(domainStart)}</span></>;
  return <div class="contact-links">
    {/* Restore when the public business phone number is configured. */}
    {/* <CompanyPhone linkDisplayedNumber={props.linkPhone} /> */}
    <Show when={site.email}>
      <Show when={props.linkEmail !== false} fallback={<span class="contact-email"><Icon name="mail" />{emailText()}</span>}>
        <a class="contact-email" href={`mailto:${site.email}`} aria-label={site.email}>
          <Icon name="mail" /><span class="animated-underline">{emailText()}</span>
        </a>
      </Show>
    </Show>
    <span><Icon name="pin" />{site.address}</span>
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
type DropdownId = 'services' | 'service-areas';
const navigationDropdowns = [
  { id: 'services', label: 'Services', links: serviceRoutes.map(service => ({ href: service.href, label: service.navLabel })) },
  { id: 'service-areas', label: 'Service Areas', links: communityRoutes.map(community => ({ href: community.href, label: community.label })) },
] satisfies { id: DropdownId; label: string; links: NavigationItem[] }[];

function HeaderLinks(props: { path: string; variant: 'desktop' | 'mobile'; visible?: boolean }) {
  const [open, setOpen] = createSignal<DropdownId>();
  const accountHref = bookingKoala.customerLoginUrl ?? myBookingsPath;
  const lastDropdownActivation: Record<DropdownId, number> = { services: -Infinity, 'service-areas': -Infinity };

  createEffect(() => {
    if (props.variant === 'mobile' && !props.visible) {
      setOpen(undefined);
      lastDropdownActivation.services = -Infinity;
      lastDropdownActivation['service-areas'] = -Infinity;
    }
  });

  function NavLink(link: NavigationItem & { currentPath?: string; booking?: boolean }) {
    return <a class="navigation-link" classList={{ 'nav-booking-text': link.booking }} href={link.href} aria-current={props.path === (link.currentPath ?? link.href) ? 'page' : undefined}><span class="animated-underline">{link.label}</span></a>;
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

  function Dropdown(dropdown: (typeof navigationDropdowns)[number]) {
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
    <For each={navigationDropdowns}>{dropdown => <Dropdown {...dropdown} />}</For>
    <NavLink label="Book a Cleaning" href={bookingPath} booking />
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
        : focused?.classList.contains('nav-booking') ? header.querySelector<HTMLElement>('.header-booking-action')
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
        {/* Restore when the public business phone number is configured. */}
        {/* <CompanyPhone class="header-phone" /> */}
      </div>
    </div>
    <div class="shell header-inner">
      <Wordmark />
      <nav aria-label="Main navigation" class="desktop-nav">
        <HeaderLinks path={props.path} variant="desktop" />
      </nav>
      <BookingLink class="nav-booking header-booking-action" current={props.path === bookingPath} />
      <div class="mobile-header-actions">
        <BookingLink class="mobile-booking-action" icon="calendar-check" current={props.path === bookingPath}>
          <span>Book Now</span>
        </BookingLink>
      </div>
      <button ref={menuButton} class="menu-toggle rounded" type="button" aria-label={menu() ? 'Close menu' : 'Open menu'}
        aria-expanded={menu()} aria-controls="mobile-navigation" onClick={toggleMenu}><Icon name={menu() ? 'close' : 'menu'} /></button>
    </div>
    {/* Restore when the public business phone number is configured.
    <a class="call-fab button button-primary" href={displayedPhoneHref ?? '/contact'} aria-label="Call Now">
      <Icon name="phone" size={20} />
    </a>
    */}
    <nav id="mobile-navigation" class="mobile-nav shell" aria-label="Mobile navigation" data-open={menu() ? '' : undefined} inert={!menu()}>
      <HeaderLinks path={props.path} variant="mobile" visible={menu()} />
    </nav>
  </header>;
}

export function Footer() {
  let bottom!: HTMLDivElement;

  onMount(() => {
    const groups = Array.from(bottom.children) as HTMLElement[];
    const updateRows = () => {
      const centers = groups.map(group => group.offsetTop + group.offsetHeight / 2);
      groups.forEach((group, index) => group.toggleAttribute('data-solo-row',
        centers.every((center, other) => other === index || Math.abs(center - centers[index]) > 1)));
    };
    let frame: number | undefined;
    const resize = new ResizeObserver(() => {
      frame ??= requestAnimationFrame(() => { frame = undefined; updateRows(); });
    });
    resize.observe(bottom);
    groups.forEach(group => resize.observe(group));
    updateRows();
    onCleanup(() => {
      resize.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    });
  });

  return <footer class="site-footer">
    <div class="shell" data-reveal-group="" data-reveal-children="">
      <div class="footer-main">
        <div class="footer-brand"><Wordmark inverse /><p>{site.tagline}</p><BookingLink /></div>
        <div class="footer-explore"><h2>Explore</h2><ul><For each={footerNavigation}>{item => <li><a class="animated-underline" href={item.href}>{item.label}</a></li>}</For></ul></div>
        <div class="footer-services"><h2>Services</h2><ul><For each={serviceRoutes}>{item => <li><a class="animated-underline" href={item.href}>{item.navLabel}</a></li>}</For></ul></div>
        <div class="footer-contact"><h2>Get in Touch</h2><ContactLinks linkPhone /></div>
        <FooterOffers />
      </div>
      <div ref={bottom} class="footer-bottom">
        <span>© {new Date().getUTCFullYear()} {site.legalName || site.businessName}</span>
        <div><a class="animated-underline" href="/privacy">Privacy Policy</a><a class="animated-underline" href="/terms">Terms and Conditions</a></div>
        <div class="footer-social">
          <For each={socialLinks}>{link => <a href={link.href} target="_blank" rel="noopener" aria-label={link.name}><Icon name={link.icon} /></a>}</For>
        </div>
      </div>
    </div>
  </footer>;
}

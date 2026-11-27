import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { site } from '../shared/content';
import { findServiceRoute, serviceRoutes } from '../shared/service-routes';
import { EstimateTrigger } from './estimate/Estimate';
import { StickyEstimate } from './estimate/StickyEstimate';
import { Icon } from './Icon';

const footerNavigation = [
  { label: 'Home', href: '/' },
  { label: 'Service Standards', href: '/#why-choose-us' },
  { label: 'Our Process', href: '/#process' },
  { label: 'Contact', href: '/contact' },
];

const socialLinks = [
  { name: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/' },
  { name: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/' },
] as const;

const locations = site.serviceAreas.flatMap(area => area.locations ?? [{ city: area.name, state: undefined }]);
const primaryArea = site.serviceAreas[0];
const companyPhone = site.phone || (site.phonePlaceholder ? '(240) 555-0142' : '');
const companyPhoneHref = site.phone && !site.phonePlaceholder ? `tel:${site.phone.replace(/[^+\d]/g, '')}` : undefined;

export function ServiceAreaList(props: { alphabetical?: boolean }) {
  const items = props.alphabetical ? [...locations].sort((a, b) => a.city.localeCompare(b.city)) : locations;
  return <ul role="list"><For each={items}>{location =>
    <li>{location.city}{location.state ? `, ${location.state}` : ''}</li>
  }</For></ul>;
}

function Wordmark(props: { inverse?: boolean }) {
  return <a class="wordmark" href="/" aria-label={site.businessName + ' home'}>
    <img src={props.inverse ? '/images/premier-finish-logo-white.png' : '/images/premier-finish-logo.png'}
      width={1600} height={533} alt="" />
  </a>;
}

function CompanyPhone(props: { class?: string }) {
  return <Show when={companyPhoneHref} fallback={<Show when={companyPhone}>
    <span class={props.class}><Icon name="phone" /><span>{companyPhone}</span></span>
  </Show>}>
    {href => <a class={props.class} href={href()}><Icon name="phone" /><span>{companyPhone}</span></a>}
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

export function ContactLinks() {
  return <div class="contact-links">
    <CompanyPhone />
    <Show when={site.email}>
      <a href={`mailto:${site.email}`}><Icon name="mail" /><span>{site.email}</span></a>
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

export function Header(props: { path: string }) {
  const [menu, setMenu] = createSignal(false);
  const [mobileServices, setMobileServices] = createSignal(false);
  const [servicesOpen, setServicesOpen] = createSignal(false);
  const [pastHero, setPastHero] = createSignal(false);
  const timeZoneLabel = useBusinessHoursTimeZone();
  const category = () => findServiceRoute(props.path)?.id;
  const hasQuoteHero = () => props.path === '/' || !!category();
  let header!: HTMLElement;
  let contactStrip!: HTMLDivElement;
  let navRow!: HTMLDivElement;
  let menuButton!: HTMLButtonElement;
  let servicesMenu!: HTMLDivElement;
  let lastMenuActivation = -Infinity;

  function toggleMenu() {
    const now = performance.now();
    if (now - lastMenuActivation < 300) return;
    lastMenuActivation = now;
    setMenu(open => !open);
  }

  function closeMenus() {
    setServicesOpen(false);
    setMobileServices(false);
  }

  onMount(() => {
    const closeFromPointer = (event: PointerEvent) => {
      if (servicesOpen() && !servicesMenu.contains(event.target as Node)) setServicesOpen(false);
    };
    document.addEventListener('pointerdown', closeFromPointer);
    onCleanup(() => document.removeEventListener('pointerdown', closeFromPointer));
  });

  onMount(() => {
    const desktop = window.matchMedia('(min-width: 861px)');
    let lastFocusedLink: HTMLAnchorElement | undefined;
    const trackFocus = (event: FocusEvent) => {
      lastFocusedLink = event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>('.mobile-nav a') ?? undefined
        : undefined;
    };
    const resetMobileMenu = () => {
      if (!desktop.matches || !menu()) return;
      const focused = lastFocusedLink;
      setMenu(false);
      closeMenus();
      if (focused) {
        Array.from(header.querySelectorAll<HTMLAnchorElement>('.desktop-nav a'))
          .find(link => link.href === focused.href)?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('focusin', trackFocus);
    desktop.addEventListener('change', resetMobileMenu);
    onCleanup(() => {
      document.removeEventListener('focusin', trackFocus);
      desktop.removeEventListener('change', resetMobileMenu);
    });
  });

  onMount(() => {
    if (!hasQuoteHero()) return;
    const hero = document.querySelector<HTMLElement>('main .quote-form-hero');
    if (!hero) return;
    let frame: number | undefined;
    const update = () => {
      frame = undefined;
      const expandedBottom = navRow.getBoundingClientRect().bottom + (pastHero() ? contactStrip.offsetHeight : 0);
      const next = contactStrip.offsetHeight > 0 && hero.getBoundingClientRect().bottom <= expandedBottom + 72;
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && focused.closest('.sticky-estimate') && !focused.getClientRects().length) {
        const fallback = Array.from(header.querySelectorAll<HTMLElement>('.header-actions a.header-phone, .menu-toggle, .wordmark'))
          .find(target => target.getClientRects().length);
        fallback?.focus({ preventScroll: true });
      }
      if (next === pastHero()) return;
      setPastHero(next);
      if (next && focused?.closest('.header-estimate')) {
        const stickyActions = header.querySelectorAll<HTMLElement>('.sticky-estimate-form button[type="submit"], .sticky-estimate-compact a');
        const target = menu() ? menuButton : Array.from(stickyActions).find(action => action.getClientRects().length);
        target?.focus({ preventScroll: true });
      } else if (!next && focused?.closest('.sticky-estimate')) {
        header.querySelector<HTMLElement>('.header-estimate')?.focus({ preventScroll: true });
      }
    };
    const scheduleUpdate = () => { frame ??= requestAnimationFrame(update); };
    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(hero);
    resize.observe(contactStrip);
    resize.observe(navRow);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('pageshow', scheduleUpdate);
    update();
    onCleanup(() => {
      resize.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('pageshow', scheduleUpdate);
      if (frame !== undefined) cancelAnimationFrame(frame);
    });
  });

  return <header ref={header} class="site-header" data-past-hero={pastHero() ? '' : undefined} onKeyDown={event => {
    if (event.key !== 'Escape') return;
    if (servicesOpen()) setServicesOpen(false);
    if (menu()) {
      setMenu(false);
      closeMenus();
      menuButton.focus({ preventScroll: true });
    }
  }}>
    <div ref={contactStrip} class="contact-strip">
      <div class="shell contact-strip-inner">
        <HeaderLocation />
        <HeaderHours timeZone={timeZoneLabel()} />
        <CompanyPhone class="header-phone" />
      </div>
    </div>
    <div ref={navRow} class="shell header-inner">
      <Wordmark />
      <nav aria-label="Main navigation" class="desktop-nav">
        <a class="navigation-link" href="/" aria-current={props.path === '/' ? 'page' : undefined}>Home</a>
        <div ref={servicesMenu} class="services-menu" onFocusOut={() => queueMicrotask(() => {
          if (!servicesMenu.contains(document.activeElement)) setServicesOpen(false);
        })}>
          <button class="navigation-link services-menu-button" type="button" aria-expanded={servicesOpen()}
            aria-controls="desktop-services-menu" data-current={category() ? '' : undefined}
            onClick={() => setServicesOpen(open => !open)}
            onKeyDown={event => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setServicesOpen(true);
                queueMicrotask(() => servicesMenu.querySelector<HTMLAnchorElement>('a')?.focus());
              }
            }}>
            Services <span class="services-chevron" aria-hidden="true">+</span>
          </button>
          <div id="desktop-services-menu" class="services-menu-panel" hidden={!servicesOpen()}>
            <For each={serviceRoutes}>{service =>
              <a href={service.href} aria-current={props.path === service.href ? 'page' : undefined}
                onClick={() => setServicesOpen(false)}>{service.navLabel}</a>
            }</For>
          </div>
        </div>
        <a class="navigation-link" href="/contact" aria-current={props.path === '/contact' ? 'page' : undefined}>Contact</a>
        <a class="navigation-link" href="/about" aria-current={props.path === '/about' ? 'page' : undefined}>About</a>
      </nav>
      <a class="mobile-call-action button rounded" href={companyPhoneHref ?? '/contact'}><Icon name="phone" size={16} />Contact</a>
      <div class="header-actions">
        <EstimateTrigger source="header" class="button button-primary header-estimate" prefill={() => {
          const serviceCategory = category();
          return serviceCategory ? { category: serviceCategory } : {};
        }} onOpen={() => { setMenu(false); closeMenus(); }} />
        <Show when={pastHero()}>
          <div class="header-contact"><CompanyPhone class="header-phone" /><HeaderHours timeZone={timeZoneLabel()} /></div>
        </Show>
        <button ref={menuButton} class="menu-toggle rounded" type="button" aria-label={menu() ? 'Close menu' : 'Open menu'}
          aria-expanded={menu()} aria-controls="mobile-navigation" onClick={toggleMenu}><Icon name={menu() ? 'close' : 'menu'} /></button>
      </div>
    </div>
    <nav id="mobile-navigation" class="mobile-nav shell" aria-label="Mobile navigation" data-open={menu() ? '' : undefined} inert={!menu()}>
      <a class="navigation-link" href="/" aria-current={props.path === '/' ? 'page' : undefined} onClick={() => setMenu(false)}><span>Home</span></a>
      <button class="mobile-services-toggle" type="button" aria-expanded={mobileServices()} aria-controls="mobile-services-menu"
        onClick={() => setMobileServices(open => !open)}>
        <span>Services</span><span class="services-chevron" aria-hidden="true">+</span>
      </button>
      <div id="mobile-services-menu" class="mobile-services-list" hidden={!mobileServices()}>
        <For each={serviceRoutes}>{service =>
          <a class="navigation-link" href={service.href} aria-current={props.path === service.href ? 'page' : undefined}
            onClick={() => { setMenu(false); closeMenus(); }}><span>{service.navLabel}</span></a>
        }</For>
      </div>
      <a class="navigation-link" href="/contact" aria-current={props.path === '/contact' ? 'page' : undefined} onClick={() => setMenu(false)}><span>Contact</span></a>
      <a class="navigation-link" href="/about" aria-current={props.path === '/about' ? 'page' : undefined} onClick={() => setMenu(false)}><span>About</span></a>
    </nav>
    <Show when={hasQuoteHero()}><StickyEstimate visible={pastHero()} category={category()} /></Show>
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
        <div class="footer-brand"><Wordmark inverse /><p>A polished home, without the scramble.</p><EstimateTrigger source="footer" class="button button-primary" /></div>
        <div class="footer-service-areas"><h2>Montgomery County</h2><ServiceAreaList alphabetical /></div>
        <div class="footer-explore"><h2>Explore</h2><ul><For each={footerNavigation}>{item => <li><a href={item.href}>{item.label}</a></li>}</For></ul></div>
        <div class="footer-remodeling"><h2>Services</h2><ul><For each={serviceRoutes}>{item => <li><a href={item.href}>{item.navLabel}</a></li>}</For></ul></div>
        <div class="footer-contact"><h2>Get in Touch</h2><ContactLinks /></div>
      </div>
      <div ref={bottom} class="footer-bottom">
        <span>© {new Date().getUTCFullYear()} {site.legalName || site.businessName}</span>
        <div><a href="/privacy">Privacy Policy</a><a href="/terms">Terms and Conditions</a></div>
        <div class="footer-social">
          <For each={socialLinks}>{link => <a href={link.href} target="_blank" rel="noopener" aria-label={link.name}><Icon name={link.icon} /></a>}</For>
        </div>
      </div>
    </div>
  </footer>;
}

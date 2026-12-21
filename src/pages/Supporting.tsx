import { For, Show } from 'solid-js';
import { Icon } from '../components/Icon';
import { ContactLinks, ServiceAreaList, useBusinessHoursTimeZone } from '../components/Layout';
import { ContactForm } from '../components/estimate/Estimate';
import { site } from '../shared/content';

export function Contact() {
  const timeZoneLabel = useBusinessHoursTimeZone('long');
  const timeZoneAbbreviation = () => timeZoneLabel().split(' ').map(word => word[0]).join('');
  return <main id="main-content" tabindex="-1" class="shell support-page contact-page" data-reveal-group="" data-reveal-children="">
    <section class="contact-details" aria-labelledby="contact-title">
      <h1 id="contact-title">Contact Us</h1>
      <p>Send us a message about your cleaning needs or an existing booking.</p>
      <section aria-labelledby="contact-information-title">
        <h2 id="contact-information-title">Contact Information</h2>
        <ContactLinks />
      </section>
      <section class="contact-hours" aria-labelledby="contact-hours-title">
        <h2 id="contact-hours-title">Business Hours</h2>
        <dl>
          <For each={Object.entries(site.businessHours)}>{([day, hours]) => <div>
            <dt>{day}</dt><dd>{hours} {timeZoneLabel()} ({timeZoneAbbreviation()})</dd>
          </div>}</For>
        </dl>
      </section>
      <section class="contact-service-areas" aria-labelledby="contact-areas-title">
        <h2 id="contact-areas-title">Communities We Serve</h2>
        <ServiceAreaList />
      </section>
    </section>
    <section id="estimate-contact" class="contact-panel rounded" aria-label="Send a message">
      <noscript><p class="fallback-note">To send a message with JavaScript disabled, please email us.</p></noscript>
      <ContactForm />
    </section>
  </main>;
}

export function Legal(props: { type: 'privacy' | 'terms' }) {
  return <main id="main-content" tabindex="-1" class="shell support-page legal-page" data-reveal-group="">
    <Show when={props.type === 'privacy'} fallback={<>
      <h1>Terms and Conditions</h1>
      <p>These terms apply to your use of this website and its inquiry forms. {site.legalName} operates this website as {site.businessName}.</p>

      <h2>Online Bookings and Estimate Requests</h2>
      <p>Use the Book a Cleaning page to schedule online through BookingKoala. Submitting an estimate form starts a conversation about residential cleaning. An estimate request does not confirm an appointment, service scope, price, duration, or availability.</p>

      <h2>Quotes and Service Details</h2>
      <p>Cleaning needs vary by home size, condition, access, requested rooms, and add-ons. Website descriptions are general examples. The confirmed scope and quote govern the cleaning request, including any preparation or access arrangements discussed with you.</p>

      <h2>Website Content and Acceptable Use</h2>
      <p>You may browse the site and submit genuine inquiries for your own use. Website text, images, and branding are owned by {site.businessName} or used with permission. Do not impersonate others, submit false information, send spam, bypass security measures, or interfere with the site.</p>
      <p><a class="inline-link font-bold" href="https://fontawesome.com/">Font Awesome Free</a> icons by Fonticons, Inc. are licensed under <a class="inline-link font-bold" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>

      <h2>Website Availability and Liability</h2>
      <p>Website content is general information. We do not warrant that the site will always be available or that all content will remain current. To the extent permitted by applicable law, {site.businessName} is not liable for indirect or consequential losses arising solely from use of this website. You retain all nonwaivable rights and remedies.</p>

      <h2>Changes to These Terms</h2>
      <p>We may update these terms by posting a revised version here. Updates apply to future use of the website.</p>
    </>}>
      <h1>Privacy Policy</h1>
      <p>This policy describes how {site.legalName}, doing business as {site.businessName}, handles information from website visitors and people who ask about residential cleaning.</p>

      <h2>Information We Collect</h2>
      <p>When you send an estimate request or cleaning inquiry, we may collect the name, email address, phone number, ZIP code, cleaning service selection, property type, and message you provide. We may also keep records of inquiries, communications, quotes, scheduling discussions, and contact preferences.</p>
      <p>When you claim a first-clean offer, the form asks for your full name, email address, phone number, ZIP code, and cleaning service selection. We use your name and email address to send the requested code and booking link.</p>

      <h2>How We Use Information</h2>
      <p>We use submitted information to review requests, check service coverage, prepare or discuss quotes, coordinate availability, communicate about cleaning services, maintain business records, prevent misuse, meet legal obligations, and resolve disputes.</p>

      <h2>Website Usage and Local Drafts</h2>
      <p>We may process technical information, such as IP addresses, to operate and secure the site. When enabled, our analytics measure page visits and performance without receiving form entries.</p>
      <p>Your browser may save draft entries on your device so forms can be refilled. After a successful submission, the site clears the project fields, including the service and property type, and may retain contact information and ZIP code for future visits. You can remove saved entries by clearing this site’s data in your browser settings.</p>

      <h2>Service Providers and Disclosures</h2>
      <p>BookingKoala handles online scheduling and customer sign-in. Information you enter through its booking form or customer portal is submitted to BookingKoala for those services.</p>
      <p>Service providers may process information as needed to support hosting, security, email delivery, analytics, and business records. We may also disclose information when required by law or reasonably necessary to protect rights or safety or investigate fraud.</p>

      <h2>Retention and Security</h2>
      <p>We retain information for as long as reasonably needed to handle the inquiry or service, maintain business records, resolve disputes, or meet legal obligations. We use reasonable safeguards appropriate to the information we handle. Do not submit payment card numbers or other sensitive information through website forms.</p>

      <h2>Privacy Requests</h2>
      <p>Where applicable law provides a right to request access, correction, deletion, or another privacy action, contact us using the email below. We may verify the request as permitted by law.</p>

      <h2>Changes to This Policy</h2>
      <p>We may update this policy as our practices change. The current version will be posted here.</p>
    </Show>
    <Show when={site.email}>{email => <><h2>Contact</h2><p>For questions, email <a class="inline-link font-bold" href={`mailto:${email()}`}>{email()}</a>.</p></>}</Show>
  </main>;
}

export function NotFound() {
  return <main id="main-content" tabindex="-1" class="shell support-page" data-reveal-group="">
    <h1>Page Not Found</h1>
    <p>Return to the homepage to explore residential cleaning services.</p>
    <a href="/" class="button button-primary rounded">
      Back to Homepage <Icon name="chevron-right" size={12} />
    </a>
  </main>;
}

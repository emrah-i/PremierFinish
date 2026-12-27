import { For, Show } from 'solid-js';
import { Icon } from '../components/Icon';
import { ContactLinks, ServiceAreaList, useBusinessHoursTimeZone } from '../components/Layout';
import { ContactForm } from '../components/estimate/Estimate';
import { site } from '../shared/content';
import { privacyPolicyPath, privacyPolicyVersion, smsConsentPath, termsPath, termsVersion } from '../shared/sms-consent';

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

const phoneLink = () => <a class="inline-link font-bold" href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone.replace(/^\+1\s*/, '')}</a>;
const emailLink = (email = site.email) => <a class="inline-link font-bold" href={`mailto:${email}`}>{email}</a>;

function LastUpdated(props: { version: string }) {
  const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(props.version));
  return <p>Last updated <time datetime={props.version}>{date}</time>.</p>;
}

export function Legal(props: { type: 'privacy' | 'terms' }) {
  return <main id="main-content" tabindex="-1" class="shell support-page legal-page" data-reveal-group="">
    <Show when={props.type === 'privacy'} fallback={<>
      <h1>Terms and Conditions</h1>
      <LastUpdated version={termsVersion} />
      <p>These terms apply to your use of this website, its inquiry forms, and our text message program. {site.legalName} operates this website as {site.businessName}.</p>

      <h2>Online Bookings and Estimate Requests</h2>
      <p>Use the Book a Cleaning page to schedule online through BookingKoala. Submitting an estimate form starts a conversation about residential cleaning. An estimate request does not confirm an appointment, service scope, price, duration, or availability.</p>

      <h2>Quotes and Service Details</h2>
      <p>Cleaning needs vary by home size, condition, access, requested rooms, and add-ons. Website descriptions are general examples. The confirmed scope and quote govern the cleaning request, including any preparation or access arrangements discussed with you.</p>

      <h2 id="sms-terms">Text Message (SMS) Program</h2>
      <p><strong>Program name:</strong> {site.businessName} Text Message Notifications, operated by {site.legalName}.</p>
      <p><strong>Program description:</strong> We send service messages to customers who choose to receive them. Messages may include booking confirmations, appointment reminders, cancellation and rescheduling notices, service status updates, payment reminders, and customer support. This program does not include marketing messages.</p>
      <Show when={site.smsPhone}>{phone => <p><strong>Sending number:</strong> Our texts come from {phone()}.</p>}</Show>
      <p><strong>Joining:</strong> You can opt in on our <a class="inline-link font-bold" href={smsConsentPath}>Text Message Notifications</a> page by checking the SMS consent box. Joining is optional and is not a condition of purchase. Accepting these terms does not sign you up for text messages.</p>
      <p><strong>Message frequency:</strong> Message frequency varies based on your appointments and service requests.</p>
      <p><strong>Cost:</strong> Message and data rates may apply. Contact your wireless carrier with questions about your plan.</p>
      <p><strong>To opt out, reply STOP to any message.</strong> You may receive one message confirming that you are unsubscribed. After that, we will not send more texts unless you opt in again. You can also opt out by email or phone using the contact details below.</p>
      <p><strong>For help, reply HELP to any message</strong>, email {emailLink(site.supportEmail)}, or call {phoneLink()}.</p>
      <p><strong>Delivery:</strong> Carriers are not liable for any delayed or undelivered messages. Delivery depends on your carrier, device, and coverage.</p>
      <p>Our <a class="inline-link font-bold" href={privacyPolicyPath}>Privacy Policy</a> explains how we handle your mobile number and SMS consent.</p>

      <h2>Website Content and Acceptable Use</h2>
      <p>You may browse the site and submit genuine inquiries for your own use. Website text, images, and branding are owned by {site.businessName} or used with permission. Do not impersonate others, submit false information, send spam, bypass security measures, or interfere with the site.</p>
      <p><a class="inline-link font-bold" href="https://fontawesome.com/">Font Awesome Free</a> icons by Fonticons, Inc. are licensed under <a class="inline-link font-bold" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>

      <h2>Website Availability and Liability</h2>
      <p>Website content is general information. We do not warrant that the site will always be available or that all content will remain current. To the extent permitted by applicable law, {site.businessName} is not liable for indirect or consequential losses arising solely from use of this website. You retain all nonwaivable rights and remedies.</p>

      <h2>Changes to These Terms</h2>
      <p>We may update these terms by posting a revised version here. Updates apply to future use of the website.</p>
    </>}>
      <h1>Privacy Policy</h1>
      <LastUpdated version={privacyPolicyVersion} />
      <p>This policy describes how {site.legalName}, doing business as {site.businessName}, handles information from website visitors and people who ask about residential cleaning.</p>

      <h2>Information We Collect</h2>
      <p>When you send an estimate request or cleaning inquiry, we may collect the name, email address, phone number, ZIP code, cleaning service selection, property type, and message you provide. We may also keep records of inquiries, communications, quotes, scheduling discussions, and contact preferences.</p>
      <p>When you claim a first-clean offer, the form asks for your full name, email address, phone number, ZIP code, and cleaning service selection. We use your name and email address to send the requested code and booking link.</p>

      <p>The text message preferences form asks for your first and last name, email address, mobile phone number, and whether you agree to receive text messages. Your entries are saved in your browser on your device.</p>

      <h2>How We Use Information</h2>
      <p>We use submitted information to review requests, check service coverage, prepare or discuss quotes, coordinate availability, communicate about cleaning services, maintain business records, prevent misuse, meet legal obligations, and resolve disputes.</p>

      <h2 id="sms-privacy">Text Messages (SMS)</h2>
      <p><strong>How you give consent:</strong> You can agree to receive text messages by checking the SMS consent box on our <a class="inline-link font-bold" href={smsConsentPath}>Text Message Notifications</a> page. The box is optional and starts unchecked. We do not treat an estimate request, contact message, or acceptance of our terms as consent to receive text messages.</p>
      <p><strong>How we use your mobile number:</strong> If you agree, {site.businessName} may text you booking confirmations, appointment reminders, cancellation and rescheduling notices, service status updates, payment reminders, and customer support messages. Message frequency varies. Message and data rates may apply.</p>
      <p><strong>How we store consent:</strong> The form saves your choice, contact details, the date and time, and the consent wording and policy versions that applied. This record is kept in your browser on your device until you clear this site’s data.</p>
      <p><strong>We do not share mobile information for marketing:</strong> No mobile information, SMS opt-in data, or consent will be shared with third parties or affiliates for marketing or promotional purposes. We do not sell or share your SMS opt-in data or personal information with third parties for marketing purposes. Service providers that help us host records, schedule service, or deliver text messages may process this information to provide those services to us.</p>
      <p><strong>How to withdraw consent:</strong> Reply <strong>STOP</strong> to any text message, email {emailLink(site.supportEmail)}, or call {phoneLink()}. Reply <strong>HELP</strong> for assistance. Opting out of texts does not affect your ability to use our services.</p>
      <p>See our <a class="inline-link font-bold" href={termsPath}>Terms and Conditions</a> for the text message program terms.</p>

      <h2>Website Usage and Local Drafts</h2>
      <p>We may process technical information, such as IP addresses, to operate and secure the site. When enabled, our analytics measure page visits and performance without receiving form entries.</p>
      <p>Your browser may save draft entries from our estimate and contact forms on your device so those forms can be refilled. After a successful submission, the site clears the project fields, including the service and property type, and may retain contact information and ZIP code for future visits. You can remove saved entries by clearing this site’s data in your browser settings.</p>

      <h2>Service Providers and Disclosures</h2>
      <p>BookingKoala handles online scheduling and customer sign-in. Information you enter through its booking form or customer portal is submitted to BookingKoala for those services.</p>
      <p>Service providers may process information as needed to support hosting, security, email delivery, analytics, and business records. We may also disclose information when required by law or reasonably necessary to protect rights or safety or investigate fraud. These disclosures do not include sharing mobile information, SMS opt-in data, or consent for marketing or promotional purposes.</p>

      <h2>Retention and Security</h2>
      <p>We retain information for as long as reasonably needed to handle the inquiry or service, maintain business records, resolve disputes, or meet legal obligations. We use reasonable safeguards appropriate to the information we handle. Do not submit payment card numbers or other sensitive information through website forms.</p>

      <h2>Privacy Requests</h2>
      <p>Where applicable law provides a right to request access, correction, deletion, or another privacy action, contact us using the email below. We may verify the request as permitted by law.</p>

      <h2>Changes to This Policy</h2>
      <p>We may update this policy as our practices change. The current version will be posted here.</p>
    </Show>
    <h2>Contact</h2>
    <p>For questions, email {emailLink()} or call {phoneLink()}. You can also write to {site.legalName}, {site.address.street}, {site.address.city}, {site.address.state} {site.address.postalCode}.</p>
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

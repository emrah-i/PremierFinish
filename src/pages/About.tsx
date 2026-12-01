import BookingLink from '../components/BookingLink';
import { Photo } from '../components/Photo';
import { photos } from '../shared/content';

export default function About() {
  return <main id="main-content" tabindex="-1" class="shell support-page about-page" data-reveal-group="">
    <h1>About Us</h1>
    <div class="about-layout" data-reveal-group="" data-reveal-children="">
      <Photo image={photos.deep} priority sizes="(max-width: 780px) 92vw, 45vw" class="about-photo rounded" />
      <div class="about-copy">
        <section aria-labelledby="about-story-title">
          <h2 id="about-story-title">Our Story</h2>
          <p>Premier Finish Cleaning provides professional residential cleaning services throughout <strong>Montgomery County, MD</strong>, with each service tailored to the home’s current condition and the priorities that matter most to the people living there. We recognize that every household has different routines, expectations, and cleaning needs, which is why our approach focuses on providing the right level of care for your home.</p>
          <p>Some homes need dependable routine maintenance. Others need a more detailed reset, recurring cleaning support, help before or after a move, or focused cleaning add-ons. Whether you are looking for a one-time house cleaning or ongoing support to keep your home clean and comfortable, we offer service options to accommodate your household’s needs. Book online when you know what you need, or request an estimate to discuss the scope of your cleaning service with us.</p>
          <p>Our professional cleaning services include <a class="animated-underline" href="/services/standard-cleaning"><strong>Standard Cleaning</strong></a>, <a class="animated-underline" href="/services/deep-cleaning"><strong>Deep Cleaning</strong></a>, <a class="animated-underline" href="/services/recurring-cleaning"><strong>Recurring Cleaning</strong></a>, <a class="animated-underline" href="/services/airbnb-vacation-rental-cleaning"><strong>Airbnb &amp; Vacation Rentals</strong></a>, <a class="animated-underline" href="/services/move-in-move-out-cleaning"><strong>Move-In &amp; Move-Out</strong></a>, and <a class="animated-underline" href="/services/specialty-cleaning"><strong>Specialty Cleaning</strong></a>. Each service is approached with clear expectations, careful attention to detail, and consideration for the specific needs of your home or rental property.</p>
        </section>
        <section aria-labelledby="about-mission-title">
          <h2 id="about-mission-title">Our Mission</h2>
          <p>At Premier Finish, we believe a polished home is not about rushing through a generic cleaning checklist. Quality residential cleaning starts with clear expectations, careful attention to the agreed areas, and open communication as your household’s needs change.</p>
          <p>Our professional house cleaning services are designed to make your home more comfortable, your routine more manageable, and your week a little lighter. That is the Premier Finish standard and the promise behind our approach: <strong>a home refreshed, a life less stressed.</strong></p>
        </section>
        <BookingLink />
      </div>
    </div>
  </main>;
}

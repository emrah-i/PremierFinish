import BookingLink from '../components/BookingLink';
import { Photo } from '../components/Photo';
import { photos, site } from '../shared/content';

export default function About() {
  return <main id="main-content" tabindex="-1" class="shell support-page about-page" data-reveal-group="">
    <h1>About Us</h1>
    <div class="about-layout" data-reveal-group="" data-reveal-children="">
      <Photo image={photos.deep} priority sizes="(max-width: 780px) 92vw, 45vw" class="about-photo rounded" />
      <div class="about-copy">
        <section aria-labelledby="about-story-title">
          <h2 id="about-story-title">Our Story</h2>
          <p>Premier Finish Cleaning provides professional residential and commercial cleaning services throughout <strong>Montgomery County, MD</strong>. From family homes and vacation rentals to offices, retail spaces, and commercial properties, we tailor our services to the unique needs of each space and the people who use it.</p>
          <p>Every property has different cleaning requirements. Some need routine maintenance, while others require a detailed deep cleaning, a fresh start before a move, or ongoing care to maintain a welcoming and professional environment. We offer flexible, one-time and recurring cleaning solutions designed around your priorities, schedule, and property needs.</p>
          <p>Our professional cleaning services include <a class="animated-underline" href="/services/standard-cleaning"><strong>Standard Cleaning</strong></a>, <a class="animated-underline" href="/services/deep-cleaning"><strong>Deep Cleaning</strong></a>, <a class="animated-underline" href="/services/recurring-cleaning"><strong>Recurring Cleaning</strong></a>, <a class="animated-underline" href="/services/airbnb-vacation-rental-cleaning"><strong>Airbnb &amp; Vacation Rentals</strong></a>, <a class="animated-underline" href="/services/move-in-move-out-cleaning"><strong>Move-In &amp; Move-Out</strong></a>, and <a class="animated-underline" href="/services/specialty-cleaning"><strong>Specialty Cleaning</strong></a>. Whether you’re booking a residential cleaning or establishing a commercial cleaning agreement, you can expect clear communication, careful attention to detail, and a personalized approach.</p>
        </section>
        <section aria-labelledby="about-mission-title">
          <h2 id="about-mission-title">Our Mission</h2>
          <p>At Premier Finish, our mission is to create clean, comfortable, and welcoming spaces where people live, work, and gather. We believe exceptional cleaning begins with understanding your needs, setting clear expectations, and delivering consistent care.</p>
          <p>From helping families enjoy more time at home to helping businesses maintain a professional environment, our goal is to make everyday life a little easier. <strong>{site.tagline}.</strong></p>
        </section>
        <BookingLink />
      </div>
    </div>
  </main>;
}

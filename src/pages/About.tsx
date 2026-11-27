import { Photo } from '../components/Photo';
import { photos } from '../shared/content';

export default function About() {
  return <main id="main-content" tabindex="-1" class="shell support-page about-page" data-reveal-group="">
    <p class="page-eyebrow">Premier Finish Cleaning</p>
    <h1>About Us</h1>
    <div class="about-layout" data-reveal-group="" data-reveal-children="">
      <Photo image={photos.deep} priority sizes="(max-width: 780px) 92vw, 45vw" class="about-photo rounded" />
      <div class="about-copy">
        <section aria-labelledby="about-story-title">
          <h2 id="about-story-title">A Thoughtful Approach to Home Cleaning</h2>
          <p>Premier Finish Cleaning serves households throughout <strong>Montgomery County, Maryland</strong>, with residential cleaning designed around the home’s current condition and the priorities that matter most to the people living there.</p>
          <p>Some homes need dependable routine maintenance. Others need a detailed reset, recurring support, help around a move, or focused add-ons. We begin by reviewing the request so the service, scope, quote, and availability are clear before a visit is confirmed.</p>
          <p>Our service options include <a href="/services/standard-cleaning"><strong>standard cleaning</strong></a>, <a href="/services/deep-cleaning"><strong>deep cleaning</strong></a>, <a href="/services/recurring-cleaning"><strong>recurring cleaning</strong></a>, and additional support for moves and specialty tasks.</p>
        </section>
        <section aria-labelledby="about-mission-title">
          <h2 id="about-mission-title">Our Service Philosophy</h2>
          <p>A polished home is not about rushing through a generic checklist. It starts with clear expectations, careful attention to the agreed areas, and communication when a household’s needs change.</p>
          <p>That is the Premier Finish standard: practical home care that helps the space feel more comfortable and the week feel a little lighter.</p>
        </section>
        <a class="button button-primary quote-action rounded" href="/contact#estimate-contact">Book a Cleaning</a>
      </div>
    </div>
  </main>;
}

import { Icon } from './Icon';
import './first-clean-coupon.css';

export type OpenFirstCleanOffer = (trigger: HTMLButtonElement) => void;

export default function FirstCleanCoupon(props: { openOffer: OpenFirstCleanOffer }) {
  return <section id="first-clean-coupon" class="section first-clean-coupon" aria-labelledby="first-clean-coupon-title">
    <div class="shell coupon-content" data-reveal-group="">
      <div class="coupon-stub" aria-hidden="true">
        <span class="coupon-amount">10%</span>
        <span class="coupon-off">OFF</span>
      </div>
      <div class="coupon-body">
        <div>
          <h2 id="first-clean-coupon-title"><span class="sr-only">Get 10% OFF </span>Your First Cleaning</h2>
          <p>Save on your first eligible commercial or residential cleaning when you book today</p>
        </div>
        <button type="button" class="button button-primary rounded" aria-haspopup="dialog" aria-controls="first-clean-offer"
          onClick={event => props.openOffer(event.currentTarget)}>
          Claim Offer <Icon name="chevron-right" size={12} />
        </button>
      </div>
    </div>
  </section>;
}

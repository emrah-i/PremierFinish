import type { CommunityRoute } from '../shared/service-areas';
import type { OpenFirstCleanOffer } from '../components/FirstCleanCoupon';
import Home from './Home';

export default function Community(props: { community: CommunityRoute; openFirstCleanOffer: OpenFirstCleanOffer }) {
  return <Home location={props.community.label} openFirstCleanOffer={props.openFirstCleanOffer} />;
}

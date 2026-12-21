import { EstimateForm } from './Estimate';

export default function HeroEstimate(props: { category?: string; propertyType?: string; organizationPlaceholder?: string }) {
  return <EstimateForm prefix="hero" variant="hero" {...props} />;
}


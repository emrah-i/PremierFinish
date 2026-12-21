import type { ParentProps } from 'solid-js';
import type { ServiceRoute } from '../../shared/service-routes';
import SectionHeading from '../SectionHeading';
import { BottomEstimateForm } from './Estimate';
import { estimateHeading } from './form-fields';

export default function EstimateSection(props: ParentProps<{ category?: ServiceRoute['id']; propertyType?: string; organizationPlaceholder?: string }>) {
  return <section class="estimate-section" aria-labelledby="estimate-section-title">
    <div class="shell estimate-section-inner" id="estimate-section">
      <div class="estimate-section-copy">{props.children}</div>
      <div class="estimate-form-panel rounded">
        <SectionHeading id="estimate-section-title" title={estimateHeading}
          description="Tell us what you need and we’ll follow up with an estimate." />
        <div data-reveal-group=""><BottomEstimateForm category={props.category} propertyType={props.propertyType} organizationPlaceholder={props.organizationPlaceholder} /></div>
      </div>
    </div>
  </section>;
}


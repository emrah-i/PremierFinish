export default function HeroTitle(props: { id: string; subject: string; location: string }) {
  const parts = () => props.location.split(/,\s*/);
  const place = () => parts()[0];
  const state = () => parts().slice(1).join(', ');

  return <h1 id={props.id} aria-label={`${props.subject} in ${props.location}`}>
    <span class="hero-title-subject">{props.subject} in</span>{' '}
    <span class="hero-title-location"><span class="hero-city">{place()}</span>{state() ? `, ${state()}` : ''}</span>
  </h1>;
}

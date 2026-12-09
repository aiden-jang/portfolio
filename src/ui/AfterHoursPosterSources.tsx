const directory = '/showroom/corvette/';

export const AFTER_HOURS_POSTER = directory + 'after-hours-desktop.webp';

function sources(frame: 'desktop' | 'phone' | 'phone-short') {
  const base = directory + 'after-hours-' + frame;
  return base + '.webp 1x, ' + base + '@2x.webp 2x';
}

export function AfterHoursPosterSources() {
  return (
    <>
      <source media="(width < 768px) and (min-aspect-ratio: 1/2)" srcSet={sources('phone-short')} />
      <source media="(width < 768px)" srcSet={sources('phone')} />
      <source srcSet={sources('desktop')} />
    </>
  );
}

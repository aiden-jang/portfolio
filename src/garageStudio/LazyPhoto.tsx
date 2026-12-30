import { lazy, Suspense, type ComponentProps } from 'react';

const Controls = lazy(() =>
  import('./StudioPhotoControls').then((m) => ({ default: m.StudioPhotoControls })),
);
const Review = lazy(() =>
  import('./StudioPhotoReview').then((m) => ({ default: m.StudioPhotoReview })),
);

export function StudioPhotoControls(props: ComponentProps<typeof Controls>) {
  return (
    <Suspense fallback={null}>
      <Controls {...props} />
    </Suspense>
  );
}

export function StudioPhotoReview(props: ComponentProps<typeof Review>) {
  return (
    <Suspense fallback={null}>
      <Review {...props} />
    </Suspense>
  );
}

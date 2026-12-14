import { useEffect, useState } from 'react';
import { flowers, type StudioDraft } from './draft';
import { renderRoom } from './picture';

async function image(src: string) {
  const element = new Image();
  element.src = src;
  await element.decode();
  return element;
}

export function useRoomPicture(draft: StudioDraft) {
  const [picture, setPicture] = useState<{ canvas: HTMLCanvasElement | null; failed: boolean }>({
    canvas: null,
    failed: false,
  });
  useEffect(() => {
    let current = true;
    const ready = Promise.all([
      image('/projects/scenes/mrrp-room-art-desktop.webp'),
      image(flowers[draft.flower].src),
    ]);
    ready
      .then(([art, flower]) => {
        if (current) setPicture({ canvas: renderRoom(draft, art, flower), failed: false });
      })
      .catch(() => {
        if (current) setPicture({ canvas: null, failed: true });
      });
    return () => {
      current = false;
    };
  }, [draft]);
  return picture;
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { copyText } from '../browserSharing';
import { exhibitLink } from '../garageExhibits/select';
import { captureScene } from '../ui/photo/capture';
import { shotUrl, type PhotoShape } from './state';

export function useStudioOutput(photo: PhotoShape | null) {
  const shareVersion = useRef(0);
  const [notice, setNotice] = useState('');
  const captureVersion = useRef(0);
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<{ src: string; frame: Blob } | null>(null);
  const [link, setLink] = useState('');

  useEffect(() => (image ? () => URL.revokeObjectURL(image.src) : undefined), [image]);
  const clearOutput = useCallback(() => {
    captureVersion.current++;
    setBusy(false);
    setImage(null);
    dismissLink();
  }, []);
  function dismissLink() {
    shareVersion.current++;
    setLink('');
    setNotice('');
  }
  async function share() {
    const url = exhibitLink(shotUrl());
    const version = ++shareVersion.current;
    setLink(url);
    const result = await copyText(url);
    if (version === shareVersion.current)
      setNotice(result === 'copied' ? 'Shot link copied.' : 'Your shot link is ready to copy.');
  }
  async function takePhoto() {
    if (!photo || busy) return;
    const version = ++captureVersion.current;
    setBusy(true);
    setNotice('');
    try {
      const frame = await captureScene();
      if (version !== captureVersion.current) return;
      setImage({ src: URL.createObjectURL(frame), frame });
    } catch {
      if (version === captureVersion.current) setNotice('Photo could not be captured. Try again.');
    } finally {
      if (version === captureVersion.current) setBusy(false);
    }
  }

  return {
    busy,
    image,
    link,
    notice,
    clearOutput,
    dismissLink,
    share,
    takePhoto,
    retake: () => setImage(null),
  };
}

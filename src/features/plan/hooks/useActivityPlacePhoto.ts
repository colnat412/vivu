import { useEffect, useState } from 'react';
import type { PlacePhoto } from '@/features/trip/utils/place-photos';

// Leave the original upload tile or placeholder visible until a URL actually loads.
export default function useActivityPlacePhoto(photo?: PlacePhoto) {
  const [loaded, setLoaded] = useState<string>();
  const src = photo?.src;
  const fallback = photo?.fallbackSrc;
  useEffect(() => {
    if (!src) return;
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    image.onload = () => setLoaded(src);
    image.onerror = () => {
      image.onerror = null;
      if (fallback) {
        image.onload = () => setLoaded(fallback);
        image.src = fallback;
      }
    };
    image.src = src;
    return () => { image.onload = image.onerror = null; };
  }, [src, fallback]);
  return loaded === src || loaded === fallback ? loaded : undefined;
}

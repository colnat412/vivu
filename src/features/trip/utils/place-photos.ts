import type { MapCoordinates, MapPlacePrediction } from '@/base/types/maps';
import { cityKey, getPlaceCity, normalizePlace as normalize, type PlaceCity } from '../data/place-cities';
import catalog from '../data/place-photos.json';

export interface PhotoPlace {
  id: string;
  title: string;
  location: string;
  landmarkTitle?: string;
  coordinates?: MapCoordinates;
}

export type PlacePhoto = Pick<typeof catalog[number], 'title' | 'src' | 'source' | 'author' | 'license' | 'licenseUrl'> & {
  id: string;
  fallbackSrc?: string;
};

export function photoPlace(place: MapPlacePrediction): PhotoPlace {
  return {
    id: place.placeId,
    title: place.mainText || place.description,
    location: place.secondaryText || place.description,
    coordinates: place.coordinates,
  };
}

// Some VietMap titles repeat the same Vietnamese name without diacritics.
export function displayPlaceTitle(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length < 4 || words.length % 2) return title;
  const first = words.slice(0, words.length / 2).join(' ');
  const second = words.slice(words.length / 2).join(' ');
  return normalize(first) === normalize(second) ? first : title;
}

// Coarse locality check only. These centers are never used to place pins or route trips.
const centers: Record<PlaceCity, [number, number]> = {
  'TP. Hồ Chí Minh': [10.78, 106.70], 'Hà Nội': [21.03, 105.85], 'Đà Nẵng': [16.06, 108.22],
  'Đà Lạt': [11.94, 108.44], 'Hội An': [15.88, 108.33], 'Phú Quốc': [10.22, 103.97],
  'Vũng Tàu': [10.35, 107.08],
};

function nearbyCity(point: MapCoordinates) {
  let nearest: string | undefined;
  let best = Infinity;
  for (const [city, [lat, lng]] of Object.entries(centers)) {
    const km = 111 * Math.hypot(point.latitude - lat, (point.longitude - lng) * Math.cos(lat * Math.PI / 180));
    if (km < best && km < (city === 'Phú Quốc' ? 33 : 18)) {
      best = km;
      nearest = city;
    }
  }
  return nearest;
}

const names = new Map<string, Map<string, typeof catalog[number]>>();
for (const entry of catalog) {
  for (const alias of [entry.title, ...entry.aliases]) {
    const key = normalize(alias);
    const byCity = names.get(key) ?? new Map();
    byCity.set(entry.city, entry);
    names.set(key, byCity);
  }
}

export function planPlacePhotos(places: PhotoPlace[], destination: string, highlights = false) {
  const ready: PlacePhoto[] = [];
  const missing = new Map<string, { title: string; id: string }[]>();
  const tripCity = getPlaceCity(destination);
  for (const { title: original, id, location, coordinates, landmarkTitle } of places) {
    const title = displayPlaceTitle(original);
    if (!title.trim() || title.length > 120 || /[|:\p{Cc}]/u.test(title)) continue;
    const addressCity = location.split(/[,–-]/).map(getPlaceCity).find(Boolean);
    const city = coordinates ? nearbyCity(coordinates) : addressCity ?? tripCity;
    const lookup = landmarkTitle?.replace(/ \([^()]+\)$/, '') || title;
    const key = normalize(lookup).replace(/^di tich (?:lich su )?quoc gia /, '');
    const suffix = city && ' ' + cityKey(city);
    const matches = names.get(key) ?? (suffix && key.endsWith(suffix)
      ? names.get(key.slice(0, -suffix.length)) : undefined);
    if (matches) {
      // Never retry a mismatched branch by title alone.
      const entry = city && matches.get(city);
      if (entry) ready.push({ ...entry, title, id });
      continue;
    }
    // Outside the catalog area, keep the original city search for outlying landmarks.
    const district = location.split(',').map(part => part.trim()).find(part =>
      /^(phường|xã|đặc khu|thị trấn) /iu.test(part));
    const localArea = district?.replace(/^(phường|xã|đặc khu|thị trấn) /iu, '');
    const articleArea = landmarkTitle?.match(/ \(([^()]+)\)$/)?.[1];
    const province = highlights && location.split(',').map(part => part.trim())
      .find(part => /^(tỉnh|thành phố) /iu.test(part));
    const locality = articleArea || addressCity || city || tripCity || province || localArea || destination.trim();
    if (!locality) continue;
    const group = missing.get(locality) ?? [];
    group.push({ title: landmarkTitle || title, id });
    missing.set(locality, group);
  }
  return { ready, missing };
}

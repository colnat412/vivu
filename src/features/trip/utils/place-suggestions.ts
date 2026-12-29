import type { MapPlacePrediction } from '@/base/types/maps';
import type { PlanActivity } from '@/features/plan/types';
import { cityKey, normalizePlace as normalize } from '../data/place-cities';
import { displayPlaceTitle } from './place-photos';

export interface PlaceSuggestion {
  id: string;
  title: string;
  location: string;
  address: string;
  landmarkTitle?: string;
  prediction: MapPlacePrediction;
  coordinates?: MapPlacePrediction['coordinates'];
}

const placeKey = (value: string) => {
  const key = normalize(value.split(',')[0]);
  if (
    ['dinh doc lap', 'independence palace', 'reunification palace'].includes(
      key,
    )
  )
    return 'independence-palace';
  if (['cho ben thanh', 'ben thanh market'].includes(key))
    return 'ben-thanh-market';
  return key;
};

// VietMap may repeat the venue as a prefix or put a house number in its own field.
export const getPlaceAddress = (
  place: Pick<PlaceSuggestion, 'title' | 'location'>,
  destination: string,
) => {
  const excluded = new Set([...destination.split(','), 'Việt Nam', 'Vietnam', 'VN'].map(cityKey));
  const address = place.location.trim();
  const remainder = address.toLowerCase().startsWith(place.title.toLowerCase())
    ? address.slice(place.title.length).replace(/^[\s,–-]+/, '')
    : address;
  const parts = remainder.split(',').map(part => part.trim()).filter(part =>
    part && (!excluded.has(cityKey(part)) || /^(phuong|xa|thi tran) /.test(normalize(part))) &&
    placeKey(part) !== placeKey(place.title) &&
    !/^(thanh pho|tp|tinh|quan|huyen|province|city|district)\b/.test(normalize(part)),
  );
  if (/^\d+[a-z]?$/i.test(parts[0]) && parts[1]) {
    parts.splice(0, 2, parts.slice(0, 2).join(' '));
  }
  if (!parts.length || /^\d+$/.test(parts[0])) return '';
  return parts.slice(0, 2).join(', ');
};

// The photo catalog never supplies suggestions. All candidates come from the trip's search.
const interests = [
  /^(pho di bo|cho dem|pho am thuc|pho co|check in)\b/,
  /^(bai|bien|doi|nui|thac|ho|vinh|dao|hon|suoi|hang|dong|rung|deo)\b/,
  /^(hai dang|thap|cau|ga|tuong|dinh|biet thu|nha hat|buu dien)\b/,
  /^(quang truong|pho nghe thuat)\b/,
  /^(khu du lich|khu vui choi|cap treo|vuon thu|safari|lang nghe)\b/,
  /^(cong vien|vuon hoa|vuon quoc gia)\b/,
  /\b(bao tang|di tich|di san)\b/,
  /^(chua|den|nha tho|thien vien)\b/,
];
const generic = /^(hai dang|chua|den|bao tang|di tich|nha tho|cong vien|khu du lich|vuon thu|vuon hoa|quang truong|bai bien|bai tam|ho|cho dem|pho di bo)$/;
const unrelated = /\b(bai do xe|bai giu xe|nha rieng|nr gd|khach san|homestay|hotel|resort|tour|spa|apartment|nha nghi|bat dong san|cong ty|rap chieu phim|cgv|lotte cinema)\b/;

export const getPlaceSuggestions = (
  destination: string,
  predictions: MapPlacePrediction[],
): PlaceSuggestion[] => {
  const locality = cityKey(destination.split(',')[0]);
  const ranked = predictions.flatMap(place => {
    const name = displayPlaceTitle(place.mainText.trim());
    const embedded = /^(.+?)\s+[-–]\s+(\d+.+)$/.exec(name);
    const title = embedded?.[1] ?? name;
    const key = placeKey(title);
    const km = place.distanceKm;
    if (!key || key === locality || generic.test(key) || unrelated.test(key) ||
        (km != null && (!Number.isFinite(km) || km < 0 || km > 30))) return [];
    const location = [embedded?.[2], place.secondaryText.trim() || place.description.trim()]
      .filter(Boolean).join(', ');
    const address = getPlaceAddress({ title: place.mainText, location }, destination);
    if (!address) return [];
    const group = interests.findIndex(pattern => pattern.test(key));
    const road = normalize(address.split(',')[0]).replace(/^duong /, '');
    const namedRoad = group === 0 && road.length >= 4 && key.endsWith(' ' + road);
    const street = !/^(phuong|xa|thi tran|ward|commune)\b/.test(normalize(address));
    // Boost local matches for suggested landmark names, keeping the provider address.
    const interest = group < 0 ? 0 : group <= 3 ? 5 : group <= 5 ? 2 : 1;
    const score = (place.landmarkTitle ? 12 : 0) + (street ? 3 : 0) + (namedRoad ? 2 : 0)
      + interest - (km ?? 0);
    const suggestion: PlaceSuggestion = {
      id: `${place.source}-${place.placeId}`,
      title, address, prediction: place,
      coordinates: place.coordinates,
      landmarkTitle: place.landmarkTitle,
      location: place.description.trim() || [title, location].join(', '),
    };
    return [{ key, group, score, suggestion, km }];
  }).sort((a, b) => b.score - a.score);

  const seen = new Set<string>();
  const counts = new Map<number, number>();
  const suggestions: PlaceSuggestion[] = [];
  // Resolve images for verified landmark matches even if closer generic results fill the first row.
  for (const { key, suggestion } of ranked) {
    if (!suggestion.landmarkTitle || seen.has(key) || seen.has(suggestion.id)) continue;
    suggestions.push(suggestion);
    seen.add(key);
    seen.add(suggestion.id);
    if (suggestions.length >= 10) break;
  }
  // Keep extra candidates so missing photos do not consume the twelve display slots.
  for (const radius of [10, 30]) {
    for (let round = 1; round <= 3; round++) {
      for (const { key, group, suggestion, km } of ranked) {
        if ((km ?? 0) > radius || seen.has(key) || seen.has(suggestion.id)) continue;
        const count = counts.get(group) ?? 0;
        // Keep less specific category matches behind clear sights and activities.
        if (group < 0 && !suggestion.landmarkTitle && (round < 3 || suggestions.length >= 6)) continue;
        if (count >= round) continue;
        suggestions.push(suggestion);
        counts.set(group, count + 1);
        seen.add(key);
        seen.add(suggestion.id);
        if (suggestions.length === 20) return suggestions;
      }
    }
    if (suggestions.length >= 12) break;
  }
  return suggestions;
};

export const isPlaceInPlan = (
  place: PlaceSuggestion,
  activities: Pick<PlanActivity, 'title' | 'location'>[],
) =>
  activities.some(
    (activity) =>
      placeKey(activity.title) === placeKey(place.title) ||
      Boolean(
        activity.location &&
        placeKey(activity.location) === placeKey(place.title),
      ),
  );
